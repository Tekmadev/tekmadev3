import { Check, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { webline, weblineCompareCell, type WeblineCompareValue, type WeblineMoney } from "@/config/webline";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { SectionHead } from "@/components/home/ui/SectionHead";
import { homeType } from "@/components/home/ui/type";
import { keepFigures } from "@/components/webline/typeset";

/**
 * How Webline compares (PHASE4_PLAN 3.1, section 6): the four ways to get a
 * website, then Webline against WordPress and Wix. `#problem`, the old anchor
 * of the "three bad options" section this replaces, lands here, and
 * `#wordpress-or-wix` still opens the second table.
 *
 * The Webline column is the last one in both tables. Its price comes from the
 * products table ({priceCell}: with a care price, without one, or the words
 * with no price at all) and its go-live cell from the go-live switch.
 */
export function Compare({ money, goLiveSentence }: { money: WeblineMoney | null; goLiveSentence: string }): React.JSX.Element {
  const c = webline.compare;
  const p = webline.platforms;
  const resolve = (v: WeblineCompareValue) => weblineCompareCell(v, money, goLiveSentence);
  return (
    <HomeSection id="compare" labelledBy="compare-title" tone="paper" size="L" aliasIds={["problem"]}>
      <SectionHead id="compare-title" title={c.heading} intro={c.intro} />
      <CompareTable labelledBy="compare-title" firstHeader={c.firstHeader} columns={c.columns} rows={c.rows} resolve={resolve} />

      <div id="wordpress-or-wix" className="mt-14 lg:mt-[72px]">
        <h3 id="wordpress-or-wix-title" className={cn(homeType.h3, "text-ink")}>
          {p.headline}
        </h3>
        <p className={cn(homeType.intro, "mt-4 max-w-[34em]")}>{p.intro}</p>
        <CompareTable
          labelledBy="wordpress-or-wix-title"
          firstHeader={p.firstHeader}
          columns={p.columns}
          rows={p.rows}
          resolve={resolve}
          className="mt-8 lg:mt-10"
        />
      </div>
    </HomeSection>
  );
}

/** One value. A tick or a cross carries hidden text, so a screen reader says "Yes" or "No" instead of nothing. */
function Cell({ value, highlight, align = "center" }: { value: WeblineCompareValue; highlight: boolean; align?: "center" | "start" }) {
  const place = align === "center" ? "mx-auto" : "";
  if (value === true) {
    return (
      <>
        <Check aria-hidden strokeWidth={2} className={cn(place, "block h-4 w-4 text-ink")} />
        <span className="sr-only">{webline.compare.yes}</span>
      </>
    );
  }
  if (value === false) {
    return (
      <>
        <X aria-hidden strokeWidth={2} className={cn(place, "block h-4 w-4 text-ink-3")} />
        <span className="sr-only">{webline.compare.no}</span>
      </>
    );
  }
  // Wrapping is set by the block that holds the span: balanced in a table cell, pretty in a phone row.
  return <span className={cn("text-[15px] leading-[1.45]", highlight ? "font-semibold text-ink" : "text-ink-2")}>{keepFigures(value)}</span>;
}

/**
 * One comparison, the last column (Webline) tinted and set in ink.
 *
 * Under 640 a table would scroll sideways with Webline, the column being sold,
 * off the screen and no hint to scroll (most /webline visits are on a phone).
 * There each row is a block instead: the row label, then Webline's value
 * first, then the others, each with its column name. From 640 it is a real
 * table, in a container that scrolls sideways only if it ever has to.
 */
function CompareTable({
  labelledBy,
  firstHeader,
  columns,
  rows,
  resolve,
  // The box is 574px inside its borders at 640 wide, so neither table scrolls from 640 unless its text ever outgrows it.
  minWidth = "min-w-[560px]",
  className,
}: {
  /** The heading that names the table. */
  labelledBy: string;
  firstHeader: string;
  columns: readonly string[];
  rows: readonly { label: string; values: readonly WeblineCompareValue[] }[];
  resolve: (v: WeblineCompareValue) => WeblineCompareValue;
  minWidth?: string;
  className?: string;
}) {
  const last = columns.length - 1;
  // Webline first, then the others in their table order.
  const order = [last, ...columns.map((_, i) => i).filter((i) => i !== last)];
  return (
    <div className={className}>
      <ul role="list" aria-labelledby={labelledBy} className="divide-y divide-line rounded-[24px] border border-line-strong bg-surface sm:hidden">
        {rows.map((row) => (
          <li key={row.label} className="px-3 py-4">
            <p className="px-3 text-[15px] font-semibold leading-[1.35] text-ink">{row.label}</p>
            <dl className="mt-2 grid gap-0.5">
              {order.map((i) => (
                <div
                  key={columns[i]}
                  className={cn(
                    "grid grid-cols-[7rem_minmax(0,1fr)] items-start gap-3 rounded-[12px] px-3 py-2",
                    i === last && "bg-ink/[0.04]",
                  )}
                >
                  <dt className={cn("text-[14px] leading-[1.45]", i === last ? "font-semibold text-ink" : "text-ink-3")}>
                    {columns[i]}
                  </dt>
                  <dd className="flex min-h-[1.45em] items-center text-pretty">
                    <Cell value={resolve(row.values[i] ?? false)} highlight={i === last} align="start" />
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-x-auto rounded-[24px] border border-line-strong bg-surface sm:block">
        <table aria-labelledby={labelledBy} className={cn("w-full border-collapse text-left", minWidth)}>
          <thead>
            <tr className="border-b border-line-strong">
              <th scope="col" className="px-5 py-4 align-bottom text-[14px] font-medium leading-[1.35] text-ink-3">
                {firstHeader}
              </th>
              {columns.map((col, i) => (
                <th
                  key={col}
                  scope="col"
                  className={cn(
                    "px-4 py-4 text-center align-bottom text-[14px] font-semibold leading-[1.35] text-balance",
                    i === last ? "bg-ink/[0.04] text-ink" : "text-ink-2",
                  )}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-line last:border-b-0">
                <th scope="row" className="px-5 py-3.5 text-[15px] font-medium leading-[1.4] text-ink text-balance">
                  {row.label}
                </th>
                {row.values.map((v, i) => (
                  // text-wrap works on the cell (a block), not on the inline span inside it: a balanced cell never leaves one word alone.
                  <td key={columns[i]} className={cn("px-4 py-3.5 text-center align-middle text-balance", i === last && "bg-ink/[0.04]")}>
                    <Cell value={resolve(v)} highlight={i === last} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
