import { ImageResponse } from "next/og";
import { brand, business, shareCard } from "@/config/site";
import { OG_SIZE, OgFrame } from "@/lib/og-frame";

export const alt = `${business.name}. ${brand.slogan}`;
export const size = { width: OG_SIZE.width, height: OG_SIZE.height };
export const contentType = "image/png";

/**
 * The slogan, broken onto three lines for the card. It is one sentence, so it
 * reads as one: never three separate fragments. The check below fails the
 * build if brand.slogan changes and these lines do not, so the share card can
 * never drift from the slogan again (it carried the retired guarantee until
 * Tekmadev 3.5).
 */
const HEADLINE = ["More customers", "who are ready", "to book."];
if (HEADLINE.join(" ") !== brand.slogan) {
  throw new Error(`app/opengraph-image: HEADLINE no longer matches brand.slogan ("${brand.slogan}")`);
}

/**
 * The root share card in the Phase 4 frame (lib/og-frame.tsx): bone paper,
 * ink type, one rule. "to book." is the one gold line, as in the homepage h1.
 */
export default async function Image() {
  return new ImageResponse(
    <OgFrame label={shareCard.label} lines={HEADLINE} accentLast footerLeft={business.domain} footerRight={shareCard.footer} />,
    { ...size },
  );
}
