import { aliasesFor, anchors, goLive, liveTools, writing, writingItems } from "@/config/home";
import { cn } from "@/lib/cn";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { homeType } from "@/components/home/ui/type";
import { FoundersCard } from "@/components/home/b/FoundersCard";
import { keepNumbersWithWords } from "@/components/home/b/typeset";

/**
 * "What we put in writing" and the founders card (PHASE3_DESIGN.md 2.10,
 * 5.5). Three promises Tekmadev controls, from writingItems(goLive): item 02
 * follows the owner's go-live switches (D1, D2), so turning one on changes the
 * wording here with no code change.
 *
 * 1024 and up: the h2 and the list in columns 1 to 6, the card in 8 to 12,
 * top-aligned. Under 1024: the list, then the card.
 */
export function InWriting(): React.JSX.Element {
  const items = writingItems(goLive);
  // With no live tool the free tools section is gone and this paper band follows
  // the Review Magnet's: one shared rule between them, never a doubled one.
  const followsPaper = liveTools().length === 0;
  return (
    <HomeSection
      id={anchors.writing}
      labelledBy="writing-title"
      tone="paper"
      size="M"
      aliasIds={aliasesFor(anchors.writing)}
      className={followsPaper ? "border-t-0" : undefined}
    >
      <div className="grid grid-cols-1 gap-y-12 lg:grid-cols-12 lg:items-start lg:gap-x-6">
        <div className="lg:col-span-6">
          <h2 id="writing-title" className={cn(homeType.h2, "text-ink")}>
            {writing.heading}
          </h2>
          <ol className="mt-8 divide-y divide-line border-t border-line-strong lg:mt-12">
            {items.map((item) => (
              <li key={item.n} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 py-5">
                {/* The list is ordered already; the visible number is for the eye only. Mono
                    digits keep every number the same width, so the titles share one edge.
                    4px puts the 12px digits' top on the 17px title's cap height (measured). */}
                <span aria-hidden className={cn(homeType.seq, "pt-[4px]")}>
                  {item.n}
                </span>
                <div>
                  <h3 className="text-[17px] font-semibold leading-[1.35] tracking-[-0.005em] text-ink text-balance">{item.title}</h3>
                  <p className="mt-1.5 max-w-[60ch] text-[16px] leading-[1.6] text-ink-2 text-pretty">
                    {keepNumbersWithWords(item.body)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <FoundersCard />
        </div>
      </div>
    </HomeSection>
  );
}
