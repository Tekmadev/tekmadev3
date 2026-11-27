import type Stripe from "stripe";
import { db, type Client } from "@/lib/clients-data";

/**
 * One-time purchases (Stripe Checkout in `payment` mode). A row is written
 * when the session completes and kept in step with refunds and disputes by
 * the webhook. `subscriptions` remains the record for recurring plans.
 */

export type OrderStatus = "pending" | "paid" | "failed" | "refunded" | "partially_refunded" | "disputed";

export type OrderRow = {
  id: string;
  product_id: string | null;
  client_id: string | null;
  stripe_checkout_session_id: string | null;
  stripe_payment_intent_id: string | null;
  stripe_customer_id: string | null;
  stripe_invoice_id: string | null;
  email: string | null;
  name: string | null;
  phone: string | null;
  business_name: string | null;
  status: OrderStatus;
  amount_subtotal: number | null;
  amount_discount: number | null;
  amount_tax: number | null;
  amount_total: number | null;
  amount_refunded: number;
  currency: string | null;
  /**
   * card, link, ... as reported by Stripe. Checkout is card only since Tekmadev
   * 3.5; an order from before that may hold a pay-later provider's type
   * (klarna, afterpay_clearpay, affirm). It is the accounting record of how
   * that order was paid, so it is never rewritten.
   */
  payment_method_type: string | null;
  promotion_code: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  click_ids: Record<string, string> | null;
  paid_at: string | null;
  refunded_at: string | null;
  /** Stripe's own flag. False is a sandbox purchase: never revenue. */
  livemode: boolean;
  raw: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
};

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const CLICK_ID_KEYS = ["gclid", "fbclid", "ttclid", "msclkid", "li_fat_id"] as const;

function str(v: unknown): string | null {
  return typeof v === "string" && v.length > 0 ? v : null;
}

/** Everything a Checkout Session tells us about the order, shaped for the table. */
export function orderFromSession(
  s: Stripe.Checkout.Session,
  extra: { productId: string | null; paymentMethodType: string | null; status: OrderStatus },
): Omit<OrderRow, "id" | "created_at" | "updated_at" | "client_id" | "amount_refunded" | "refunded_at"> {
  const meta = s.metadata ?? {};
  const utm: Record<string, string | null> = {};
  for (const k of UTM_KEYS) utm[k] = str(meta[k]);
  const clickIds: Record<string, string> = {};
  for (const k of CLICK_ID_KEYS) {
    const v = str(meta[k]);
    if (v) clickIds[k] = v;
  }
  const businessField = s.custom_fields?.find((f) => f.key === "business_name");
  // Session-level discounts carry the promotion code; typed loosely because
  // the SDK's shape for this field has shifted between API versions.
  const applied = (s as unknown as { discounts?: { promotion_code?: string | { code?: string } | null }[] }).discounts?.[0];
  const promo = applied?.promotion_code ?? null;

  return {
    product_id: extra.productId,
    stripe_checkout_session_id: s.id,
    stripe_payment_intent_id: typeof s.payment_intent === "string" ? s.payment_intent : (s.payment_intent?.id ?? null),
    stripe_customer_id: typeof s.customer === "string" ? s.customer : (s.customer?.id ?? null),
    stripe_invoice_id: typeof s.invoice === "string" ? s.invoice : (s.invoice?.id ?? null),
    email: s.customer_details?.email ?? s.customer_email ?? null,
    name: s.customer_details?.name ?? null,
    phone: s.customer_details?.phone ?? null,
    business_name: businessField?.text?.value?.trim() || null,
    status: extra.status,
    amount_subtotal: s.amount_subtotal ?? null,
    amount_discount: s.total_details?.amount_discount ?? null,
    amount_tax: s.total_details?.amount_tax ?? null,
    amount_total: s.amount_total ?? null,
    currency: s.currency ?? null,
    payment_method_type: extra.paymentMethodType,
    promotion_code: typeof promo === "string" ? promo : (promo?.code ?? null),
    utm_source: utm.utm_source,
    utm_medium: utm.utm_medium,
    utm_campaign: utm.utm_campaign,
    utm_term: utm.utm_term,
    utm_content: utm.utm_content,
    click_ids: Object.keys(clickIds).length ? clickIds : null,
    paid_at: extra.status === "paid" ? new Date().toISOString() : null,
    livemode: s.livemode,
    raw: s as unknown as Record<string, unknown>,
  };
}

