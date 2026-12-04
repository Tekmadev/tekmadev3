import { fill, results } from "@/config/home";
import { canadian, heroStat } from "@/config/site";
import { growPage } from "@/config/grow";
import { cn } from "@/lib/cn";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { SectionHead } from "@/components/home/ui/SectionHead";
import { homeType } from "@/components/home/ui/type";
import { Placeholder } from "@/components/home/Placeholder";
import { FeatureResultCard, ResultCard } from "@/components/home/a/ResultCards";

/** "20+ websites and systems built since 2019, from Hamilton and Ottawa, Ontario." (spec section 6, Company). */
function companyLine(): string {
  const built = heroStat("built");
  const label = built.label.charAt(0).toLowerCase() + built.label.slice(1);
  return fill(growPage.company, { built: built.value, label, places: canadian.teamPlaces });
}

/**
 * The three results on /grow and /grow/welcome, set exactly as the homepage
 * sets them (components/home/Results.tsx): KeyFoby full width, then Fixible
 * and Stoneworks on one shared subgrid, each with its three facts. The copy is
 * config/home.ts `results`, so the claims and the words that must go with them
 * are written once.
 *
 * Two differences from the homepage, both on purpose: no title links to a case
 * study (a paid-traffic page has no exits but the form and the call), and the
 * company line closes the section instead of the "More builds" row. The
 * Stoneworks quote is a placeholder until the owner sends it: it shows in
 * development and previews only (<Placeholder>).
 */
export function GrowResults({ tone }: { tone: "bone" | "paper" }): React.JSX.Element {
  const labels = results.factLabels;
  const { keyfoby, fixible, stoneworks } = results;

  return (
    <HomeSection id="results" labelledBy="results-title" tone={tone} size="L">
      <SectionHead id="results-title" title={results.heading} intro={results.intro} />

      <div className="grid grid-cols-1 gap-6">
        <FeatureResultCard copy={keyfoby} video={keyfoby.video} labels={labels} />
        {/* Three shared rows (title, body, facts) for the pair: see ResultCard. */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:grid-rows-[auto_1fr_auto] lg:gap-y-0">
          <ResultCard copy={fixible} labels={labels} />
          <ResultCard
            copy={stoneworks}
            labels={labels}
            after={stoneworks.quotePlaceholder ? <Placeholder text={stoneworks.quotePlaceholder} /> : undefined}
          />
        </div>
      </div>

      <p className={cn(homeType.fine, "mt-10 border-t border-line pt-6 lg:mt-12")}>{companyLine()}</p>
    </HomeSection>
  );
}
