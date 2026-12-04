import type Stripe from "stripe";
import { getTierMeta, INSTALL_NAME, PLAN_TRIAL_DAYS } from "@/config/pricing";
import { getProductMeta, type ProductMeta, type ShippingCountry } from "@/config/products";
import { getAllPlans, getPlan } from "@/lib/pricing-data";
import { getProduct, type ProductRow } from "@/lib/products-data";
import { formatMoney } from "@/lib/money";
import { productIds, type StripeMode } from "@/lib/stripe-mode";
import { clampQuantity } from "@/lib/checkout-math";
import { recordPilotCreditCoupon } from "@/lib/pilot-credit";

/**
 * Builds Stripe Checkout Session parameters for a subscription tier (Convert,
 * Grow), a one-time product (Webline, Pilot), a shipped product (Review
 * Magnet) or a care plan (Webline Care, Webline Plus). Shared by the public
 * /api/checkout route and the portal, so a lead who signed up first and a
 * visitor who buys straight from the site go through the same rules and land
 * in the same webhook.
 *
 * The session builders (build*Params, withPilotCredit) are pure: no I/O, so
 * they can be checked with plain fixtures (docs/3.5/PHASE2_DESIGN.md, 14.3).
 * The prepare* functions read the database (and, for the Pilot credit, reuse
 * or create the order's one Stripe coupon) and then call them.
 */

export const NOT_CONFIGURED =
  "Online checkout isn't available yet. Please book a call and we'll get you set up.";

const TEST_NOT_SET_UP =
  "Test mode is on, but the test catalog is not set up yet. Open Admin, Test mode, and run Set up test catalog.";

const PILOT_CREDIT_FAILED =
  "Couldn't apply your Pilot credit. Please try again, or email us and we will set it up for you.";

const PILOT_CREDIT_USED =
  "Your Pilot credit was just used on another checkout. Refresh this page to see where your account stands.";

export type CheckoutInput = {
  tier?: string;
  product?: string;
  /** UTM / click ids captured on the marketing site. Never overrides a key in RESERVED_METADATA_KEYS. */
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
  /** A signed-in client's Stripe customer (same mode). Used instead of customerEmail. */
  customerId?: string | null;
  /** Physical products: the starting quantity. Clamped to the product's range; ignored for anything else. */
  quantity?: number;
  /**
   * Portal upgrade from a Pilot: what was paid comes off the tier's setup.
   * `couponId` is the coupon already offered for this order (orders.credit_coupon_id),
   * reused while it is still good; `tiers` are every tier the Pilot moves up to,
   * so one coupon covers whichever the client picks (default: this tier only).
   */
  pilotCredit?: {
    orderId: string;
    clientId: string;
    netPaidCents: number;
    couponId?: string | null;
    tiers?: readonly string[];
  } | null;
};

export type PreparedCheckout =
  | { ok: true; params: Stripe.Checkout.SessionCreateParams }
  | { ok: false; error: string; status: number };

/**
 * Card only, on every Checkout Session this file builds: Webline and the Pilot
 * (buildProductParams), the Review Magnet (buildPhysicalParams), the growth
 * plans (prepareSubscription) and the care plans (buildCarePlanParams). Apple
 * Pay and Google Pay ride on card, so they still show.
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
 * rename it in every session builder in this file, or every checkout fails at
 * session create.
 */
function cardOnly(): Stripe.Checkout.SessionCreateParams.PaymentMethodType[] {
  return ["card"];
}

/**
 * Metadata keys our own code writes and the webhook routes on. Attribution
 * sent by a browser can never set or overwrite them (trap T1: a Convert buyer
 * posting `{ tier: "grow" }` was provisioned as Grow).
 */
export const RESERVED_METADATA_KEYS = [
  "product",
  "tier",
  "kind",
  "parent",
  "client_id",
  "order_id",
  "deal",
  "pilot_credit_order_id",
  "pilot_credit_amount",
  "pilot_credit_coupon",
] as const;

