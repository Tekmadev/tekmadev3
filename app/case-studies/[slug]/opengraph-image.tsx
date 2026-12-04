import { ImageResponse } from "next/og";
import { business } from "@/config/site";
import { fill } from "@/config/home";
import { CASE_STUDIES_PATH, caseStudiesHub, getCaseStudy, publishedCaseStudies } from "@/config/case-studies";
import { OG_SIZE, OgFrame } from "@/lib/og-frame";

/**
 * One constant alt for every study (PHASE4_PLAN.md A5): `alt` is a static
 * export, and the card itself names the business. A per-study alt would need
 * generateImageMetadata, which moves the image URL the Article JSON-LD points at.
 */
export const alt = fill(caseStudiesHub.shareAlt, { name: business.name });
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return publishedCaseStudies().map((c) => ({ slug: c.slug }));
}

/**
 * The share card in the shared frame (lib/og-frame.tsx): the study's sentence
 * on three lines, and under it the words that must appear with the claim
 * (spec section 6), so the card never shows a number without what we built,
 * what the owner did and how we know the business.
 */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  // Image routes do not inherit the page's dynamicParams, so an unknown slug answers 404 here.
  if (!study || !study.published) return new Response("Not Found", { status: 404 });

  return new ImageResponse(
    (
      <OgFrame
        label={caseStudiesHub.shareLabel}
        lines={study.og.lines}
        note={study.og.footer}
        footerLeft={`${business.domain}${CASE_STUDIES_PATH}/${study.slug}`}
        footerRight={caseStudiesHub.shareFooterRight}
      />
    ),
    { ...OG_SIZE },
  );
}
