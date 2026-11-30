/**
 * The homepage type ramp as class strings (docs/3.5/PHASE3_DESIGN.md 1.2), so
 * every section sets the same role the same way. Sizes are mobile first; the
 * second value applies from 1024px. Steps between roles stay at 1.25x or more.
 */
export const homeType = {
  /** Section h2: 34 to 52px. */
  h2: "font-display text-[clamp(34px,4.2vw,52px)] font-extrabold leading-[0.98] tracking-[-0.035em] text-balance",
  /** Booking band h2 only: 40 to 72px. */
  bandH2: "font-display text-[clamp(40px,5.2vw,72px)] font-extrabold leading-[0.94] tracking-[-0.04em] text-balance",
  /** The h1 of every page but the homepage (Phase 4): 40 to 72px. */
  pageH1: "font-display text-[clamp(40px,5.6vw,72px)] font-extrabold leading-[0.95] tracking-[-0.04em] text-balance",
  /** h3 on offer cards and loop steps: 26 / 30px. */
  h3: "text-[26px] font-bold leading-[1.05] tracking-[-0.03em] text-balance lg:text-[30px]",
  /** h3 on the smaller result cards: 24 / 26px. */
  h3Small: "text-[24px] font-bold leading-[1.08] tracking-[-0.03em] text-balance lg:text-[26px]",
  /** The hero lede: 18 / 20px. */
  lede: "text-[18px] leading-[1.5] text-ink-2 text-pretty lg:text-[20px]",
  /** Section intro: 16 / 17px. */
  intro: "text-[16px] leading-[1.55] text-ink-2 text-pretty lg:text-[17px]",
  /** Body: 16px. */
  body: "text-[16px] leading-[1.6] text-ink-2 text-pretty",
  /** Fine print at reading size: notes, the demo line, the Plus line. ink-3 is 6:1 or better on every ground. */
  fine: "text-[15px] leading-[1.45] text-ink-3 text-pretty",
  factLabel: "text-[14px] leading-[1.35] text-ink-3",
  factValue: "text-[15px] font-semibold leading-[1.35] text-ink",
  /** A ledger or price figure: weight and size per use, always tabular. */
  figure: "font-display font-extrabold leading-none tracking-[-0.04em] tabular-nums",
  /** The mono labels the reference keeps (1.7). Stored in sentence case, uppercased here. */
  mono: "font-mono text-[0.72rem] font-medium uppercase leading-[1.2] tracking-[0.16em]",
  /** Sequence numbers, 01 to 04. */
  seq: "font-mono text-[12px] font-medium leading-none tracking-[0.14em] text-gold-deep tabular-nums",
} as const;