const RESERVED = new Set<string>(RESERVED_METADATA_KEYS);

/**
 * Carry attribution (UTM / click ids, the ad context id) onto the Stripe
 * objects. String values only (1 to 480 characters, key cut to 40), reserved
 * keys skipped, and `base` written last, so the keys the webhook routes on
 * always come from the server.
 */
export function withAttribution(base: Record<string, string>, raw: Record<string, unknown> | undefined): Record<string, string> {
  const metadata: Record<string, string> = {};
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v !== "string" || v.length === 0 || v.length > 480) continue;
      const key = k.slice(0, 40);
      if (!key || RESERVED.has(key)) continue;
      metadata[key] = v;
    }
  }
  return { ...metadata, ...base };
}

// Business name and phone feed the client portal account the webhook creates
// the moment payment clears (see app/api/webhooks/stripe). Stripe allows a
// label of up to 50 characters.
function businessNameField(defaultValue?: string | null, label = "Business name"): Stripe.Checkout.SessionCreateParams.CustomField {
  const preset = defaultValue?.trim().slice(0, 255);
  return {
    key: "business_name",
    label: { type: "custom", custom: label.slice(0, 50) },
    type: "text",
    optional: false,
    ...(preset ? { text: { default_value: preset } } : {}),
  };
}

/** The Review Magnet opens this page: we print it into the stand. */
function reviewLinkField(): Stripe.Checkout.SessionCreateParams.CustomField {
  return {
    key: "review_link",
    label: { type: "custom", custom: "Google review link or business address" },
    type: "text",
    optional: false,
    text: { maximum_length: 255 },
  };
}

/**
 * Fields every one-time and tier session gets. A signed-in client's own
 * Stripe customer is reused when the caller knows it (receipts and plans stay
 * under one customer); otherwise the email is prefilled when known.
 */
function common(
  input: CheckoutInput,
  metadata: Record<string, string>,
  customFields: Stripe.Checkout.SessionCreateParams.CustomField[] = [businessNameField(input.businessName)],
): Partial<Stripe.Checkout.SessionCreateParams> {
  return {
    billing_address_collection: "required",
    phone_number_collection: { enabled: true },
    custom_fields: customFields,
    metadata,
    ...(input.customerId
      ? { customer: input.customerId, customer_update: { name: "auto", address: "auto" } }
      : input.customerEmail
        ? { customer_email: input.customerEmail }
        : {}),
    ...(input.clientReferenceId ? { client_reference_id: input.clientReferenceId } : {}),
  };
}

// ---------------------------------------------------------------------------
// Pure session builders
// ---------------------------------------------------------------------------

/**
 * One-time products (Webline, Pilot): a single payment today, in full, by
 * card. A Customer is always created (unless one is passed) so the portal
 * account and the Stripe billing portal (receipts) line up.
 */
