import { ArrowUpRight } from "lucide-react";
import type { HomeTool } from "@/config/tools";
import { cn } from "@/lib/cn";
import { MonoLabel } from "@/components/home/ui/MonoLabel";
import { TrackedLink } from "@/components/home/ui/TrackedLink";

/**
 * The free tools as ruled rows under a 2px ink rule (PHASE3_DESIGN.md 2.9),
 * shared by the homepage "Free tools" section and the /tools page. Pass only
 * live tools (config/tools.ts liveTools()), so nothing links to a page that
 * does not exist; an empty list renders nothing.
 *
 * Each tool is a row ruled like a ledger entry: the whole row is the link (the
 * name is the link text; its hit area is stretched over the row), the arrow
 * moves 3px and the name underlines on hover, and the focus ring goes around
 * the whole row.
 * - One tool, 1024 and up: label in columns 1 to 2, name 3 to 6, blurb 7 to 11,
 *   arrow 12.
 * - Two or three tools: equal columns with a rule between, the arrow at the
 *   foot. Two from 768px; three from 1024px, where a column still holds a
 *   name on two lines.
 * - Narrower: rows of label, name with its arrow, blurb.
 *
 * Every row reports `cta_click` at `location`, with the tool's id.
 */

type Layout = "row" | "cols2" | "cols3";

const ITEM: Record<Layout, string> = {
  row: "lg:grid-cols-12 lg:gap-x-6 lg:py-7",
  cols2: "md:flex md:flex-col md:border-b-0 md:px-7 md:py-7 md:first:pl-0 md:last:pr-0 md:[&+&]:border-l md:[&+&]:border-line",
  cols3: "lg:flex lg:flex-col lg:border-b-0 lg:px-7 lg:py-7 lg:first:pl-0 lg:last:pr-0 lg:[&+&]:border-l lg:[&+&]:border-line",
};

const PLACE: Record<Layout, { label: string; name: string; blurb: string; arrow: string }> = {
  row: {
    label: "lg:col-span-2 lg:col-start-1 lg:row-start-1",
    name: "lg:col-span-4 lg:col-start-3 lg:row-start-1 lg:mt-0",
    blurb: "lg:col-span-5 lg:col-start-7 lg:row-start-1 lg:mt-0 lg:max-w-none",
    arrow: "lg:col-span-1 lg:col-start-12 lg:row-start-1 lg:justify-self-end",
  },
  // In a column the DOM order (heading first) is restored to label, name, blurb by `order`.
  // The arrow sits at the foot (mt-auto) with at least 24px above it, from the blurb's
  // margin: padding on the 20px icon itself would squash it to nothing (border-box).
  cols2: { label: "md:order-first", name: "md:mt-3", blurb: "md:mt-3 md:mb-6", arrow: "md:mt-auto" },
  cols3: { label: "lg:order-first", name: "lg:mt-3", blurb: "lg:mt-3 lg:mb-6", arrow: "lg:mt-auto" },
};

function ToolItem({ tool, layout, location }: { tool: HomeTool; layout: Layout; location: string }) {
  const p = PLACE[layout];
  return (
    <li
      className={cn(
        "group/tool relative grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 border-b border-line py-6",
        ITEM[layout],
      )}
    >
      {/* The heading comes first for screen readers; the grid draws the label above it. */}
      <h3 className={cn("col-start-1 row-start-2 mt-3 text-[24px] font-bold leading-[1.1] tracking-[-0.03em] text-ink text-balance", p.name)}>
        <TrackedLink
          href={tool.href}
          track={{ event: "cta_click", location, props: { tool: tool.id } }}
          // The hit area (and the focus ring drawn on it) is the whole row: 4px inside the
          // rules above and below, so the ring never merges with the 2px ink rule, and 12px
          // past the text edges, so the ring never touches the words.
          className="decoration-from-font underline-offset-[5px] outline-none group-hover/tool:underline after:absolute after:-inset-x-3 after:inset-y-1 after:rounded-[12px] after:content-[''] focus-visible:after:outline-2 focus-visible:after:outline-offset-0 focus-visible:after:outline-focus focus-visible:after:outline-solid"
        >
          {tool.name}
        </TrackedLink>
      </h3>
      <MonoLabel as="p" tone={tool.labelTone} className={cn("col-span-2 row-start-1", p.label)}>
        {tool.label}
      </MonoLabel>
      <p className={cn("col-span-2 row-start-3 mt-2 max-w-[44ch] text-[16px] leading-[1.55] text-ink-2 text-pretty", p.blurb)}>
        {tool.blurb}
      </p>
      <ArrowUpRight
        aria-hidden
        strokeWidth={2}
        className={cn(
          "col-start-2 row-start-2 h-5 w-5 shrink-0 text-ink transition-transform duration-150 ease-out motion-safe:group-hover/tool:-translate-y-[3px] motion-safe:group-hover/tool:translate-x-[3px]",
          p.arrow,
        )}
      />
    </li>
  );
}

export function ToolList({
  tools,
  location,
  className,
}: {
  tools: readonly HomeTool[];
  /** Tracking location of every row, e.g. "tools" on the homepage, "tools_page" on /tools. */
  location: string;
  className?: string;
}): React.JSX.Element | null {
  if (tools.length === 0) return null;
  const layout: Layout = tools.length === 1 ? "row" : tools.length === 2 ? "cols2" : "cols3";
  return (
    // role="list": Tailwind's list-style none makes Safari and VoiceOver drop the list semantics.
    <ul
      role="list"
      className={cn(
        "border-t-2 border-ink",
        layout === "cols2" && "md:grid md:grid-cols-2",
        layout === "cols3" && "lg:grid lg:grid-cols-3",
        className,
      )}
    >
      {tools.map((t) => (
        <ToolItem key={t.id} tool={t} layout={layout} location={location} />
      ))}
    </ul>
  );
}
