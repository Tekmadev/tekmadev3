import { anchors, results } from "@/config/home";
import { portfolioBuilds } from "@/config/site";
import { CASE_STUDIES_PATH, getCaseStudy } from "@/config/case-studies";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { SectionHead } from "@/components/home/ui/SectionHead";
import { MonoLabel } from "@/components/home/ui/MonoLabel";
import { ExternalLink } from "@/components/home/ui/ExternalLink";
import { Placeholder } from "@/components/home/Placeholder";
import { FeatureResultCard, ResultCard } from "@/components/home/a/ResultCards";

/**
 * Results, with the fine print left in (PHASE3_DESIGN.md 2.6, 5.4). KeyFoby
 * full width; Fixible and Stoneworks side by side from 1024, equal height;
 * then the other builds by name. Each result says what we built, what the
 * owner did himself, and how we know him (spec section 6).
 *
 * - KeyFoby's video testimonial appears only once config/home.ts
 *   results.keyfoby.video is set; until then the card is complete without it.
 * - A title links to its case study only while that study is published
 *   (all three have a study since Phase 4; config/case-studies.ts `published`).
 * - Bracket text (the Stoneworks quote, best builds 3 to 5) goes through
 *   <Placeholder>, so it shows in dev and previews and never in production.
 * - A build links out only when it has a live URL; the others are plain names,
 *   so nothing looks clickable that is not.
 */

function caseStudyHref(slug: string | undefined): string | undefined {
  if (!slug) return undefined;
  return getCaseStudy(slug)?.published ? `${CASE_STUDIES_PATH}/${slug}` : undefined;
}

export function Results(): React.JSX.Element {
  const labels = results.factLabels;
  const { keyfoby, fixible, stoneworks, moreBuilds } = results;
  return (
    <HomeSection id={anchors.results} labelledBy="results-title" tone="paper" size="L">
      <SectionHead id="results-title" title={results.heading} intro={results.intro} />

      <div className="grid grid-cols-1 gap-6">
        <FeatureResultCard
          copy={keyfoby}
          video={keyfoby.video}
          labels={labels}
          titleHref={caseStudyHref(keyfoby.caseStudySlug)}
        />
        {/* Three shared rows (title, body, facts) for the pair: see ResultCard. */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr_auto] lg:gap-y-0">
          <ResultCard copy={fixible} labels={labels} titleHref={caseStudyHref(fixible.caseStudySlug)} />
          <ResultCard
            copy={stoneworks}
            labels={labels}
            titleHref={caseStudyHref(stoneworks.caseStudySlug)}
            after={stoneworks.quotePlaceholder ? <Placeholder text={stoneworks.quotePlaceholder} /> : undefined}
          />
        </div>
      </div>

      <div className="mt-10 flex flex-col gap-y-3 border-t border-line pt-6 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-8 lg:mt-12">
        <MonoLabel as="p">{moreBuilds.label}</MonoLabel>
        <div className="flex flex-wrap items-baseline gap-x-7 gap-y-2 text-[16px] leading-[1.6]">
          <ul role="list" className="flex flex-wrap items-baseline gap-x-7 gap-y-2">
            {portfolioBuilds.map((build) => (
              <li key={build.id}>
                {build.url ? (
                  <ExternalLink
                    href={build.url}
                    track={{ event: "cta_click", location: "results_builds", props: { build: build.id } }}
                    // A name in a row, not a link inside a sentence: it gets the full 44px target.
                    className="min-h-11"
                  >
                    {build.name}
                  </ExternalLink>
                ) : (
                  <span className="text-ink-2">{build.name}</span>
                )}
              </li>
            ))}
          </ul>
          {/* Keyed by position, never by the bracket text, so no copy of it can reach the page data. */}
          {moreBuilds.placeholders.map((text, i) => (
            <Placeholder key={`build-${i}`} text={text} />
          ))}
        </div>
      </div>
    </HomeSection>
  );
}
