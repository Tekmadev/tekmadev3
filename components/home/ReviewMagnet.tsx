import Image from "next/image";
import { aliasesFor, anchors, reviewMagnet, toolById, type HomePrices } from "@/config/home";
import { cn } from "@/lib/cn";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { MonoLabel } from "@/components/home/ui/MonoLabel";
import { Money } from "@/components/home/ui/Money";
import { homeType } from "@/components/home/ui/type";
import { TrackedLink } from "@/components/home/ui/TrackedLink";
import { keepNumbersWithWords } from "@/components/home/b/typeset";
import { ArrowTail } from "@/components/home/b/ArrowTail";

/**
 * The Review Magnet (PHASE3_DESIGN.md 2.8, 5.5). The real product shown
 * exactly as it is (config/home.ts reviewMagnet.image says what the file is),
 * with nothing laid over it: the magnet is never drawn or rendered in SVG or
 * CSS. The facts are the included counts, plus the unit
 * price only while the magnet is on sale (prices.magnetPrice, live from the
 * products table, always with CAD). The free review link tool is linked only
 * while its page is live.
 *
 * 1024 and up: the photo in columns 1 to 5, the text in 7 to 12, centred on
 * it, the facts as cells under a rule. Under 1024: the photo, then the text,
 * the facts as rows like the proof ledger (the figure in a 72px column, wider
 * only when the price needs it).
 */

/** The Review Magnet figure: Geist 700, 28 / 32px, tabular (1.2). Matches Money size "md". */
const FIGURE = "font-display text-[28px] font-bold leading-none tracking-[-0.03em] tabular-nums text-ink lg:text-[32px]";
/** Balanced: a label that wraps in a narrow cell breaks evenly ("included with / Convert and Grow"). */
const LABEL = "text-[15px] leading-[1.35] text-ink-3 text-balance";
const CELL =
  "col-span-2 grid grid-cols-subgrid items-baseline border-b border-line py-4 lg:col-span-1 lg:flex lg:flex-col lg:items-start lg:gap-2.5 lg:border-b-0 lg:pb-0 lg:pt-5";

export function ReviewMagnet({ prices }: { prices: HomePrices }): React.JSX.Element {
  const rm = reviewMagnet;
  const freeTool = toolById(rm.freeLink.toolId);
  const cells = rm.facts.length + (prices.magnetPrice ? 1 : 0);
  return (
    <HomeSection
      id={anchors.reviewMagnet}
      labelledBy="review-magnet-title"
      tone="paper"
      size="M"
      aliasIds={aliasesFor(anchors.reviewMagnet)}
    >
      <div className="grid grid-cols-1 gap-y-10 md:gap-y-12 lg:grid-cols-12 lg:items-center lg:gap-x-6 lg:gap-y-0">
        <div className="relative aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-[24px] border border-line-strong bg-bg-3 lg:col-span-5 lg:max-w-none">
          <Image
            src={rm.image.src}
            alt={rm.image.alt}
            fill
            sizes="(min-width: 1024px) 466px, (min-width: 640px) 520px, calc(100vw - 40px)"
            className="object-cover"
          />
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <MonoLabel as="p">{rm.label}</MonoLabel>
          <h2 id="review-magnet-title" className={cn(homeType.h2, "mt-4 text-ink")}>
            {keepNumbersWithWords(rm.heading)}
          </h2>
          <p className="mt-6 max-w-[34em] text-[17px] leading-[1.55] text-ink-2 text-pretty">
            {rm.body} {rm.source}
          </p>

          <ul
            className={cn(
              "mt-8 grid grid-cols-[minmax(72px,max-content)_minmax(0,1fr)] gap-x-4 border-t border-line-strong lg:mt-10 lg:gap-x-6",
              cells >= 3 ? "lg:grid-cols-3" : "lg:grid-cols-2",
            )}
          >
            {rm.facts.map((f) => (
              <li key={f.label} className={CELL}>
                <span className={FIGURE}>{f.figure}</span>
                <span className={LABEL}>{f.label}</span>
              </li>
            ))}
            {prices.magnetPrice ? (
              <li className={CELL}>
                <Money value={prices.magnetPrice} size="md" />
                <span className={LABEL}>{rm.priceLabel}</span>
              </li>
            ) : null}
          </ul>

          {freeTool?.live ? (
            // A standalone link: 44px tall on one line (24px line + 10px above and below),
            // balanced if it wraps, the arrow glued to the last word, and 8px of air for
            // the focus ring without moving the text off the column edge.
            <TrackedLink
              href={freeTool.href}
              track={{ event: "cta_click", location: "review_magnet", props: { tool: freeTool.id } }}
              className="group -mx-2 mt-4 block w-fit max-w-[calc(100%_+_16px)] rounded-[12px] px-2 py-2.5 text-[16px] font-medium leading-6 text-gold-deep underline decoration-current/40 underline-offset-[3px] transition-colors duration-150 text-balance hover:text-ink hover:decoration-current dark:text-gold"
            >
              <ArrowTail text={rm.freeLink.label} />
            </TrackedLink>
          ) : null}
        </div>
      </div>
    </HomeSection>
  );
}