export function buildProductParams(a: {
  meta: ProductMeta;
  row: ProductRow;
  priceId: string;
  input: CheckoutInput;
}): Stripe.Checkout.SessionCreateParams {
  const { meta, row, priceId, input } = a;
  const metadata = withAttribution({ product: meta.id }, input.attribution);

  // The recurring plan is disclosed on the payment page itself, before they pay.
  // {monthly} already carries the currency code ("$77 CAD"), so the template in
  // config/products.ts must not add "CAD" after it.
  const careNote =
    meta.care && meta.care.checkoutNote && row.monthly_amount != null
      ? " " +
        meta.care.checkoutNote
          .replace("{monthly}", formatMoney(row.monthly_amount, row.currency, { code: true }))
          .replace("{days}", String(row.monthly_trial_days))
      : "";

  return {
    mode: "payment",
    // Card only: one payment, in full. See cardOnly() for why, and for the API rename to watch.
    payment_method_types: cardOnly(),
    line_items: [{ price: priceId, quantity: 1 }],
    // Stripe refuses customer_creation next to an existing customer.
    ...(input.customerId ? {} : { customer_creation: "always" as const }),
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
}

const COUNTRY_NAME: Record<ShippingCountry, string> = { CA: "Canada", US: "the United States" };

/** "Canada and the United States", "Canada". */
function countryList(countries: readonly ShippingCountry[]): string {
  const names = countries.map((c) => COUNTRY_NAME[c] ?? c);
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * Shipped goods (Review Magnet): one payment, an adjustable quantity, a ship-to
 * address, and the two things printed on the stand. Shipping is included in
 * the price, so there is no shipping rate (design 13.9). Never an account: the
 * webhook routes on `kind: "physical"`.
 */
export function buildPhysicalParams(a: {
  meta: ProductMeta;
  priceId: string;
  input: CheckoutInput;
}): Stripe.Checkout.SessionCreateParams {
  const { meta, priceId, input } = a;
  const range = meta.quantity ?? { min: 1, max: 1 };
  const countries = meta.shipping?.countries ?? [];
  const metadata = withAttribution({ product: meta.id, kind: "physical" }, input.attribution);

  return {
    mode: "payment",
    // Card only: one payment, in full. See cardOnly() for why, and for the API rename to watch.
    payment_method_types: cardOnly(),
    line_items: [
      {
        price: priceId,
        quantity: clampQuantity(input.quantity ?? range.min, range),
        adjustable_quantity: { enabled: true, minimum: range.min, maximum: range.max },
      },
    ],
    // Stripe refuses customer_creation next to an existing customer.
    ...(input.customerId ? {} : { customer_creation: "always" as const }),
    invoice_creation: {
      enabled: true,
      invoice_data: { description: `${meta.name}: ${meta.tagline}`, metadata },
    },
    ...common(input, metadata, [
      businessNameField(input.businessName, "Business name, as printed on the stand"),
      reviewLinkField(),
    ]),
    shipping_address_collection: { allowed_countries: [...countries] },
    custom_text: {
      submit: { message: meta.checkout.submitMessage },
      shipping_address: { message: `Where we ship your ${meta.name}. ${countryList(countries)} only.` },
    },
    submit_type: "pay",
    allow_promotion_codes: true,
    success_url: input.urls?.success ?? `${input.origin}${meta.checkout.successPath}`,
    cancel_url: input.urls?.cancel ?? `${input.origin}${meta.checkout.cancelPath}`,
    payment_intent_data: { metadata, description: `${meta.name}: ${meta.tagline}` },
  };
}

/**
 * The Pilot credit on a tier session: the one-off coupon (restricted to the
 * setup product, so it can never land on the $0 trial line of the monthly),
 * the three metadata keys the webhook marks the credit from, and a submit
 * message saying what comes off. Stripe takes `discounts` or
 * `allow_promotion_codes`, never both, so the latter is removed.
 */
export function withPilotCredit(
  params: Stripe.Checkout.SessionCreateParams,
  credit: { couponId: string; orderId: string; amountCents: number; currency: string; trialDays: number },
): Stripe.Checkout.SessionCreateParams {
  const creditMeta: Record<string, string> = {
    pilot_credit_order_id: credit.orderId,
    pilot_credit_amount: String(Math.max(0, Math.round(credit.amountCents))),
    pilot_credit_coupon: credit.couponId,
  };
  const amount = formatMoney(Math.max(0, Math.round(credit.amountCents)), credit.currency, { code: true });
  const rest: Stripe.Checkout.SessionCreateParams = { ...params };
  delete rest.allow_promotion_codes;
  return {
    ...rest,
    discounts: [{ coupon: credit.couponId }],
    metadata: { ...(params.metadata ?? {}), ...creditMeta },
    subscription_data: {
      ...(params.subscription_data ?? {}),
      metadata: { ...(params.subscription_data?.metadata ?? {}), ...creditMeta },
    },
    custom_text: {
      ...(params.custom_text ?? {}),
      submit: {
        message: `Your Pilot credit of ${amount} comes off the ${INSTALL_NAME}. The monthly starts ${credit.trialDays} days from today.`,
      },
    },
  };
}

// ---------------------------------------------------------------------------
// One-time, physical and tier checkouts
// ---------------------------------------------------------------------------

/** The row and the mode's one-time price, or the reason the product cannot be sold. Live needs Purchasable; test ignores it. */
async function sellableRow(
  meta: ProductMeta,
  mode: StripeMode,
): Promise<{ ok: true; row: ProductRow; priceId: string } | { ok: false; error: string; status: number }> {
  const row = await getProduct(meta.id);
  const priceId = row ? productIds(row, mode).priceId : null;
  if (!row || !priceId || !(mode === "test" || row.active)) {
    return { ok: false, error: mode === "test" ? TEST_NOT_SET_UP : NOT_CONFIGURED, status: 503 };
  }
  return { ok: true, row, priceId };
}

/** Webline, Pilot. */
async function prepareProduct(meta: ProductMeta, input: CheckoutInput): Promise<PreparedCheckout> {
  const found = await sellableRow(meta, input.mode ?? "live");
  if (!found.ok) return found;
  return { ok: true, params: buildProductParams({ meta, row: found.row, priceId: found.priceId, input }) };
}

/** Review Magnet. */
async function preparePhysical(meta: ProductMeta, input: CheckoutInput): Promise<PreparedCheckout> {
  const mode = input.mode ?? "live";
  // A shipped product without a quantity range or ship-to countries in config cannot build a valid session.
  if (!meta.quantity || !meta.shipping?.countries.length) {
    return { ok: false, error: mode === "test" ? TEST_NOT_SET_UP : NOT_CONFIGURED, status: 503 };
  }
  const found = await sellableRow(meta, mode);
  if (!found.ok) return found;
  return { ok: true, params: buildPhysicalParams({ meta, priceId: found.priceId, input }) };
}

/**
 * Subscription tiers: setup fee today, monthly starts PLAN_TRIAL_DAYS later.
 * Price IDs come from the `plans` table (set in the admin dashboard).
 */
async function prepareSubscription(stripe: Stripe, input: CheckoutInput): Promise<PreparedCheckout> {
  const tierId = input.tier ?? "";
  const meta = getTierMeta(tierId);
  if (!meta || meta.cta.type !== "checkout") return { ok: false, error: "Unknown plan.", status: 400 };

  const plan = await getPlan(tierId);
  const monthlyPrice = plan?.stripe_monthly_price_id;
  const setupPrice = plan?.stripe_setup_price_id;
  if (!plan || !monthlyPrice) return { ok: false, error: NOT_CONFIGURED, status: 503 };

  const metadata = withAttribution({ tier: tierId }, input.attribution);
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [{ price: monthlyPrice, quantity: 1 }];

  // The monthly subscription starts one month after the setup is paid. A trial
  // delays only the recurring price; a one-time line item (the setup fee) sits
  // on the first invoice, which Stripe cuts immediately at checkout. So the
  // client is charged the setup today and the first monthly charge lands
  // PLAN_TRIAL_DAYS later. See https://docs.stripe.com/payments/checkout/free-trials
  let params: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    // Card only. See cardOnly() for why, and for the API rename to watch.
    payment_method_types: cardOnly(),
    line_items: lineItems,
    ...common(input, metadata),
    success_url: input.urls?.success ?? `${input.origin}/start?checkout=success`,
    cancel_url: input.urls?.cancel ?? `${input.origin}/start?checkout=cancelled`,
    subscription_data: { metadata, trial_period_days: PLAN_TRIAL_DAYS },
  };

  // Optional startup "deal" link: waive the setup fee (omit the setup line) and
  // auto-apply the deal's promo code. Stripe allows only one discount per
  // checkout, so this replaces allow_promotion_codes rather than stacking. A
  // deal also wins over the Pilot credit: with the setup waived there is
  // nothing for the credit to come off.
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
    return { ok: true, params };
  }

  if (setupPrice) lineItems.push({ price: setupPrice, quantity: 1 });
  params.allow_promotion_codes = true;

  // The Pilot credit (portal upgrade only). Never fall through to a checkout
  // without it: a client told the Pilot comes off must not pay the full setup.
  const credit = input.pilotCredit ?? null;
  if (credit && setupPrice) {
    const amount = Math.min(Math.max(0, Math.round(credit.netPaidCents)), plan.setup_amount ?? 0);
    if (amount <= 0) {
      // Stripe sells a setup for this plan but the site holds no setup amount:
      // the two are out of step, and going on would charge the full setup.
      console.error("[checkout] pilot credit: the plan has a setup price but no setup amount", tierId);
      return { ok: false, error: PILOT_CREDIT_FAILED, status: 503 };
    }
    const setupProductId = plan.stripe_setup_product_id;
    if (!setupProductId) {
      console.error("[checkout] pilot credit: the plan has a setup price but no setup product id", tierId);
      return { ok: false, error: PILOT_CREDIT_FAILED, status: 503 };
    }
    const currency = (plan.currency || "cad").toLowerCase();
    const coupon = await pilotCreditCoupon(stripe, {
      orderId: credit.orderId,
      clientId: credit.clientId,
      existingId: credit.couponId ?? null,
      amount,
      currency,
      setupProductId,
      setupProductIds: await upgradeSetupProducts(credit.tiers ?? [tierId], setupProductId),
    });
    if (!coupon.ok) return coupon;
    params = withPilotCredit(params, {
      couponId: coupon.id,
      orderId: credit.orderId,
      amountCents: amount,
      currency,
      trialDays: PLAN_TRIAL_DAYS,
    });
    if (coupon.id !== credit.couponId) await recordPilotCreditCoupon(credit.orderId, coupon.id);
  }

  return { ok: true, params };
}

