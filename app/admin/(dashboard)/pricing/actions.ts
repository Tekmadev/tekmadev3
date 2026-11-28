"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdminCapability } from "@/lib/admin";
import { getSupabaseAdmin } from "@/lib/supabase";
import { getPlan } from "@/lib/pricing-data";
import { syncPlanToStripe } from "@/lib/plan-sync";
import { getProductMeta } from "@/config/products";
import { ApiError } from "@/lib/admin-api/errors";
import type { ProductPatch } from "@/lib/admin-api/pricing/input";
import { updateProductSettings } from "@/lib/admin-api/pricing/write";
import { switchSalesTax } from "@/lib/stripe-tax";

/**
 * Updates a plan's price from the dashboard: writes the new amounts to the DB
 * (so /start updates immediately) and, if Stripe is configured, creates the new
 * Stripe prices and archives the old ones (so checkout uses the new amount).
 */
export async function updatePlanAction(formData: FormData) {
  await requireAdminCapability("pricing.write");

  const tierId = String(formData.get("tier") || "");
  const monthlyDollars = Number(formData.get("monthly"));
  const setupDollars = Number(formData.get("setup"));

  if (
    !tierId ||
    !Number.isFinite(monthlyDollars) ||
    monthlyDollars < 0 ||
    !Number.isFinite(setupDollars) ||
    setupDollars < 0
  ) {
    redirect("/admin/pricing?e=input");
  }

  const plan = await getPlan(tierId);
  if (!plan) redirect("/admin/pricing?e=notfound");

  const supabase = getSupabaseAdmin();
  if (!supabase) redirect("/admin/pricing?e=config");

  const monthlyCents = Math.round(monthlyDollars * 100);
  const setupCents = Math.round(setupDollars * 100);

  const update: Record<string, unknown> = {
    setup_amount: setupCents,
    monthly_amount: monthlyCents,
  };

  const secret = process.env.STRIPE_SECRET_KEY;
  if (secret) {
    try {
      const synced = await syncPlanToStripe({
        secret,
        name: plan.name,
        currency: plan.currency || "cad",
        setupCents,
        monthlyCents,
        existing: {
          productId: plan.stripe_product_id,
          setupProductId: plan.stripe_setup_product_id,
          monthlyPriceId: plan.stripe_monthly_price_id,
          setupPriceId: plan.stripe_setup_price_id,
        },
      });
      update.stripe_product_id = synced.productId;
      update.stripe_setup_product_id = synced.setupProductId;
      update.stripe_monthly_price_id = synced.monthlyPriceId;
      update.stripe_setup_price_id = synced.setupPriceId;
    } catch (err) {
      console.error("[pricing] Stripe sync failed", err instanceof Error ? err.message : String(err));
      redirect("/admin/pricing?e=stripe");
    }
  }

  const { error } = await supabase.from("plans").update(update).eq("id", tierId);
  if (error) {
    console.error("[pricing] DB update failed", error.message);
    redirect("/admin/pricing?e=db");
  }

  revalidatePath("/start");
  redirect("/admin/pricing?ok=1");
}

/**
 * Saves a product card from Admin, Pricing: the one-time amount (build fee,
 * setup fee, unit price or Pilot fee, by product), the compare-at price,
 * Purchasable and, when the product has a care plan, its monthly amount and
 * first-charge delay. The form takes dollars; everything after the parsing is
 * updateProductSettings (lib/admin-api/pricing/write.ts), the same save the
 * Admin app makes: settings first, then each price is created in Stripe,
 * written to the database, and only then is the old price archived. It also
 * keeps the Stripe wording in step and revalidates the pages that show the
 * product.
 */
export async function updateProductAction(formData: FormData) {
  await requireAdminCapability("pricing.write");

  const productId = String(formData.get("product") || "");
  const meta = getProductMeta(productId);
  // Back to the card that was saved, so its notice sits next to its fields.
  const back = (query: string) => (meta ? `/admin/pricing?${query}&p=${meta.id}#product-${meta.id}` : `/admin/pricing?${query}`);
  const amountRaw = String(formData.get("amount") ?? "").trim();
  const amountDollars = amountRaw ? Number(amountRaw) : Number.NaN;
  const compareRaw = String(formData.get("compare_at") || "").trim();
  const compareDollars = compareRaw ? Number(compareRaw) : null;
  const active = formData.get("active") === "on";
  const monthlyDollars = Number(formData.get("monthly"));
  const trialDays = Number(formData.get("trial_days"));
  const hasCare = Boolean(meta?.care);

  if (
    !meta ||
    !Number.isFinite(amountDollars) ||
    amountDollars < 0 ||
    (compareDollars !== null && (!Number.isFinite(compareDollars) || compareDollars < 0)) ||
    (hasCare &&
      (!Number.isFinite(monthlyDollars) ||
        monthlyDollars <= 0 ||
        !Number.isInteger(trialDays) ||
        trialDays < 1 ||
        trialDays > 365))
  ) {
    redirect(back("e=input"));
  }

  const supabase = getSupabaseAdmin();
  if (!supabase) redirect(back("e=config"));

  const patch: ProductPatch = {
    amount: Math.round(amountDollars * 100),
    compareAt: compareDollars === null ? null : Math.round(compareDollars * 100),
    active,
    ...(hasCare ? { monthly: Math.round(monthlyDollars * 100), trialDays } : {}),
  };

  // redirect() throws, so the outcome is decided inside the try and acted on after it.
  let outcome = "ok=1";
  try {
    await updateProductSettings(supabase, meta.id, patch);
  } catch (err) {
    if (err instanceof ApiError && err.code === "compare_at") outcome = "e=compare_at";
    else if (err instanceof ApiError && err.status === 404) outcome = "e=notfound";
    else if (err instanceof ApiError && err.code === "stripe") outcome = "e=stripe";
    else outcome = "e=db";
    console.error("[pricing] product save failed", meta.id, err instanceof Error ? err.message : String(err));
  }
  redirect(back(outcome));
}

/**
 * The owner's switch for charging GST/HST at checkout, per Stripe mode. It
 * changes what every buyer pays, so it needs pricing.write, it records who flipped
 * it, and it leaves a line in the notification inbox.
 */
export async function setSalesTaxAction(formData: FormData) {
  const ctx = await requireAdminCapability("pricing.write");
  const mode = formData.get("mode") === "test" ? "test" : "live";
  const on = formData.get("on") === "1";

  // Saves the switch, records who flipped it and leaves a line in the inbox.
  const ok = await switchSalesTax(mode, on, ctx.email);
  if (!ok) redirect("/admin/pricing?e=db");

  revalidatePath("/admin/pricing");
  redirect(`/admin/pricing?ok=${on ? "tax_on" : "tax_off"}`);
}
