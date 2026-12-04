import Stripe from "stripe";
import type { ProductMeta } from "@/config/products";
import { business } from "@/config/site";

/**
 * Pushes a product's prices and wording to Stripe. Same rules as plan-sync:
 * Stripe prices are immutable, so a new price is created for a new amount and
 * the caller archives the old one. A Stripe product is created once and reused,
 * so coupons scoped to it keep working, and its wording is brought back in line
 * with config/products.ts on every save (reconcileProductCopy, reconcileCareCopy).
 *
 * Each product row can own two Stripe products: the one-time product (Webline's
 * build fee, the Webline Plus setup, a Review Magnet, the Pilot fee) and, when
 * the meta has `care`, the monthly care plan (Webline Care, Webline Plus).
 */

/** Stripe metadata `kind` of the one-time product, by product kind. */
const ONE_TIME_KIND: Record<ProductMeta["kind"], string> = {
  standalone: "one_time",
  care_level: "care_setup",
  physical: "physical",
};

/** Absolute URL of the image Stripe shows on Checkout, or null when the product has none. */
export function stripeImageUrl(meta: ProductMeta): string | null {
  return meta.stripe.imagePath ? `${business.url}${meta.stripe.imagePath}` : null;
}

const taxCodeId = (value: string | Stripe.TaxCode | null | undefined): string | null =>
  typeof value === "string" ? value : (value?.id ?? null);

/**
 * Bring the one-time Stripe product's checkout name, description and, when the
 * meta sets one, Stripe Tax product code in line with config/products.ts.
 * Stripe holds its own copy, written once when the product was created, so a
 * wording change on the site would otherwise leave the old promise on the
 * payment page. Runs whenever the owner saves the product in Admin, Pricing,
 * and on every test catalog build. Returns true when Stripe changed.
 */
export async function reconcileProductCopy(opts: { secret: string; meta: ProductMeta; productId: string }): Promise<boolean> {
  const stripe = new Stripe(opts.secret);
  const product = await stripe.products.retrieve(opts.productId);
  const want: Stripe.ProductUpdateParams = {};
  if (product.name !== opts.meta.stripe.name) want.name = opts.meta.stripe.name;
  if ((product.description ?? "") !== opts.meta.stripe.description) want.description = opts.meta.stripe.description;
  const taxCode = opts.meta.stripe.taxCode;
  if (taxCode && taxCodeId(product.tax_code) !== taxCode) want.tax_code = taxCode;
  if (Object.keys(want).length === 0) return false;
  await stripe.products.update(opts.productId, want);
  return true;
}

/**
 * The same for the monthly care Stripe product: its name and description from
 * `meta.care`. Without this, a care plan's wording reached Stripe only when the
 * product was first created. Returns false (and touches nothing) for a product
 * with no care plan. Returns true when Stripe changed.
 */
export async function reconcileCareCopy(opts: { secret: string; meta: ProductMeta; productId: string }): Promise<boolean> {
  const care = opts.meta.care;
  if (!care) return false;
  const stripe = new Stripe(opts.secret);
  const product = await stripe.products.retrieve(opts.productId);
  const want: Stripe.ProductUpdateParams = {};
  if (product.name !== care.name) want.name = care.name;
  if ((product.description ?? "") !== care.description) want.description = care.description;
  if (Object.keys(want).length === 0) return false;
  await stripe.products.update(opts.productId, want);
  return true;
}

export async function syncProductToStripe(opts: {
  secret: string;
  meta: ProductMeta;
  currency: string; // e.g. "cad"
  amountCents: number;
  /** Absolute URL of an image to show on the Checkout page (optional). See stripeImageUrl. */
  imageUrl?: string | null;
  existing: { productId?: string | null; priceId?: string | null };
}): Promise<{ productId: string; priceId: string }> {
  const stripe = new Stripe(opts.secret);
  const currency = opts.currency.toLowerCase();

  let productId = opts.existing.productId || null;
  if (!productId) {
    const product = await stripe.products.create({
      name: opts.meta.stripe.name,
      description: opts.meta.stripe.description,
      statement_descriptor: opts.meta.stripe.statementDescriptor.slice(0, 22),
      images: opts.imageUrl ? [opts.imageUrl] : undefined,
      ...(opts.meta.stripe.taxCode ? { tax_code: opts.meta.stripe.taxCode } : {}),
      metadata: { product_id: opts.meta.id, kind: ONE_TIME_KIND[opts.meta.kind] },
    });
    productId = product.id;
  }

  const price = await stripe.prices.create({
    product: productId,
    currency,
    unit_amount: opts.amountCents,
    metadata: { product_id: opts.meta.id },
  });

  if (opts.existing.priceId && opts.existing.priceId !== price.id) {
    try {
      await stripe.prices.update(opts.existing.priceId, { active: false });
    } catch {
      /* already archived or missing */
    }
  }

  return { productId, priceId: price.id };
}

/**
 * Pushes a product's monthly care plan to Stripe. Its own Stripe product (not
 * the one-time product) so receipts, the customer portal, and statements say
 * "Webline Care" or "Webline Plus", and so a coupon can target the plan without
 * touching the one-time fee. Same immutable-price rule: create a new recurring
 * price, archive the old one. Existing subscribers keep the price they signed up at.
 */
export async function syncCarePlanToStripe(opts: {
  secret: string;
  meta: ProductMeta;
  currency: string;
  monthlyCents: number;
  existing: { productId?: string | null; priceId?: string | null };
}): Promise<{ productId: string; priceId: string }> {
  const care = opts.meta.care;
  if (!care) throw new Error(`${opts.meta.id} has no care plan`);
  const stripe = new Stripe(opts.secret);
  const currency = opts.currency.toLowerCase();

  let productId = opts.existing.productId || null;
  if (!productId) {
    const product = await stripe.products.create({
      name: care.name,
      description: care.description,
      statement_descriptor: care.statementDescriptor.slice(0, 22),
      metadata: { product_id: opts.meta.id, kind: "care" },
    });
    productId = product.id;
  }

  const price = await stripe.prices.create({
    product: productId,
    currency,
    unit_amount: opts.monthlyCents,
    recurring: { interval: "month" },
    metadata: { product_id: opts.meta.id, kind: "care" },
  });

  if (opts.existing.priceId && opts.existing.priceId !== price.id) {
    try {
      await stripe.prices.update(opts.existing.priceId, { active: false });
    } catch {
      /* already archived or missing */
    }
  }

  return { productId, priceId: price.id };
}
