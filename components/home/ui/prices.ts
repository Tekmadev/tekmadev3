import { getCareLevels, getDisplayProduct } from "@/lib/products-data";
import { formatMoney } from "@/lib/money";
import { NO_PRICES, type HomePrices } from "@/config/home";

/**
 * The live prices the homepage prints, read from the products table (server
 * only; the only homepage file that imports lib/products-data). Every string is
 * formatMoney(cents, currency, { code: true }), so a price always says CAD.
 *
 * A price is printed only when it is real:
 * - weblinePrice: the webline row exists. getDisplayProduct falls back to the
 *   config default when the row is missing; that fallback is never printed.
 * - careMonthly: the row exists and has a monthly amount.
 * - plusMonthly / plusSetup: Webline Plus is on sale at the care step (the
 *   live care levels list it); the setup only when it is above 0.
 * - magnetPrice: the review_magnet row exists and is purchasable (active,
 *   with a live price).
 * A missing price is null, and the sentence that holds it drops that clause.
 *
 * A failed read must never replace a good page. The webline row always exists
 * in production, so its absence means the table was not read (lib/products-data
 * returns no row on a database error rather than throwing). While the site is
 * running, that throws: a background regeneration that throws keeps serving
 * the last good page and tries again on the next request. During the build,
 * and in development, the page renders without prices instead, so a build or a
 * local session never fails on the database.
 */
const SERVING = process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build";

export async function getHomePrices(): Promise<HomePrices> {
  try {
    const [webline, magnet, care] = await Promise.all([
      getDisplayProduct("webline"),
      getDisplayProduct("review_magnet"),
      getCareLevels("webline", "live"),
    ]);
    if (!webline?.inDb && SERVING) throw new Error("the products table was not read (no webline row)");
    const money = (cents: number, currency: string) => formatMoney(cents, currency, { code: true });

    const weblineCents = webline?.inDb ? webline.amount : null;
    const careCents = webline?.inDb && webline.monthly ? webline.monthly.amount : null;
    const plus = care.find((level) => level.id === "webline_plus") ?? null;
    const plusMonthlyCents = plus ? plus.monthlyAmount : null;
    const plusSetupCents = plus && plus.setupAmount > 0 ? plus.setupAmount : null;
    const magnetCents = magnet?.inDb && magnet.purchasable ? magnet.amount : null;

    const weblineCurrency = webline?.currency ?? "CAD";
    return {
      weblinePrice: weblineCents === null ? null : money(weblineCents, weblineCurrency),
      careMonthly: careCents === null ? null : money(careCents, weblineCurrency),
      plusMonthly: plusMonthlyCents === null || !plus ? null : money(plusMonthlyCents, plus.currency),
      plusSetup: plusSetupCents === null || !plus ? null : money(plusSetupCents, plus.currency),
      magnetPrice: magnetCents === null || !magnet ? null : money(magnetCents, magnet.currency),
      cents: {
        webline: weblineCents,
        care: careCents,
        plusMonthly: plusMonthlyCents,
        plusSetup: plusSetupCents,
        magnet: magnetCents,
      },
      currency: weblineCurrency.toUpperCase(),
    };
  } catch (err) {
    console.error("[home] prices not read", err instanceof Error ? err.message : err);
    // Serving: keep the last good page (see above). Building or developing: render
    // without prices, every price clause dropped.
    if (SERVING) throw err;
    return NO_PRICES;
  }
}
