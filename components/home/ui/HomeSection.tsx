import { cn } from "@/lib/cn";
import { Container } from "@/components/home/ui/Container";

export type SectionTone = "bone" | "paper" | "band";
export type SectionSize = "L" | "M" | "ledger" | "top";

const TONE: Record<SectionTone, string> = {
  bone: "bg-bg text-ink",
  // Paper bands carry a rule top and bottom. No two paper sections touch, so rules never double.
  paper: "border-y bg-bg-2 text-ink",
  band: "on-band bg-band text-on-band",
};

/** Section padding, top and bottom: under 768 / 768 to 1023 / 1024 and up (PHASE3_DESIGN.md 1.1). */
const SIZE: Record<SectionSize, string> = {
  L: "py-20 md:py-[104px] lg:py-[136px]",
  M: "py-16 md:py-[88px] lg:py-[104px]",
  ledger: "py-8 md:py-10",
  // The first section of every page but the homepage (Phase 4): the top padding
  // clears the fixed 64px (72px from 1024) site header.
  top: "pt-[104px] pb-12 md:pt-[120px] md:pb-14 lg:pt-[136px] lg:pb-[72px]",
};

/**
 * One section of the homepage or, since Phase 4, of any page: background, band
 * rules and the padding scale. Each section is a <section id aria-labelledby>
 * with its own h2 (the ledger's is visually hidden); a page's first section
 * uses size "top" (PageHeader does). `aliasIds` keeps old links landing here:
 * a zero-height element with each old id sits at the top of the section
 * (legacyAnchors).
 */
export function HomeSection({
  id,
  labelledBy,
  tone = "bone",
  size = "L",
  aliasIds,
  contained = true,
  className,
  containerClassName,
  children,
}: {
  id: string;
  labelledBy: string;
  tone?: SectionTone;
  size?: SectionSize;
  aliasIds?: readonly string[];
  /** false renders children without the Container, for a full-bleed layout. */
  contained?: boolean;
  className?: string;
  containerClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        "relative",
        TONE[tone],
        tone === "paper" && (size === "ledger" ? "border-line-strong" : "border-line"),
        SIZE[size],
        className,
      )}
    >
      {aliasIds?.map((alias) => (
        <span key={alias} id={alias} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-0" />
      ))}
      {contained ? <Container className={containerClassName}>{children}</Container> : children}
    </section>
  );
}