/** The Stripe setup product of every tier the Pilot moves up to, always including this checkout's own. Sorted, so the coupon parameters are stable. */
async function upgradeSetupProducts(tiers: readonly string[], own: string): Promise<string[]> {
  const ids = new Set<string>([own]);
  try {
    for (const p of await getAllPlans()) {
      if (tiers.includes(p.id) && p.stripe_setup_product_id) ids.add(p.stripe_setup_product_id);
    }
  } catch (err) {
    // Only this tier's product then: the coupon still works for this checkout.
    console.error("[checkout] pilot credit: plans not read", err instanceof Error ? err.message : String(err));
  }
  return [...ids].sort();
}

/** A Stripe error worth one more try: Stripe's own failure or the connection, never a refusal of the request. */
function transientStripeError(err: unknown): boolean {
  const e = (err ?? {}) as { type?: unknown; statusCode?: unknown };
  return (
    e.type === "StripeAPIError" ||
    e.type === "StripeConnectionError" ||
    (typeof e.statusCode === "number" && e.statusCode >= 500)
  );
}

function stripeMissing(err: unknown): boolean {
  const e = (err ?? {}) as { code?: unknown; statusCode?: unknown };
  return e.code === "resource_missing" || e.statusCode === 404;
}

/**
 * The Pilot credit coupon: one per Pilot order, not one per tier or per click.
 * It applies to the setup product of every tier the Pilot moves up to and has
 * max_redemptions 1, so Stripe itself refuses a second open checkout that
 * carries it (a Convert and a Grow page opened side by side, or a tab left
 * open for hours): the credit is redeemed once. The webhook's conflict notice
 * stays as the backstop.
 *
 * The coupon already offered (orders.credit_coupon_id) is reused while it is
 * unredeemed and still matches the amount, currency and products. A stale one
 * is deleted before a new one is made, so an older open checkout cannot be
 * paid with it. No redeem_by: a coupon id cannot be typed at checkout (only a
 * promotion code can), so only this code ever attaches it, and
 * max_redemptions is the limit that matters.
 *
 * The idempotency key names the order, amount and products, so a double click
 * gets the same coupon. Stripe stores a failed result under its key too, so a
 * transient failure is retried once under a key that changes every minute.
 */
