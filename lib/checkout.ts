import type Stripe from "stripe";
import { getTierMeta } from "@/config/pricing";
import { getProductMeta } from "@/config/products";
import { getPlan } from "@/lib/pricing-data";
import { getProduct } from "@/lib/products-data";
import { formatMoney } from "@/lib/money";
import { productIds, type StripeMode } from "@/lib/stripe-mode";

/**
 * Builds Stripe Checkout Session parameters for either a subscription tier
 * (Convert, Grow) or a one-time product (Webline). Shared by the public
 * /api/checkout route and the portal's Plans page, so a lead who signed up
 * first and a visitor who buys straight from the site go through the same
 * rules and land in the same webhook.
 */

export const NOT_CONFIGURED =
  "Online checkout isn't available yet. Please book a call and we'll get you set up.";

const TEST_NOT_SET_UP =
  "Test mode is on, but the test catalog is not set up yet. Open Admin, Test mode, and run Set up test catalog.";

export type CheckoutInput = {
  tier?: string;
  product?: string;
  /** UTM / click ids captured on the marketing site. */
  attribution?: Record<string, unknown>;
  /** Startup deal code (subscription tiers only). */
  deal?: string;
  /** Where the site is served from; used for the default return URLs. */
  origin: string;
  /** Override the return URLs (the portal sends buyers back to the portal). */
  urls?: { success: string; cancel: string };
  /** A signed-in portal member: prefill their email and link the session to their account. */
  customerEmail?: string | null;
  clientReferenceId?: string | null;
  businessName?: string | null;
  /** Live unless a signed-in admin switched test mode on. See lib/test-mode.ts. */
  mode?: StripeMode;
};

export type PreparedCheckout =
  | { ok: true; params: Stripe.Checkout.SessionCreateParams }
  | { ok: false; error: string; status: number };

/**
 * Card only, on every Checkout Session this file builds: Webline
 * (prepareProduct), the growth plans (prepareSubscription) and Webline Care
 * (prepareCarePlan). Apple Pay and Google Pay ride on card, so they still show.
 *
 * Why: Tekmadev offers no payment plan of any kind, for religious reasons
 * (Tekmadev 3.5, 2026-11-27). Webline is one payment, in full. Without this
 * list Stripe shows every method the account has switched on in the Dashboard.
 * Pay-later methods are offered on Canadian subscriptions as well as one-time
 * payments, and one provider's financing option on one-time payments may
 * include interest. An allow-list also keeps out any pay-later method Stripe
 * adds later. This reverses the 2026-09-12 rule that let pay-later options
 * appear on the Webline checkout on purpose.
 *
 * API trap: the installed SDK (stripe 22.2.1) pins API version
 * 2026-05-27.dahlia, where this parameter is `payment_method_types`. From
 * 2026-09-30.endive Stripe renames it `allowed_payment_method_types` and
 * rejects the old name, so an SDK upgrade to an endive version (or later) must
 * rename it in all three sessions, or every checkout fails at session create.
 */
function cardOnly(): Stripe.Checkout.SessionCreateParams.PaymentMethodType[] {
  return ["card"];
}

/** Carry attribution (UTM / click IDs) onto the customer and the Stripe objects. */
function withAttribution(base: Record<string, string>, rawAttr: Record<string, unknown> | undefined): Record<string, string> {
  const metadata = { ...base };
  for (const [k, v] of Object.entries(rawAttr ?? {})) {
    if (typeof v === "string" && v.length > 0 && v.length <= 480) {
      metadata[k.slice(0, 40)] = v;
    }
  }
  return metadata;
}

// Business name and phone feed the client portal account the webhook creates
// the moment payment clears (see app/api/webhooks/stripe).
function businessNameField(defaultValue?: string | null): Stripe.Checkout.SessionCreateParams.CustomField {
  const preset = defaultValue?.trim().slice(0, 255);
  return {
    key: "business_name",
    label: { type: "custom", custom: "Business name" },
    type: "text",
    optional: false,
    ...(preset ? { text: { default_value: preset } } : {}),
  };
}

/** Fields every session gets, whichever offer it is for. */
function common(input: CheckoutInput, metadata: Record<string, string>): Partial<Stripe.Checkout.SessionCreateParams> {
  return {
    billing_address_collection: "required",
    phone_number_collection: { enabled: true },
    custom_fields: [businessNameField(input.businessName)],
    metadata,
    ...(input.customerEmail ? { customer_email: input.customerEmail } : {}),
    ...(input.clientReferenceId ? { client_reference_id: input.clientReferenceId } : {}),
  };
}

/**
 * Subscription tiers: setup fee today, monthly starts in 30 days. Price IDs
 * come from the `plans` table (set in the admin dashboard).
 */
