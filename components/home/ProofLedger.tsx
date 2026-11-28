import { anchors, proof } from "@/config/home";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { homeType } from "@/components/home/ui/type";
import { cn } from "@/lib/cn";

/**
 * The proof ledger (PHASE3_DESIGN.md 2.4, 5.4): four sourced numbers, set as
 * a ruled table someone has checked. Each figure keeps its source line at
 * reading size, because the source is what makes the number true.
 *
 * Layout. Under 640: rows, the figure in a 96px column sharing a baseline
 * with its label, so "50+ leads a week" reads as one line of the ledger.
 * 640 to 1023: a 2x2 table. 1024 and up: four columns, every figure on one
 * baseline. From 640 the column rules run the full height of the band, edge
 * to edge, so the cells carry the band's vertical padding (40px from 768,
 * 32px under) instead of the section.
 *
 * Still on purpose: no links, no icons, no count-up, no motion.
 */
export function ProofLedger(): React.JSX.Element {
  return (
    <HomeSection
      id={anchors.proof}
      labelledBy="proof-title"
      tone="paper"
      size="ledger"
      // Under 640 the rows carry 20px each, so 12px here makes the 32px the
      // design asks for. From 640 the cells carry it (see above).
      className="py-3 sm:py-0 md:py-0"
    >
      <h2 id="proof-title" className="sr-only">
        {proof.srHeading}
      </h2>
      <ul role="list" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {proof.items.map((item) => (
          <li
            key={item.figure + item.label}
            className={cn(
              // Phones: a ledger row.
              "grid grid-cols-[96px_minmax(0,1fr)] items-baseline border-line py-5 not-first:border-t",
              // 2x2: rules between the columns and between the rows.
              "sm:block sm:py-8 sm:odd:pr-6 sm:even:border-l sm:even:pl-6 sm:nth-[-n+2]:border-t-0 md:py-10",
              // One row of four: a rule before every column but the first.
              "lg:not-first:border-t-0 lg:not-first:border-l lg:not-first:pl-6 lg:not-last:pr-6",
            )}
          >
            <p className={cn(homeType.figure, "text-[44px] text-ink sm:text-[56px]")}>{item.figure}</p>
            <div className="sm:mt-3">
              <p className="text-[17px] font-semibold leading-[1.35] text-ink text-pretty">{item.label}</p>
              <p className={cn(homeType.fine, "mt-1.5 max-w-[34ch]")}>{item.note}</p>
            </div>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}