async function pilotCreditCoupon(
  stripe: Stripe,
  input: {
    orderId: string;
    clientId: string;
    existingId: string | null;
    amount: number;
    currency: string;
    setupProductId: string;
    setupProductIds: string[];
  },
): Promise<{ ok: true; id: string } | { ok: false; error: string; status: number }> {
  const fail = (status: number) => ({ ok: false as const, error: PILOT_CREDIT_FAILED, status });

  if (input.existingId) {
    let existing: Stripe.Coupon | null = null;
    try {
      existing = await stripe.coupons.retrieve(input.existingId, { expand: ["applies_to"] });
    } catch (err) {
      if (!stripeMissing(err)) {
        console.error("[checkout] pilot credit coupon lookup failed", err instanceof Error ? err.message : String(err));
        return fail(502);
      }
    }
    if (existing) {
      // Redeemed: a checkout with this credit was paid, and the webhook is on its way.
      if ((existing.times_redeemed ?? 0) > 0) return { ok: false, error: PILOT_CREDIT_USED, status: 409 };
      const products = existing.applies_to?.products ?? [];
      const reusable =
        existing.valid &&
        existing.amount_off === input.amount &&
        (existing.currency ?? "").toLowerCase() === input.currency &&
        existing.duration === "once" &&
        existing.max_redemptions === 1 &&
        products.includes(input.setupProductId) &&
        existing.metadata?.pilot_order_id === input.orderId;
      if (reusable) return { ok: true, id: existing.id };
      try {
        await stripe.coupons.del(existing.id);
      } catch (err) {
        if (!stripeMissing(err)) {
          // Left alive, it could still pay an older open checkout: stop rather than make a second coupon.
          console.error("[checkout] stale pilot credit coupon not deleted", err instanceof Error ? err.message : String(err));
          return fail(502);
        }
      }
    }
  }

  const params: Stripe.CouponCreateParams = {
    amount_off: input.amount,
    currency: input.currency,
    duration: "once",
    max_redemptions: 1,
    applies_to: { products: input.setupProductIds },
    name: "Pilot credit",
    metadata: { kind: "pilot_credit", pilot_order_id: input.orderId, client_id: input.clientId },
  };
  const baseKey = `pilot_credit:${input.orderId}:${input.currency}:${input.amount}:${input.setupProductIds.join(",")}`;
  const create = async (key: string) => (await stripe.coupons.create(params, { idempotencyKey: key.slice(0, 255) })).id;

  try {
    let id: string;
    try {
      id = await create(baseKey);
    } catch (err) {
      if (!transientStripeError(err)) throw err;
      id = await create(`${baseKey}:r${Math.floor(Date.now() / 60_000)}`);
    }
    // The key replayed a coupon made earlier that was found stale or gone above: make a fresh one.
    if (id === input.existingId) id = await create(`${baseKey}:n${Date.now()}`);
    return { ok: true, id };
  } catch (err) {
    console.error("[checkout] pilot credit coupon failed", err instanceof Error ? err.message : String(err));
    return fail(502);
  }
}