async function prepareSubscription(stripe: Stripe, input: CheckoutInput): Promise<PreparedCheckout> {
  const tierId = input.tier ?? "";
  const meta = getTierMeta(tierId);
  if (!meta || meta.cta.type !== "checkout") return { ok: false, error: "Unknown plan.", status: 400 };

  const plan = await getPlan(tierId);
  const monthlyPrice = plan?.stripe_monthly_price_id;
  const setupPrice = plan?.stripe_setup_price_id;
  if (!monthlyPrice) return { ok: false, error: NOT_CONFIGURED, status: 503 };

  const metadata = withAttribution({ tier: tierId }, input.attribution);
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [{ price: monthlyPrice, quantity: 1 }];

  // The monthly subscription starts one month after the setup is paid. A trial
  // delays only the recurring price; a one-time line item (the setup fee) sits
  // on the first invoice, which Stripe cuts immediately at checkout. So the
  // client is charged the setup today and the first monthly charge lands ~30
  // days later. See https://docs.stripe.com/payments/checkout/free-trials
  const TRIAL_DAYS = 30;

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    // Card only. See cardOnly() for why, and for the API rename to watch.
    payment_method_types: cardOnly(),
    line_items: lineItems,
    ...common(input, metadata),
    success_url: input.urls?.success ?? `${input.origin}/start?checkout=success`,
    cancel_url: input.urls?.cancel ?? `${input.origin}/start?checkout=cancelled`,
    subscription_data: { metadata, trial_period_days: TRIAL_DAYS },
  };

  // Optional startup "deal" link: waive the setup fee (omit the setup line) and
  // auto-apply the deal's promo code. Stripe allows only one discount per
  // checkout, so this replaces allow_promotion_codes rather than stacking.
  const dealCode = (input.deal ?? "").trim();
  if (dealCode) {
    let promoId: string | undefined;
    try {
      const found = await stripe.promotionCodes.list({ code: dealCode, active: true, limit: 1 });
      promoId = found.data[0]?.id;
    } catch (err) {
      console.error("[checkout] deal lookup failed", err instanceof Error ? err.message : String(err));
      return { ok: false, error: "Couldn't apply the deal. Please try again or book a call.", status: 502 };
    }
    if (!promoId) return { ok: false, error: "This deal link is no longer valid.", status: 400 };
    metadata.deal = dealCode.slice(0, 40);
    params.discounts = [{ promotion_code: promoId }];
  } else {
    if (setupPrice) lineItems.push({ price: setupPrice, quantity: 1 });
    params.allow_promotion_codes = true;
  }

  return { ok: true, params };
}

/**
 * One-time products (Webline): a single payment today, in full, by card.
 * payment_method_types is pinned to card (see cardOnly), so no deferred-payment
 * method can appear, whatever the Stripe account has switched on. A Customer is
 * always created so the portal account and the Stripe billing portal
 * (receipts) line up.
 */
async function prepareProduct(input: CheckoutInput): Promise<PreparedCheckout> {
  const meta = getProductMeta(input.product);
  if (!meta) return { ok: false, error: "Unknown product.", status: 400 };
  const row = await getProduct(meta.id);
  const mode = input.mode ?? "live";
  const priceId = row ? productIds(row, mode).priceId : null;
  if (!row?.active || !priceId) {
    return { ok: false, error: mode === "test" ? TEST_NOT_SET_UP : NOT_CONFIGURED, status: 503 };
  }

  const metadata = withAttribution({ product: meta.id }, input.attribution);

  // The recurring plan is disclosed on the payment page itself, before they pay.
  // {monthly} already carries the currency code ("$77 CAD"), so the template in
  // config/products.ts must not add "CAD" after it.
  const careNote =
    meta.care && row.monthly_amount != null
      ? " " +
        meta.care.checkoutNote
          .replace("{monthly}", formatMoney(row.monthly_amount, row.currency, { code: true }))
          .replace("{days}", String(row.monthly_trial_days))
      : "";

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    // Card only: one payment, in full. See cardOnly() for why, and for the API rename to watch.
    payment_method_types: cardOnly(),
    line_items: [{ price: priceId, quantity: 1 }],
    customer_creation: "always",
    invoice_creation: {
      enabled: true,
      invoice_data: { description: `${meta.name}: ${meta.tagline}`, metadata },
    },
    ...common(input, metadata),
    custom_text: { submit: { message: meta.checkout.submitMessage + careNote } },
    submit_type: "pay",
    allow_promotion_codes: true,
    success_url: input.urls?.success ?? `${input.origin}${meta.checkout.successPath}`,
    cancel_url: input.urls?.cancel ?? `${input.origin}${meta.checkout.cancelPath}`,
    payment_intent_data: { metadata, description: `${meta.name}: ${meta.tagline}` },
  };

  return { ok: true, params };
}