/** Idempotent on the Checkout Session id (Stripe retries webhooks). */
export async function upsertOrder(row: ReturnType<typeof orderFromSession>): Promise<OrderRow> {
  const { data, error } = await db()
    .from("orders")
    .upsert(row, { onConflict: "stripe_checkout_session_id" })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return data as OrderRow;
}

export async function getOrderBySession(sessionId: string): Promise<OrderRow | null> {
  const { data } = await db().from("orders").select("*").eq("stripe_checkout_session_id", sessionId).maybeSingle();
  return (data as OrderRow | null) ?? null;
}

export async function getOrderByPaymentIntent(paymentIntentId: string): Promise<OrderRow | null> {
  const { data } = await db().from("orders").select("*").eq("stripe_payment_intent_id", paymentIntentId).maybeSingle();
  return (data as OrderRow | null) ?? null;
}

export async function updateOrder(id: string, patch: Partial<OrderRow>): Promise<OrderRow> {
  const { data, error } = await db().from("orders").update(patch).eq("id", id).select("*").single();
  if (error) throw new Error(error.message);
  return data as OrderRow;
}

/**
 * Most recent order for a client (by link, then by Stripe customer, then by
 * email). Always within the client's own mode: the email fallback would
 * otherwise hand a real client a sandbox order that used the same address,
 * and its date starts the care plan's clock.
 */
export async function getLatestOrderForClient(client: Client): Promise<OrderRow | null> {
  const supabase = db();
  const live = !client.is_test;
  const byLink = await supabase
    .from("orders")
    .select("*")
    .eq("livemode", live)
    .eq("client_id", client.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (byLink.data) return byLink.data as OrderRow;
  if (client.stripe_customer_id) {
    const byCustomer = await supabase
      .from("orders")
      .select("*")
      .eq("livemode", live)
      .eq("stripe_customer_id", client.stripe_customer_id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (byCustomer.data) return byCustomer.data as OrderRow;
  }
  const byEmail = await supabase
    .from("orders")
    .select("*")
    .eq("livemode", live)
    .ilike("email", client.primary_email)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return (byEmail.data as OrderRow | null) ?? null;
}

/** Real orders only. Sandbox purchases are listed on the admin Test mode page and nowhere else. */
export async function listOrders(limit = 200): Promise<OrderRow[]> {
  const { data } = await db().from("orders").select("*").eq("livemode", true).order("created_at", { ascending: false }).limit(limit);
  return (data ?? []) as OrderRow[];
}

/**
 * Human label for how a PAST order was paid, for admin lists, the admin
 * notification and the client's own Billing page. This is a ledger, not an
 * offer: checkout is card only since Tekmadev 3.5 (lib/checkout.ts), and the
 * pay-later provider names below stay only so orders taken before that still
 * read correctly. The grep gate allows them in this file for that reason
 * (LEDGER in docs/3.5/grep-gate.mjs). Never reuse these labels in copy.
 */
export function paymentMethodLabel(type: string | null | undefined): string {
  switch (type) {
    case "klarna":
      return "Klarna";
    case "afterpay_clearpay":
      return "Afterpay";
    case "affirm":
      return "Affirm";
    case "link":
      return "Link";
    case "card":
      return "Card";
    case null:
    case undefined:
      return "-";
    default:
      return type.replace(/_/g, " ");
  }
}

/**
 * True when a past order was paid through a pay-later provider, so the client's
 * Billing page can point them to that provider for anything still owed. Card,
 * Link and every other method answer false (a Link payer was once told Link
 * held a payment schedule for them, which was never true).
 */
export function paidThroughProvider(type: string | null | undefined): boolean {
  return type === "klarna" || type === "afterpay_clearpay" || type === "afterpay" || type === "affirm";
}
