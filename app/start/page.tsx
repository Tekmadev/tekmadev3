import type { Metadata } from "next";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { StartLadder } from "@/components/start/StartLadder";
import { getDisplayTiers } from "@/lib/pricing-data";
import { getDisplayProduct } from "@/lib/products-data";
import { checkoutMode } from "@/lib/test-mode";
import { getCoupons, type CouponRow } from "@/lib/coupon-data";
import { INSTALL_NAME, PLAN_TRIAL_DAYS } from "@/config/pricing";
import { formatMoney } from "@/lib/money";

/** Human-readable summary of what a startup deal link gives (free setup + the code). Amounts say CAD (3.5). */
function describeDeal(c: CouponRow | undefined): string {
  if (!c) return `Your ${INSTALL_NAME} fee is waived at checkout.`;
  const amount =
    c.discount_type === "percent"
      ? `${c.percent_off}% off`
      : `${formatMoney(c.amount_off || 0, c.currency || "CAD", { cents: false, code: true })} off`;
  const span =
    c.duration === "forever"
      ? ""
      : c.duration === "repeating"
        ? ` for ${c.duration_in_months} months`
        : " on your first month";
  return `${INSTALL_NAME} fee waived, plus ${amount} your monthly${span}.`;
}

/**
 * Private, unlisted plans + checkout page: the Pilot, Convert and Grow, with
 * Scale scoped on a call (Tekmadev 3.5, docs/3.5/PHASE2_DESIGN.md section 9).
 * noindex, not in the sitemap or any internal link, no price schema. Prices
 * are read live from the `plans` and `products` tables (editable in the admin
 * dashboard), so this renders dynamically.
 *
 * The Pilot card shows only once its `products` row exists. It is bought in
 * the same Stripe mode the checkout route will use, so an admin rehearsing in
 * test mode sees the button their test checkout will actually run.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your plan",
  description: "Plans and checkout for Tekmadev clients, shared after a call.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
  alternates: { canonical: undefined },
};

export default async function StartPage({
  searchParams,
}: {
  searchParams: Promise<{ deal?: string }>;
}) {
  const mode = await checkoutMode();
  const [tiers, pilot, params] = await Promise.all([
    getDisplayTiers(),
    getDisplayProduct("pilot", { mode }),
    searchParams,
  ]);
  const dealCode = (params.deal || "").trim().toUpperCase() || null;

  let dealInfo: string | null = null;
  if (dealCode) {
    const coupons = await getCoupons();
    const match = coupons.find((c) => c.code.toUpperCase() === dealCode && c.active);
    dealInfo = describeDeal(match);
  }

  // The header and the footer sit outside <main id="main">, the skip link's target (Nav renders the link).
  return (
    <>
      <Nav />
      <main id="main" className="relative bg-bg text-ink outline-none">
        <StartLadder tiers={tiers} pilot={pilot} deal={dealCode} dealInfo={dealInfo} trialDays={PLAN_TRIAL_DAYS} />
      </main>
      <Footer />
    </>
  );
}
