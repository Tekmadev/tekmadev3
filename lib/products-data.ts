import { getSupabaseAdmin } from "@/lib/supabase";
import { careLevelsOf, getProductMeta, productMeta, type ProductId, type ProductMeta } from "@/config/products";
import { productIds, type StripeMode } from "@/lib/stripe-mode";

/** A row of the `products` table: the live price and Stripe ids for a one-time offer. */
export type ProductRow = {
  id: string;
  name: string;
  currency: string;
  amount: number; // cents, charged once
  compare_at_amount: number | null; // cents; optional "typical price" anchor
  stripe_product_id: string | null;
  stripe_price_id: string | null;
  /** Cents per month for the required care plan; null when the product has none. */
  monthly_amount: number | null;
  /** Days after purchase before the first monthly charge. */
  monthly_trial_days: number;
  stripe_monthly_product_id: string | null;
  stripe_monthly_price_id: string | null;
  /** The same four ids in the Stripe sandbox. See lib/stripe-mode.ts. */
  stripe_test_product_id: string | null;
  stripe_test_price_id: string | null;
  stripe_test_monthly_product_id: string | null;
  stripe_test_monthly_price_id: string | null;
  active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

/**
 * Metadata + live price, ready to render and to send to checkout. `amount` is
 * paid once, in full: Tekmadev 3.5 removed the split-payment amount this type
 * used to carry, and no payment plan comes back here.
 */
export type DisplayProduct = Omit<ProductMeta, "currency"> & {
  currency: string;
  amount: number;
  compareAtAmount: number | null;
  /** A products row exists. False before the migration that seeds it, or when the DB is unreachable. */
  inDb: boolean;
  /**
   * The buy button can work. Live: the row is active (Purchasable) and has a
   * live price. Test: a sandbox price exists (Purchasable is ignored in test
   * mode, so a paused product can be rehearsed).
   */
  purchasable: boolean;
  /** The required monthly plan, or null when the product has none. */
  monthly: {
    amount: number;
    trialDays: number;
    /** True when a recurring Stripe price exists in the requested mode, i.e. the plan can be started. */
    ready: boolean;
  } | null;
};

export async function getProduct(id: string): Promise<ProductRow | null> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return null;
  const { data } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  return (data as ProductRow | null) ?? null;
}

export async function getAllProducts(): Promise<ProductRow[]> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return [];
  const { data } = await supabase.from("products").select("*").order("sort_order", { ascending: true });
  return (data as ProductRow[]) ?? [];
}

/**
 * The product as the sales page needs it. Falls back to the config default
 * amount when the DB is unreachable so the page still renders (with the buy
 * button disabled, since there is no Stripe price to charge).
 *
 * `mode` picks which Stripe ids count (default "live"). Callers that pass
 * nothing behave exactly as before Phase 2: live price ids, and Purchasable
 * required. Monthly readiness never depends on Purchasable, so pausing new
 * sales never stops an existing client from setting up their care plan.
 */
export async function getDisplayProduct(id: string, opts?: { mode?: StripeMode }): Promise<DisplayProduct | null> {
  const meta = getProductMeta(id);
  if (!meta) return null;
  const mode: StripeMode = opts?.mode ?? "live";
  const row = await getProduct(id);
  const ids = row ? productIds(row, mode) : null;
  const amount = row?.amount ?? meta.defaultAmount;
  // Without a row (DB unreachable) fall back to the config defaults so the page
  // still states the monthly plan truthfully; with a row, null means no plan.
  const monthlyAmount = row ? row.monthly_amount : (meta.care?.defaultMonthlyAmount ?? null);
  const sellable = mode === "test" || Boolean(row?.active);
  return {
    ...meta,
    currency: (row?.currency || meta.currency).toUpperCase(),
    amount,
    compareAtAmount: row?.compare_at_amount ?? null,
    inDb: Boolean(row),
    purchasable: Boolean(row && sellable && ids?.priceId),
    monthly:
      meta.care && monthlyAmount != null
        ? {
            amount: monthlyAmount,
            trialDays: row?.monthly_trial_days ?? meta.care.defaultTrialDays,
            ready: Boolean(ids?.monthlyPriceId),
          }
        : null,
  };
}

export type CareLevelOption = {
  id: ProductId;
  /** care.name */
  name: string;
  includes: readonly string[];
  /** Uppercase. */
  currency: string;
  /** Cents; 0 for the parent's own care. */
  setupAmount: number;
  /** Cents. */
  monthlyAmount: number;
  trialDays: number;
  /** The parent's own care plan. */
  isDefault: boolean;
};

/**
 * The care plans a client of parentId can pick, default first. The parent's
 * own care is always listed (from its row, or meta defaults when the row
 * cannot be read). A care_level child is listed only when its row exists,
 * monthly_amount is set, (mode is test or row.active), the mode's monthly
 * price id exists, and (amount is 0 or the mode's one-time price id exists).
 */
export async function getCareLevels(parentId: string, mode: StripeMode): Promise<CareLevelOption[]> {
  const levels = careLevelsOf(parentId);
  if (levels.length === 0) return [];

  const rows = new Map<string, ProductRow>();
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .in(
        "id",
        levels.map((l) => l.id),
      );
    if (error) console.error("[products] care levels not read", error.message);
    for (const row of (data ?? []) as ProductRow[]) rows.set(row.id, row);
  }

  const out: CareLevelOption[] = [];
  for (const level of levels) {
    const care = level.care;
    if (!care) continue;
    const row = rows.get(level.id) ?? null;
    const isDefault = level.id === parentId;

    if (isDefault) {
      out.push({
        id: level.id,
        name: care.name,
        includes: care.includes,
        currency: (row?.currency || level.currency).toUpperCase(),
        setupAmount: 0,
        monthlyAmount: row?.monthly_amount ?? care.defaultMonthlyAmount,
        trialDays: row?.monthly_trial_days ?? care.defaultTrialDays,
        isDefault: true,
      });
      continue;
    }

    if (!row || row.monthly_amount == null) continue;
    if (mode !== "test" && !row.active) continue;
    const ids = productIds(row, mode);
    if (!ids.monthlyPriceId) continue;
    if (row.amount > 0 && !ids.priceId) continue;
    out.push({
      id: level.id,
      name: care.name,
      includes: care.includes,
      currency: (row.currency || level.currency).toUpperCase(),
      setupAmount: row.amount,
      monthlyAmount: row.monthly_amount,
      trialDays: row.monthly_trial_days ?? care.defaultTrialDays,
      isDefault: false,
    });
  }
  return out;
}

export function allProductMeta(): ProductMeta[] {
  return productMeta;
}
