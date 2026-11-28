import type Stripe from "stripe";
import type { OrderRow } from "@/lib/orders-data";

/**
 * Pure arithmetic and reading of completed Stripe Checkout Sessions. No
 * runtime imports (types only) and no I/O, so every function here can be
 * checked with plain JSON fixtures (docs/3.5/PHASE2_DESIGN.md, section 14).
 *
 * The webhook routes a session, reads its line items, ship-to and custom
 * fields from here; the portal and the webhook work out the Pilot credit from
 * here, so both sides always agree on the number.
 */

export type ShippingAddress = {
  line1: string | null;
  line2: string | null;
  city: string | null;
  state: string | null;
  postal_code: string | null;
  country: string | null;
};

export type CheckoutRoute = "care" | "order" | "plan";

/** care: subscription + metadata.kind=care. order: payment mode. plan: anything else (tier subscription). */
export function routeCheckoutSession(s: Pick<Stripe.Checkout.Session, "mode" | "metadata">): CheckoutRoute {
  if (s.mode === "subscription" && s.metadata?.kind === "care") return "care";
  if (s.mode === "payment") return "order";
  return "plan";
}

/**
 * From an EXPANDED s.line_items only (no I/O): total quantity across lines and
 * the first line's unit price. Null when the session carries no line items.
 */
export function sessionLineSummary(s: Stripe.Checkout.Session): { quantity: number; unitAmount: number | null } | null {
  const lines = s.line_items?.data;
  if (!Array.isArray(lines) || lines.length === 0) return null;
  let quantity = 0;
  for (const line of lines) {
    const q = typeof line.quantity === "number" && Number.isFinite(line.quantity) ? line.quantity : 1;
    quantity += q;
  }
  const unit = lines[0]?.price?.unit_amount;
  return { quantity: Math.max(1, quantity), unitAmount: typeof unit === "number" ? unit : null };
}

type AddressLike = {
  line1?: string | null;
  line2?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  country?: string | null;
} | null;

type ShippingDetailsLike = { name?: string | null; address?: AddressLike } | null | undefined;

const text = (v: unknown): string | null => (typeof v === "string" && v.trim().length > 0 ? v.trim() : null);

/**
 * Ship-to from s.collected_information.shipping_details (dahlia API), falling
 * back to a top-level shipping_details if present. amount = s.shipping_cost?.amount_total ?? 0.
 */
export function shippingFromSession(s: Stripe.Checkout.Session): { name: string | null; address: ShippingAddress | null; amount: number } {
  const collected = s.collected_information?.shipping_details as ShippingDetailsLike;
  // Older API versions put it on the session itself; the current SDK type no longer has it.
  const legacy = (s as unknown as { shipping_details?: ShippingDetailsLike }).shipping_details;
  const details = collected ?? legacy ?? null;
  const a = details?.address ?? null;
  const address: ShippingAddress | null = a
    ? {
        line1: text(a.line1),
        line2: text(a.line2),
        city: text(a.city),
        state: text(a.state),
        postal_code: text(a.postal_code),
        country: text(a.country),
      }
    : null;
  const amount = s.shipping_cost?.amount_total;
  return {
    name: text(details?.name),
    address,
    amount: typeof amount === "number" && Number.isFinite(amount) ? amount : 0,
  };
}

/** Every custom field with a value, by key: text.value, dropdown.value or numeric.value, trimmed. */
export function checkoutFieldsFromSession(s: Stripe.Checkout.Session): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of s.custom_fields ?? []) {
    if (!f?.key) continue;
    const raw =
      f.type === "dropdown" ? f.dropdown?.value : f.type === "numeric" ? f.numeric?.value : f.type === "text" ? f.text?.value : null;
    const value = text(raw ?? f.text?.value ?? f.dropdown?.value ?? f.numeric?.value ?? null);
    if (value) out[f.key] = value;
  }
  return out;
}

/** Integer in [range.min, range.max]; floors decimals; anything non-finite or below min is min. */
export function clampQuantity(value: unknown, range: { min: number; max: number }): number {
  const n =
    typeof value === "number" ? value : typeof value === "string" && value.trim() !== "" ? Number(value.trim()) : Number.NaN;
  if (!Number.isFinite(n)) return range.min;
  const whole = Math.floor(n);
  if (whole < range.min) return range.min;
  if (whole > range.max) return range.max;
  return whole;
}

const num = (v: number | null | undefined): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);

/**
 * Pre-tax amount a Pilot order credits, capped at setupCents. 0 when the order
 * is already credited, or its status is not paid or partially_refunded.
 * net = amount_total - amount_tax - amount_refunded (each null as 0). Refunds
 * come off the pre-tax amount first, which never over-credits. Clamped to [0, setupCents].
 */
export function pilotCreditCents(
  order: Pick<OrderRow, "status" | "amount_total" | "amount_tax" | "amount_refunded" | "credited_at">,
  setupCents: number,
): number {
  if (order.credited_at) return 0;
  if (order.status !== "paid" && order.status !== "partially_refunded") return 0;
  const net = num(order.amount_total) - num(order.amount_tax) - num(order.amount_refunded);
  const capped = Math.min(net, setupCents);
  return Number.isFinite(capped) ? Math.max(0, Math.round(capped)) : 0;
}

/**
 * The credit a completed tier session actually applied: reads
 * metadata.pilot_credit_order_id, pilot_credit_amount and pilot_credit_coupon;
 * amountCents = min(Number(pilot_credit_amount) or 0, s.total_details?.amount_discount ?? 0).
 * Null when the session carried no credit.
 */
export function pilotCreditFromSession(s: Stripe.Checkout.Session): { orderId: string; amountCents: number; couponId: string | null } | null {
  const meta = s.metadata ?? {};
  const orderId = text(meta.pilot_credit_order_id);
  if (!orderId) return null;
  const offered = Number(meta.pilot_credit_amount);
  const discounted = num(s.total_details?.amount_discount);
  const amountCents = Math.max(0, Math.min(Number.isFinite(offered) ? offered : 0, discounted));
  return { orderId, amountCents: Math.round(amountCents), couponId: text(meta.pilot_credit_coupon) };
}
