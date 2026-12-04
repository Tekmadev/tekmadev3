import type { Metadata } from "next";
import { business } from "@/config/site";
import { CASE_STUDIES_PATH, caseStudiesHub, publishedCaseStudies } from "@/config/case-studies";
import { crumbsJsonLd, itemListJsonLd, socialMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/home/ui/PageHeader";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { CallBand } from "@/components/home/ui/CallBand";
import { StudyRow } from "@/components/case-studies/StudyRow";
import { MoreBuilds } from "@/components/case-studies/MoreBuilds";

const URL = `${business.url}${CASE_STUDIES_PATH}`;

export const metadata: Metadata = {
  title: caseStudiesHub.metaTitle,
  description: caseStudiesHub.metaDescription,
  alternates: { canonical: URL },
  ...socialMeta({ title: caseStudiesHub.metaTitle, description: caseStudiesHub.metaDescription, url: URL }),
};

/**
 * The case study index (PHASE4_PLAN.md 3.3): the h1 and lede, every published
 * study as a ruled row with its three facts (KeyFoby, Fixible, Stoneworks, in
 * config order), the other builds by name only, then the closing band. Only
 * published studies are listed, so nothing links to a page that does not exist.
 */
export default function CaseStudiesIndex() {
  const studies = publishedCaseStudies();
  return (
    <>
      <JsonLd
        data={crumbsJsonLd([
          { name: caseStudiesHub.breadcrumbHome, url: business.url },
          { name: caseStudiesHub.breadcrumbIndex, url: URL },
        ])}
      />
      {/* Items are named by client only. A claim title here would travel without the words that must go with it
          (spec section 6), and answer engines read ItemList nodes on their own. */}
      <JsonLd
        data={itemListJsonLd(
          caseStudiesHub.itemListName,
          studies.map((c) => ({ name: c.client, url: `${URL}/${c.slug}` })),
        )}
      />

      <PageHeader id="case-studies" title={caseStudiesHub.title} lede={caseStudiesHub.lede} />

      {/* It follows the header, so no top padding at any width (cn merges per breakpoint). */}
      <HomeSection id="studies" labelledBy="studies-title" size="L" className="pt-0 md:pt-0 lg:pt-0">
        <h2 id="studies-title" className="sr-only">
          {caseStudiesHub.listHeading}
        </h2>
        <ul role="list" className="border-t-2 border-ink">
          {studies.map((c, i) => (
            <StudyRow
              key={c.slug}
              study={c}
              variant="index"
              track={{ event: "cta_click", location: "case_studies", props: { study: c.slug } }}
              className={i > 0 ? "border-t border-line py-8" : "py-8"}
            />
          ))}
        </ul>
        <MoreBuilds label={caseStudiesHub.buildsLabel} location="case_studies_builds" className="mt-10 lg:mt-12" />
      </HomeSection>

      <CallBand heading={caseStudiesHub.call.heading} location="case_studies_call" />
    </>
  );
}