export async function prepareCheckout(stripe: Stripe, input: CheckoutInput): Promise<PreparedCheckout> {
  if (input.product) return prepareProduct(input);
  // The growth plans have no sandbox catalog. Refuse rather than let a test
  // checkout reach for live price ids with a sandbox key.
  if ((input.mode ?? "live") === "test") {
    return { ok: false, error: "Test mode covers Webline only. Switch test mode off to check out a plan.", status: 400 };
  }
  return prepareSubscription(stripe, input);
}

// ---------------------------------------------------------------------------
// Care plans (Webline Care): the required monthly plan, started from the portal
// ---------------------------------------------------------------------------

const DAY_MS = 86_400_000;
// Stripe rejects a trial_end less than 48 hours away. A small margin keeps a
// session created right at the edge from failing.
const MIN_TRIAL_MS = 48 * 3_600_000 + 10 * 60_000;

/**
 * When the first monthly charge should land: `trialDays` after the original
 * purchase, never earlier.
 *
 * - More than 48 hours away: that exact moment.
 * - Inside 48 hours: 48 hours from now, the soonest Stripe allows. The buyer is
 *   charged a day or two late at most, never early.
 * - Already passed (the card is added late): no trial, charged today.
 */
export function careFirstChargeAt(purchasedAt: Date, trialDays: number, now = new Date()): Date | null {
  const target = purchasedAt.getTime() + trialDays * DAY_MS;
  const delta = target - now.getTime();
  if (delta <= 0) return null;
  if (delta < MIN_TRIAL_MS) return new Date(now.getTime() + MIN_TRIAL_MS);
  return new Date(target);
}

export type CarePlanInput = {
  productId: string;
  client: { id: string; business_name: string; stripe_customer_id: string | null };
  /** The one-time order the plan belongs to; its payment date starts the clock. */
  order: { id: string; paid_at: string | null; created_at: string } | null;
  /** Used only when the client has no Stripe customer yet. */
  email: string;
  urls: { success: string; cancel: string };
  /** The mode of the client this plan is for. A test client can only use sandbox prices. */
  mode?: StripeMode;
};

/**
 * A Checkout Session in subscription mode for the monthly care plan. The
 * buyer adds a payment method; nothing is due today unless the start date has
 * already passed. Reuses the Stripe customer from the one-time purchase so
 * receipts, the customer portal, and the plan all sit under one customer.
 */
export async function prepareCarePlan(input: CarePlanInput): Promise<PreparedCheckout> {
  const meta = getProductMeta(input.productId);
  if (!meta?.care) return { ok: false, error: "This product has no monthly plan.", status: 400 };
  const row = await getProduct(meta.id);
  const mode = input.mode ?? "live";
  const monthlyPriceId = row ? productIds(row, mode).monthlyPriceId : null;
  if (!row || !monthlyPriceId || row.monthly_amount == null) {
    return { ok: false, error: mode === "test" ? TEST_NOT_SET_UP : NOT_CONFIGURED, status: 503 };
  }

  const purchasedAt = new Date(input.order?.paid_at ?? input.order?.created_at ?? Date.now());
  const firstCharge = careFirstChargeAt(purchasedAt, row.monthly_trial_days);
  const monthly = formatMoney(row.monthly_amount, row.currency, { code: true });
  const when = firstCharge
    ? `Nothing is charged today. Your first ${monthly} charge is on ${firstCharge.toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric", timeZone: "America/Toronto" })}, then monthly.`
    : `Your first ${monthly} charge is today, then monthly.`;

  const metadata: Record<string, string> = {
    kind: "care",
    product: meta.id,
    client_id: input.client.id,
    ...(input.order ? { order_id: input.order.id } : {}),
  };

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    // Card only. See cardOnly() for why, and for the API rename to watch.
    payment_method_types: cardOnly(),
    line_items: [{ price: monthlyPriceId, quantity: 1 }],
    ...(input.client.stripe_customer_id ? { customer: input.client.stripe_customer_id } : { customer_email: input.email }),
    client_reference_id: input.client.id,
    payment_method_collection: "always",
    metadata,
    subscription_data: {
      metadata,
      description: `${meta.care.name} for ${input.client.business_name}`.slice(0, 500),
      ...(firstCharge ? { trial_end: Math.floor(firstCharge.getTime() / 1000) } : {}),
    },
    // So a code scoped to the care plan (care:<product>) can be redeemed here.
    allow_promotion_codes: true,
    // One true statement about the plan (Tekmadev 3.5): required while we host
    // the site, month to month, and the site moves to the client's own hosting
    // when they ask (Terms, Webline Care). Never a bare "Cancel anytime".
    custom_text: {
      submit: {
        message: `${when} ${meta.care.name} is required while we host your site and is month to month. You can cancel from your portal, and we move your site to hosting in your name when you ask.`,
      },
    },
    success_url: input.urls.success,
    cancel_url: input.urls.cancel,
  };

  return { ok: true, params };
}