export async function prepareCheckout(stripe: Stripe, input: CheckoutInput): Promise<PreparedCheckout> {
  // Trap T3: never let a product quietly win over a plan (or the reverse).
  if (input.product && input.tier) return { ok: false, error: "Send a plan or a product, not both.", status: 400 };

  if (input.product) {
    const meta = getProductMeta(input.product);
    if (!meta) return { ok: false, error: "Unknown product.", status: 400 };
    // Refused before any I/O: a care level is only ever started at the portal care step.
    if (meta.kind === "care_level") return { ok: false, error: "This plan is set up from your client portal.", status: 400 };
    if (meta.kind === "physical") return preparePhysical(meta, input);
    return prepareProduct(meta, input);
  }

  // The growth plans have no sandbox catalog (design 13.2). Refuse rather than
  // let a test checkout reach for live price ids with a sandbox key.
  if ((input.mode ?? "live") === "test") {
    return { ok: false, error: "Convert and Grow cannot be bought in the Stripe sandbox yet.", status: 400 };
  }
  return prepareSubscription(stripe, input);
}

/**
 * The public /api/checkout body, checked before any I/O. A plan or a product,
 * never both (trap T3); a product only when it may be sold from the public
 * site (Webline Plus never is); a quantity only when it is a finite number.
 */
