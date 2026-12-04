import { db, type Client } from "@/lib/clients-data";
import { productMeta } from "@/config/products";
import { pilotCreditCents } from "@/lib/checkout-math";
import { OrderWriteError, type OrderRow } from "@/lib/orders-data";

/**
 * The Pilot credit: what a client paid for the Pilot comes off the Convert or
 * Grow setup when they move up from their portal. The portal offers it
 * (findCreditablePilotOrder, then a one-off coupon on the setup); the webhook
 * marks it used, once (markPilotCredited). The mark lives on the Pilot's own
 * `orders` row (migration 20261127000002), so one order can credit one
 * checkout and no more.
 *
 * Before that migration is applied the credit columns do not exist: the
 * lookups below then find nothing (they never throw), and no Pilot can be
 * bought yet anyway, because its products row is seeded by the same file.
 */

/** Product ids whose orders credit toward a growth setup (today: ["pilot"]). */
export const CREDIT_PRODUCT_IDS: readonly string[] = productMeta.filter((p) => p.creditsTowardSetup).map((p) => p.id);

export type CreditablePilotOrder = { order: OrderRow; netPaidCents: number };

const CREDITABLE_STATUSES = ["paid", "partially_refunded"] as const;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** An email as an exact, case-insensitive ilike pattern (an underscore in an address is not a wildcard). */
const likeExact = (value: string) => value.replace(/[\\%_]/g, (c) => `\\${c}`);

/** PostgREST filter: an order linked to nobody yet, or to this client. Only a uuid reaches it. */
const unlinkedOrMine = (clientId: string) =>
  UUID.test(clientId) ? `client_id.is.null,client_id.eq.${clientId}` : "client_id.is.null";

/**
 * Newest order of a credit product for this client, same mode
 * (livemode = !client.is_test), status paid or partially_refunded,
 * credited_at null, with pilotCreditCents(order, Infinity) > 0. Matched by
 * client_id, then stripe_customer_id, then email (ilike). Null otherwise.
 */
export async function findCreditablePilotOrder(
  client: Pick<Client, "id" | "is_test" | "stripe_customer_id" | "primary_email">,
): Promise<CreditablePilotOrder | null> {
  if (CREDIT_PRODUCT_IDS.length === 0) return null;
  const live = !client.is_test;
  const candidates = () =>
    db()
      .from("orders")
      .select("*")
      .eq("livemode", live)
      .in("product_id", [...CREDIT_PRODUCT_IDS])
      .in("status", [...CREDITABLE_STATUSES])
      .is("credited_at", null);

  const pick = (rows: unknown): CreditablePilotOrder | null => {
    for (const order of (Array.isArray(rows) ? rows : []) as OrderRow[]) {
      const netPaidCents = pilotCreditCents(order, Number.POSITIVE_INFINITY);
      if (netPaidCents > 0) return { order, netPaidCents };
    }
    return null;
  };

  try {
    const byLink = await candidates().eq("client_id", client.id).order("created_at", { ascending: false }).limit(10);
    if (byLink.error) throw new Error(byLink.error.message);
    const linked = pick(byLink.data);
    if (linked) return linked;

    // The fallbacks only consider an order that is unlinked or already this
    // client's: two accounts sharing an email or a Stripe customer must never
    // spend each other's Pilot.
    if (client.stripe_customer_id) {
      const byCustomer = await candidates()
        .eq("stripe_customer_id", client.stripe_customer_id)
        .or(unlinkedOrMine(client.id))
        .order("created_at", { ascending: false })
        .limit(10);
      if (byCustomer.error) throw new Error(byCustomer.error.message);
      const viaCustomer = pick(byCustomer.data);
      if (viaCustomer) return viaCustomer;
    }

    const email = client.primary_email?.trim().toLowerCase();
    if (!email) return null;
    const byEmail = await candidates()
      .ilike("email", likeExact(email))
      .or(unlinkedOrMine(client.id))
      .order("created_at", { ascending: false })
      .limit(10);
    if (byEmail.error) throw new Error(byEmail.error.message);
    return pick(byEmail.data);
  } catch (err) {
    // Before the migration, or the database is down: no credit is offered, and
    // the checkout goes ahead at the full setup (the owner can apply it by hand).
    console.error("[pilot credit] lookup failed", err instanceof Error ? err.message : String(err));
    return null;
  }
}

/**
 * True when this client has a Pilot order whose credit was already used
 * (credited_at set), matched the same way as findCreditablePilotOrder. The
 * portal Plans page says "already used" only then: no Pilot order on file, a
 * refunded one or a failed lookup is a different sentence. False on any error.
 */
