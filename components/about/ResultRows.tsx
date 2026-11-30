import { ArrowRight } from "lucide-react";
import { about } from "@/config/about";
import { fill, results } from "@/config/home";
import { CASE_STUDIES_PATH, getCaseStudy } from "@/config/case-studies";
import { cn } from "@/lib/cn";
import { homeType } from "@/components/home/ui/type";
import { TrackedLink } from "@/components/home/ui/TrackedLink";
import { Facts } from "@/components/home/a/ResultCards";
import { keepNumbersWithWords as keep } from "@/components/home/b/typeset";

/**
 * The /about results (PHASE4_PLAN.md, the /about page, and A12): KeyFoby,
 * Fixible and Stoneworks as ruled rows under a 2px ink rule, read from
 * config/home.ts `results` so they never drift from the homepage cards. Every
 * row prints the result's body, which carries the words that must go with the
 * claim (Stoneworks' "We built the site. The owner ran his own ads to it."
 * lives only there), and the three facts spec section 6 asks for.
 *
 * 1024 and up: the title in columns 1 to 4, the body, facts and link in 5 to
 * 12, the same rail as the FAQ below. Under 1024 they stack; under 640 the
 * facts are label and value rows.
 *
 * "Read the case study" shows only while that study is published, one link
 * per row. Its screen-reader tail names the business, so a list of the page's
 * links still says which study each one opens.
 */

const STUDY_LINK =
  "group -mx-2 mt-4 flex min-h-11 w-fit items-center gap-1.5 rounded-[12px] px-2 text-[16px] font-medium text-gold-deep transition-colors duration-150 hover:text-ink dark:text-gold dark:hover:text-ink";

function studyFor(slug: string | undefined) {
  if (!slug) return undefined;
  const study = getCaseStudy(slug);
  return study?.published ? study : undefined;
}

export function ResultRows({ className }: { className?: string }): React.JSX.Element {
  const labels = results.factLabels;
  return (
    <ul role="list" className={cn("border-t-2 border-ink", className)}>
      {about.results.order.map((key) => {
        const copy = results[key];
        const study = studyFor(copy.caseStudySlug);
        return (
          <li
            key={copy.id}
            className="grid grid-cols-1 border-b border-line py-8 lg:grid-cols-12 lg:items-baseline lg:gap-x-6 lg:py-10"
          >
            <h3 className={cn(homeType.h3Small, "text-ink lg:col-span-4")}>{keep(copy.title)}</h3>
            <div className="mt-4 lg:col-span-8 lg:col-start-5 lg:mt-0">
              <p className={cn(homeType.body, "max-w-[62ch]")}>{keep(copy.body)}</p>
              <Facts facts={copy.facts} labels={labels} layout="card" className="mt-6" />
              {study ? (
                <TrackedLink
                  href={`${CASE_STUDIES_PATH}/${study.slug}`}
                  track={{ event: "cta_click", location: "about_results", props: { study: study.slug } }}
                  className={STUDY_LINK}
                >
                  <span className="underline decoration-current/40 underline-offset-[3px] transition-[text-decoration-color] duration-150 group-hover:decoration-current">
                    {about.results.readLink}
                    <span className="sr-only"> {fill(about.results.readLinkContext, { name: study.client })}</span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    strokeWidth={2}
                    className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-0.5"
                  />
                </TrackedLink>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
