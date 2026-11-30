import { ImageResponse } from "next/og";
import { business } from "@/config/site";
import { fillWebline, webline, WEBLINE_ID } from "@/config/webline";
import { getDisplayProduct } from "@/lib/products-data";
import { formatMoney } from "@/lib/money";
import { OG_SIZE, OgFrame } from "@/lib/og-frame";

export const alt = `Webline by ${business.name}: ${webline.meta.description}`;
export const size = { width: OG_SIZE.width, height: OG_SIZE.height };
export const contentType = "image/png";
/**
 * The card prints the live price and is also the product image Stripe shows at
 * checkout, so it regenerates on the page's clock (app/webline/page.tsx): a
 * price saved in the admin reaches it within 10 minutes, not at the next
 * deploy. If the read fails during a regeneration the price line drops; it
 * never shows a wrong price. twitter-image.tsx repeats this line, because
 * segment config is read from each file and a re-export is not picked up.
 */
export const revalidate = 600;

/**
 * The page's h1, set on three lines. It is one sentence, so the card reads it
 * as one. The check below fails the build if the h1 changes and these lines
 * do not, so the card can never drift from the page.
 */
const LINES = webline.hero.ogLines;
if (LINES.join(" ") !== webline.hero.title) {
  throw new Error(`app/webline/opengraph-image: hero.ogLines no longer match hero.title ("${webline.hero.title}")`);
}

/**
 * The /webline share card (also the Twitter card, and the product image Stripe
 * shows at checkout), in the Phase 4 frame (lib/og-frame.tsx): bone paper, ink
 * type, one rule. The price line prints only when the products row exists, so
 * the card never shows the config fallback; every price says CAD, and the
 * build fee is one payment.
 */
export default async function Image() {
  const product = await getDisplayProduct(WEBLINE_ID);
  const og = webline.og;
  let note: string | undefined;
  if (product?.inDb) {
    const money = {
      price: formatMoney(product.amount, product.currency, { code: true }),
      currency: product.currency,
      monthly: product.monthly ? formatMoney(product.monthly.amount, product.currency, { code: true }) : null,
      trialDays: product.monthly?.trialDays ?? 30,
    };
    note = fillWebline(money.monthly ? og.note : og.noteNoCare, money);
  }

  return new ImageResponse(
    <OgFrame label={og.label} lines={LINES} note={note} footerLeft={`${business.domain}/webline`} footerRight={og.footerRight} />,
    { ...size },
  );
}
