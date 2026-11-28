import { NextResponse, type NextRequest } from "next/server";
import { business } from "@/config/site";
import { NOT_CONFIGURED, parsePublicCheckoutBody, prepareCheckout } from "@/lib/checkout";
import { stripeFor } from "@/lib/stripe-mode";
import { createCheckoutSession } from "@/lib/stripe-tax";
import { checkoutMode } from "@/lib/test-mode";
import { hourKey, notifyAdmins } from "@/lib/admin-notify";

// Stripe's SDK needs the Node.js runtime (not Edge).
export const runtime = "nodejs";

/**
 * Creates a Stripe Checkout Session and returns its URL. Body:
 * `{ tier?, product?, attribution?, deal?, quantity? }`, a plan or a product,
 * never both. Only products marked for the public site are accepted here (a
 * care level such as Webline Plus is refused); `quantity` is used only by a
 * shipped product, which clamps it to its range. The session rules live in
 * lib/checkout.ts, shared with the portal. Degrades gracefully (friendly 503)
 * when Stripe or the price is not configured yet.
 */
export async function POST(req: NextRequest) {
  // Live, unless a signed-in admin has switched test mode on in this browser.
  const mode = await checkoutMode();
  const stripe = stripeFor(mode);
  if (!stripe) {
    return NextResponse.json({ error: NOT_CONFIGURED }, { status: 503 });
  }

  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400 });
  }

  const body = parsePublicCheckoutBody(raw);
  if (!body.ok) {
    return NextResponse.json({ error: body.error }, { status: body.status });
  }

  const origin = req.headers.get("origin") || business.url;
  const offer = body.product || body.tier;

  const prepared = await prepareCheckout(stripe, {
    tier: body.tier,
    product: body.product,
    attribution: body.attribution,
    deal: body.deal,
    quantity: body.quantity,
    origin,
    mode,
  });
  if (!prepared.ok) {
    return NextResponse.json({ error: prepared.error }, { status: prepared.status });
  }

  try {
    const session = await createCheckoutSession(stripe, prepared.params, mode);
    if (!session.url) {
      return NextResponse.json({ error: NOT_CONFIGURED }, { status: 502 });
    }
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error(
      "[checkout] Stripe session creation failed",
      err instanceof Error ? err.message : String(err),
    );
    // Someone tried to pay and could not. One row an hour per product: this
    // route is public, so a broken price must not become a flood.
    await notifyAdmins({
      event: "checkout.error",
      title: `Checkout failed to start for ${String(offer || "a product")}`,
      body: `${err instanceof Error ? err.message : String(err)}. A buyer saw an error instead of the payment page.`,
      url: "/admin/pricing",
      needsAction: true,
      isTest: mode === "test",
      dedupeKey: hourKey(`checkout_err:${String(offer || "unknown")}`),
      collapse: true,
    });
    return NextResponse.json(
      { error: "Couldn't start checkout. Please try again or book a call." },
      { status: 500 },
    );
  }
}