export function parsePublicCheckoutBody(
  body: unknown,
):
  | {
      ok: true;
      tier?: string;
      product?: string;
      attribution?: Record<string, unknown>;
      deal: string;
      quantity?: number;
    }
  | { ok: false; error: string; status: number } {
  if (!body || typeof body !== "object" || Array.isArray(body)) return { ok: false, error: "Bad request.", status: 400 };
  const b = body as Record<string, unknown>;
  const tier = typeof b.tier === "string" && b.tier ? b.tier : undefined;
  const product = typeof b.product === "string" && b.product ? b.product : undefined;
  if (tier && product) return { ok: false, error: "Send a plan or a product, not both.", status: 400 };
  if (product && !getProductMeta(product)?.sellFrom.publicCheckout) {
    return { ok: false, error: "Unknown product.", status: 400 };
  }
  const attribution =
    b.attribution && typeof b.attribution === "object" && !Array.isArray(b.attribution)
      ? (b.attribution as Record<string, unknown>)
      : undefined;
  const q = b.quantity == null || b.quantity === "" ? Number.NaN : Number(b.quantity);
  return {
    ok: true,
    tier,
    product,
    attribution,
    deal: String(b.deal ?? ""),
    ...(Number.isFinite(q) ? { quantity: q } : {}),
  };
}

// ---------------------------------------------------------------------------
// Care plans (Webline Care, Webline Plus): the required monthly plan, started
// from the portal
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
  /** The parent product (webline). */
  productId: string;
  /** A care level id (webline_plus); default the parent's own care plan. */
  level?: string;
  client: { id: string; business_name: string; stripe_customer_id: string | null };
  /** The one-time order the plan belongs to; its payment date starts the clock. */
  order: { id: string; paid_at: string | null; created_at: string } | null;
  /** Used only when the client has no Stripe customer yet. */
  email: string;
  urls: { success: string; cancel: string };
  /** The mode of the client this plan is for. A test client can only use sandbox prices. */
  mode?: StripeMode;
};

function longDate(d: Date): string {
  return d.toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric", timeZone: "America/Toronto" });
}

/**
 * The care plan session. Subscription mode, the level's monthly price, plus
 * its one-time setup when it has one (a one-time line sits on the first
 * invoice and is charged today, trial or not). The first monthly charge is
 * counted from the parent purchase, the same clock for every level.
 */
