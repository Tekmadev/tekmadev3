import type { OrderRow } from "@/lib/orders-data";
import { formatMoney } from "@/lib/money";

/**
 * The words of two purchase notices, kept pure (no I/O, no database) so they
 * can be checked with plain fixtures (docs/3.5/PHASE2_DESIGN.md, section 6.4):
 *
 * - fulfilmentNotice: the admin inbox item for a shipped product (Review
 *   Magnet) that was just paid. It is the to-do: who bought, how many, where
 *   it goes, and what goes on the stand.
 * - careStartedCopy: the activity line and the client's notification when a
 *   care plan is set up (Webline Care, or Webline Plus with its setup charged
 *   today).
 */

type FulfilmentOrder = Pick<
  OrderRow,
  | "quantity"
  | "business_name"
  | "name"
  | "email"
  | "shipping_name"
  | "shipping_address"
  | "checkout_fields"
  | "amount_total"
  | "currency"
  | "livemode"
>;

const filled = (v: unknown): string | null => (typeof v === "string" && v.trim().length > 0 ? v.trim() : null);

/** order.fulfil title and body. */
export function fulfilmentNotice(order: FulfilmentOrder, productName: string): { title: string; body: string } {
  const fields = order.checkout_fields ?? {};
  const q = typeof order.quantity === "number" && Number.isFinite(order.quantity) && order.quantity >= 1 ? Math.floor(order.quantity) : 1;
  const buyer = filled(order.business_name) ?? filled(fields.business_name) ?? filled(order.name) ?? filled(order.email) ?? "Someone";
  const title = `${buyer} ordered ${q} ${productName}${q === 1 ? "" : "s"}: make and ship ${q === 1 ? "it" : "them"}`;

  const a = order.shipping_address;
  const shipTo = a
    ? [
        filled(order.shipping_name) ?? filled(order.name),
        filled(a.line1),
        filled(a.line2),
        [filled(a.city), filled(a.state), filled(a.postal_code)].filter(Boolean).join(" ") || null,
        filled(a.country),
      ]
        .filter(Boolean)
        .join(", ")
    : "";

  const parts = [
    a && shipTo ? `Ship to ${shipTo}` : "No ship-to address: check the order in Stripe",
    `Name on the stand: ${filled(fields.business_name) ?? filled(order.business_name) ?? "not given"}`,
    `Review link: ${filled(fields.review_link) ?? "not given"}`,
    typeof order.amount_total === "number" && Number.isFinite(order.amount_total)
      ? `Paid ${formatMoney(order.amount_total, order.currency || "cad", { code: true, cents: true })}`
      : null,
    order.livemode === false ? "Stripe sandbox" : null,
  ];
  return { title, body: parts.filter(Boolean).join(" · ") };
}

/**
 * The care_started notification body and the care.started activity summary.
 * `paidToday` and `firstChargeText` arrive formatted: the amount with
 * formatMoney(..., { code: true }), the date as a long Toronto date.
 */
export function careStartedCopy(a: { planName: string; paidToday: string | null; firstChargeText: string | null }): {
  summary: string;
  body: string;
} {
  const summary = [
    `${a.planName} set up.`,
    a.paidToday ? `Paid ${a.paidToday} today.` : null,
    a.firstChargeText ? `First monthly charge ${a.firstChargeText}.` : null,
  ]
    .filter(Boolean)
    .join(" ");

  // One true statement about the care plan (Tekmadev 3.5): month to month,
  // managed from Billing. Never a bare "cancel anytime".
  let body: string;
  if (!a.paidToday && a.firstChargeText) {
    body = `Thanks. Nothing was charged today. Your first monthly charge is on ${a.firstChargeText}. The plan is month to month, and you manage it from Billing.`;
  } else if (!a.paidToday) {
    body = "Thanks. Your plan is active. It is month to month, and you manage it from Billing.";
  } else if (a.firstChargeText) {
    body = `Thanks. Your setup payment of ${a.paidToday} went through. Your first monthly charge is on ${a.firstChargeText}. The plan is month to month, and you manage it from Billing.`;
  } else {
    body = `Thanks. Your first payment of ${a.paidToday} went through and your plan is active. It is month to month, and you manage it from Billing.`;
  }
  return { summary, body };
}