export async function hasUsedPilotCredit(
  client: Pick<Client, "id" | "is_test" | "stripe_customer_id" | "primary_email">,
): Promise<boolean> {
  if (CREDIT_PRODUCT_IDS.length === 0) return false;
  const used = () =>
    db()
      .from("orders")
      .select("id")
      .eq("livemode", !client.is_test)
      .in("product_id", [...CREDIT_PRODUCT_IDS])
      .not("credited_at", "is", null)
      .limit(1);
  try {
    const byLink = await used().eq("client_id", client.id);
    if (byLink.error) throw new Error(byLink.error.message);
    if (byLink.data?.length) return true;
    if (client.stripe_customer_id) {
      const byCustomer = await used().eq("stripe_customer_id", client.stripe_customer_id).or(unlinkedOrMine(client.id));
      if (byCustomer.error) throw new Error(byCustomer.error.message);
      if (byCustomer.data?.length) return true;
    }
    const email = client.primary_email?.trim().toLowerCase();
    if (!email) return false;
    const byEmail = await used().ilike("email", likeExact(email)).or(unlinkedOrMine(client.id));
    if (byEmail.error) throw new Error(byEmail.error.message);
    return Boolean(byEmail.data?.length);
  } catch (err) {
    console.error("[pilot credit] used-credit lookup failed", err instanceof Error ? err.message : String(err));
    return false;
  }
}

/** Remembers the latest coupon offered for this order (credit_coupon_id). Best effort: never throws. */
export async function recordPilotCreditCoupon(orderId: string, couponId: string): Promise<void> {
  if (!UUID.test(orderId) || !couponId) return;
  try {
    const { error } = await db().from("orders").update({ credit_coupon_id: couponId }).eq("id", orderId).is("credited_at", null);
    if (error) console.error("[pilot credit] coupon not recorded", error.message);
  } catch (err) {
    console.error("[pilot credit] coupon not recorded", err instanceof Error ? err.message : String(err));
  }
}

/**
 * "marked_refunded": the mark was written (the coupon was redeemed, so the
 * credit is spent), but the Pilot payment no longer covers it: it was
 * refunded or disputed while the checkout was open. The owner has to look.
 */
export type MarkCreditResult = "marked" | "marked_refunded" | "already_credited" | "not_found";

type CreditCover = Pick<OrderRow, "status" | "amount_total" | "amount_tax" | "amount_refunded">;

/**
 * True while the Pilot payment still covers `amountCents` of credit: paid or
 * partially refunded, with at least that much left before tax. Read on the
 * row as it is now, ignoring its own credit mark.
 */
export function pilotPaymentCovers(order: CreditCover, amountCents: number): boolean {
  return pilotCreditCents({ ...order, credited_at: null }, Number.POSITIVE_INFINITY) >= Math.max(0, amountCents);
}

/**
 * The once-only mark. One conditional update:
 *   update orders set credit_amount, credited_at = now(), credited_session_id,
 *     credit_coupon_id = coalesce(couponId, credit_coupon_id), credit_note
 *   where id = orderId and livemode = livemode and credited_at is null
 * No row updated: a second select tells already_credited from not_found. The
 * updated row's status and amounts are read back, so a Pilot refunded or
 * disputed while the checkout was open comes back as marked_refunded.
 * A database error throws (the webhook answers 500 and Stripe retries; the
 * condition makes the retry safe).
 */
export async function markPilotCredited(input: {
  orderId: string;
  amountCents: number;
  sessionId: string;
  couponId: string | null;
  livemode: boolean;
  note?: string | null;
}): Promise<MarkCreditResult> {
  // Our own code writes the order id into the session metadata, so anything
  // else cannot be one of our orders. Answering here keeps a malformed id from
  // failing the webhook on every Stripe retry.
  if (!UUID.test(input.orderId)) return "not_found";

  const patch: Record<string, unknown> = {
    credit_amount: Math.max(0, Math.round(Number.isFinite(input.amountCents) ? input.amountCents : 0)),
    credited_at: new Date().toISOString(),
    credited_session_id: input.sessionId,
    credit_note: input.note ?? null,
  };
  // coalesce(couponId, credit_coupon_id): a null leaves the offered coupon in place.
  if (input.couponId) patch.credit_coupon_id = input.couponId;

  const { data, error } = await db()
    .from("orders")
    .update(patch)
    .eq("id", input.orderId)
    .eq("livemode", input.livemode)
    .is("credited_at", null)
    .select("id,status,amount_total,amount_tax,amount_refunded");
  // The code rides along, so the webhook can tell a missing column (A2) from an outage.
  if (error) throw new OrderWriteError(`Pilot credit not marked: ${error.message}`, error.code ?? null);
  if (Array.isArray(data) && data.length > 0) {
    return pilotPaymentCovers(data[0] as CreditCover, patch.credit_amount as number) ? "marked" : "marked_refunded";
  }

  const { data: found, error: findError } = await db()
    .from("orders")
    .select("id")
    .eq("id", input.orderId)
    .eq("livemode", input.livemode)
    .maybeSingle();
  if (findError) throw new OrderWriteError(`Pilot credit check failed: ${findError.message}`, findError.code ?? null);
  return found ? "already_credited" : "not_found";
}