export function buildCarePlanParams(a: {
  parent: ProductMeta;
  level: ProductMeta;
  levelRow: ProductRow;
  monthlyPriceId: string;
  setupPriceId: string | null;
  client: { id: string; business_name: string; stripe_customer_id: string | null };
  order: { id: string; paid_at: string | null; created_at: string } | null;
  email: string;
  urls: { success: string; cancel: string };
  now?: Date;
}): Stripe.Checkout.SessionCreateParams {
  const care = a.level.care;
  if (!care) throw new Error(`${a.level.id} has no care plan`);
  if (a.levelRow.monthly_amount == null) throw new Error(`${a.level.id} has no monthly amount`);

  const now = a.now ?? new Date();
  const purchasedAt = new Date(a.order?.paid_at ?? a.order?.created_at ?? now.getTime());
  const firstCharge = careFirstChargeAt(purchasedAt, a.levelRow.monthly_trial_days, now);
  const monthly = formatMoney(a.levelRow.monthly_amount, a.levelRow.currency, { code: true });
  const setup = a.setupPriceId ? formatMoney(a.levelRow.amount, a.levelRow.currency, { code: true }) : null;

  const when = setup
    ? firstCharge
      ? `Today you pay the ${setup} setup. Your first ${monthly} monthly charge is on ${longDate(firstCharge)}, then monthly.`
      : `Today you pay the ${setup} setup and your first ${monthly} month, then monthly.`
    : firstCharge
      ? `Nothing is charged today. Your first ${monthly} charge is on ${longDate(firstCharge)}, then monthly.`
      : `Your first ${monthly} charge is today, then monthly.`;

  const metadata: Record<string, string> = {
    kind: "care",
    product: a.level.id,
    parent: a.parent.id,
    client_id: a.client.id,
    ...(a.order ? { order_id: a.order.id } : {}),
  };

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [{ price: a.monthlyPriceId, quantity: 1 }];
  if (a.setupPriceId) lineItems.push({ price: a.setupPriceId, quantity: 1 });

  return {
    mode: "subscription",
    // Card only. See cardOnly() for why, and for the API rename to watch.
    payment_method_types: cardOnly(),
    line_items: lineItems,
    ...(a.client.stripe_customer_id ? { customer: a.client.stripe_customer_id } : { customer_email: a.email }),
    client_reference_id: a.client.id,
    payment_method_collection: "always",
    metadata,
    subscription_data: {
      metadata,
      description: `${care.name} for ${a.client.business_name}`.slice(0, 500),
      ...(firstCharge ? { trial_end: Math.floor(firstCharge.getTime() / 1000) } : {}),
    },
    // So a code scoped to the care plan (care:<product>) can be redeemed here.
    allow_promotion_codes: true,
    // The charge sentence, then one true statement about the plan (Tekmadev
    // 3.5): required while we host the site, month to month, and the site
    // moves to the client's own hosting when they ask. Never a bare "Cancel anytime".
    custom_text: { submit: { message: `${when} ${care.submitMessage}` } },
    success_url: a.urls.success,
    cancel_url: a.urls.cancel,
  };
}

/**
 * A Checkout Session in subscription mode for a care plan: the parent's own
 * (Webline Care) or a care level of it (Webline Plus). Reuses the Stripe
 * customer from the one-time purchase so receipts, the customer portal, and
 * the plan all sit under one customer.
 */
export async function prepareCarePlan(input: CarePlanInput): Promise<PreparedCheckout> {
  const parent = getProductMeta(input.productId);
  // A care level is never a parent: its own `care` is the plan it sells, not one that comes with it.
  if (!parent?.care || parent.kind === "care_level") return { ok: false, error: "This product has no monthly plan.", status: 400 };

  const level = getProductMeta(input.level || parent.id);
  const belongs =
    Boolean(level?.care) && (level?.id === parent.id || (level?.kind === "care_level" && level.parent === parent.id));
  if (!level || !belongs) return { ok: false, error: "That care plan does not belong to this product.", status: 400 };

  const mode = input.mode ?? "live";
  const missing: PreparedCheckout = { ok: false, error: mode === "test" ? TEST_NOT_SET_UP : NOT_CONFIGURED, status: 503 };
  const row = await getProduct(level.id);
  if (!row) return missing;
  const ids = productIds(row, mode);
  if (!ids.monthlyPriceId || row.monthly_amount == null) return missing;

  // Only a care level has a setup: on the parent's own row, amount and the
  // one-time price are the parent's purchase (the Webline build), never a setup.
  let setupPriceId: string | null = null;
  if (level.kind === "care_level") {
    if (mode !== "test" && !row.active) return missing;
    if (row.amount > 0) {
      if (!ids.priceId) return missing;
      setupPriceId = ids.priceId;
    }
  }

  return {
    ok: true,
    params: buildCarePlanParams({
      parent,
      level,
      levelRow: row,
      monthlyPriceId: ids.monthlyPriceId,
      setupPriceId,
      client: input.client,
      order: input.order,
      email: input.email,
      urls: input.urls,
    }),
  };
}
