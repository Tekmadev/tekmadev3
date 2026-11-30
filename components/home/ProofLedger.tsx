import { anchors, proof } from "@/config/home";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { Ledger, ledgerSectionClass } from "@/components/home/ui/Ledger";

/**
 * The proof ledger (PHASE3_DESIGN.md 2.4, 5.4): four sourced numbers, set as
 * a ruled table someone has checked. Each figure keeps its source line at
 * reading size, because the source is what makes the number true. The table
 * itself is the shared Ledger (components/home/ui/Ledger.tsx), which the
 * Phase 4 pages reuse with two or three of these items.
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
      className={ledgerSectionClass(proof.items.length)}
    >
      <h2 id="proof-title" className="sr-only">
        {proof.srHeading}
      </h2>
      <Ledger items={proof.items} />
    </HomeSection>
  );
}
