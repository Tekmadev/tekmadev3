import { cn } from "@/lib/cn";
import { homeType } from "@/components/home/ui/type";

/** One ledger cell: the figure, what it counts, and where it comes from. */
export type LedgerEntry = { figure: string; label: string; note: string };

/**
 * The padding override a ledger band needs, for HomeSection's `className`
 * with `size="ledger"`: the cells carry the band's vertical padding, so the
 * column rules run edge to edge. `cn` merges per breakpoint, so every
 * breakpoint the ledger size sets is overridden here (PHASE4_PLAN A6).
 * - Four items: under 640 the rows carry 20px each, so 12px here makes the
 *   32px the design asks for; from 640 the cells carry it.
 * - Two or three: rows under 1024 (12px here plus the rows' 20px); from 1024
 *   the cells carry it.
 */
export function ledgerSectionClass(count: number): string {
  return count === 4 ? "py-3 sm:py-0 md:py-0" : "py-3 md:py-3 lg:py-0";
}

const FIGURE = cn(homeType.figure, "text-[44px] text-ink sm:text-[56px]");
const LABEL = "text-[17px] font-semibold leading-[1.35] text-ink text-pretty";
const NOTE = cn(homeType.fine, "mt-1.5 max-w-[34ch]");

/** One row of two or three cells from 1024 (full class strings, so Tailwind sees them). */
const FEW_COLUMNS: Record<number, string> = { 1: "lg:grid-cols-1", 2: "lg:grid-cols-2", 3: "lg:grid-cols-3" };

/**
 * The proof ledger's table (PHASE3_DESIGN.md 2.4), shared by the homepage and
 * the Phase 4 pages: figures set as a ruled table someone has checked, each
 * with its source line at reading size, because the source is what makes the
 * number true. Still on purpose: no links, no icons, no count-up, no motion.
 *
 * - Four items (the homepage): rows under 640, the figure in a 96px column on
 *   its label's baseline; a 2x2 table from 640; one row of four from 1024.
 * - Two or three items: rows under 1024, the figures in one column as wide as
 *   the widest figure (at least 80px, then a 16px gap), so "2019" never runs
 *   into its label; one row of two or three columns from 1024.
 * Rules between cells as on the homepage. Render it inside a paper ledger
 * band with `ledgerSectionClass(items.length)` and a visually hidden h2.
 */
export function Ledger({ items, className }: { items: readonly LedgerEntry[]; className?: string }): React.JSX.Element {
  if (items.length === 4) {
    return (
      <ul role="list" className={cn("grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4", className)}>
        {items.map((item) => (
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
            <p className={FIGURE}>{item.figure}</p>
            <div className="sm:mt-3">
              <p className={LABEL}>{item.label}</p>
              <p className={NOTE}>{item.note}</p>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul
      role="list"
      className={cn(
        // Rows: one figure column shared by every row (each row is a subgrid), then the words.
        "grid grid-cols-[minmax(80px,auto)_minmax(0,1fr)] gap-x-4 lg:gap-x-0",
        FEW_COLUMNS[items.length] ?? "lg:grid-cols-3",
        className,
      )}
    >
      {items.map((item) => (
        <li
          key={item.figure + item.label}
          className={cn(
            // Under 1024: a ledger row, the figure on its label's baseline.
            "col-span-2 grid grid-cols-subgrid items-baseline border-line py-5 not-first:border-t",
            // 1024 and up: one row of cells, a rule before every cell but the first.
            "lg:col-span-1 lg:block lg:py-10 lg:not-first:border-t-0 lg:not-first:border-l lg:not-first:pl-6 lg:not-last:pr-6",
          )}
        >
          <p className={FIGURE}>{item.figure}</p>
          <div className="lg:mt-3">
            <p className={LABEL}>{item.label}</p>
            <p className={NOTE}>{item.note}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
