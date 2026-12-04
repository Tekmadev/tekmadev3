import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomePage } from "@/components/home/HomePage";
import { industrySlugs, variantBySlug } from "@/config/home";
import { business } from "@/config/site";

/**
 * The homepage with an industry preselected, for ads (message match):
 * /for/home-services, /for/auto-services, /for/clinics,
 * /for/professional-offices. The noun, the sample conversation and the photo
 * are rendered on the server, so the HTML already says "patients" on
 * /for/clinics. Same page as `/`, so the canonical points there, no JSON-LD
 * renders here, and the sitemap leaves these out.
 */
export const revalidate = 600;
// Only the four industries exist; any other slug is a 404.
export const dynamicParams = false;

type Params = { params: Promise<{ industry: string }> };

export function generateStaticParams(): { industry: string }[] {
  return industrySlugs.map((industry) => ({ industry }));
}

export async function generateMetadata(): Promise<Metadata> {
  // The default title and share card stay; only the canonical is set.
  return { alternates: { canonical: business.url } };
}

export default async function IndustryHome({ params }: Params) {
  const { industry } = await params;
  const variant = variantBySlug(industry);
  if (!variant) notFound();
  return <HomePage initialVariant={variant.id} canonical={false} />;
}
