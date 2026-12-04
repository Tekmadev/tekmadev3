/**
 * Where the loop circuit's parts sit (PHASE3_DESIGN.md 5.4). Loop.tsx draws the
 * static circuit on the server and LoopCircuit.tsx lays the one-time gold draw
 * over it, so both read their positions from here and can never drift apart.
 *
 * Every position is relative to the frame: the element that wraps the steps'
 * <ol> exactly (no padding), so its width is the four columns.
 *
 * The circuit is a closed track shaped like a running track (a stadium), and it
 * never encloses the steps, so it can never be read as a box or a card:
 *   - one straight is the forward path, a 2px ink rule with a pip on each
 *     step, in reading order;
 *   - the other straight and both rounded ends are the way back, a lighter
 *     1.5px ink-3 line with an arrowhead halfway along it, turning into pip 01.
 *
 * 1024 and up: the forward rule runs across the top of the four columns, a pip
 * above each step's number; the way back is a 40px lane above it, turning at
 * both ends.
 * Under 1024, the same track on its side: the forward rail runs down the left
 * edge through a pip at each title; the way back runs up a lane 14px to its
 * left.
 *
 * The static way back is one pill-shaped box with a uniform border (true arcs
 * at both ends), placed so the forward rule covers its inner straight. The gold
 * draw splits it into the two rounded ends (faded in) and the lane (scaled), each
 * drawn with the same border and radius, so the gold lands exactly on it.
 *
 * Tailwind reads these literals from this file, so keep them whole strings.
 */

/** 1024 and up: pip centres sit over each step's text edge (the column's 28px padding). */
export function pipLeft(index: number, steps: number): string {
  return `calc(${(index / steps) * 100}% + 23px)`;
}

/** 1024 and up. Lane centre at y -40, rule centre at y 1, ends turning on a 20.5px radius around x 28 and x width - 28. */
export const LOOP_LG = {
  /** The way back as one pill; its lower straight sits under the forward rule. */
  track: "absolute left-[6.75px] right-[6.75px] top-[-40.75px] h-[42.5px] rounded-full border-[1.5px]",
  /** The forward rule, from pip 01 to where the way back turns up. */
  rule: "absolute left-7 right-7 top-0 h-[2px]",
  /** 10px, centred on the 2px rule (y 1). Position with pipLeft(). */
  pip: "absolute top-[-4px] size-[10px] rounded-full border-2",
  /** An 8x14 box whose tip (1.5, 7) sits on the lane (y -40), halfway along. */
  arrow: "absolute left-[calc(50%-4px)] top-[-47px] h-[14px] w-[8px]",
  /* The gold draw's pieces of the way back, in drawing order. */
  endRight: "absolute right-[6.75px] top-[-40.75px] h-[42.5px] w-[21.25px] rounded-r-full border-[1.5px] border-l-0",
  lane: "absolute left-7 right-7 top-[-40.75px] h-0 border-t-[1.5px]",
  endLeft: "absolute left-[6.75px] top-[-40.75px] h-[42.5px] w-[21.25px] rounded-l-full border-[1.5px] border-r-0",
} as const;

/**
 * Under 1024. The steps' text starts 44px in: the track takes the first 18px.
 * Pip 01 sits on step 01's title: 12px number, 12px gap, then half of the 26px
 * title's 1.05 line (37.65px), so the track turns into it at y 38. Re-measure
 * if those change.
 */
export const LOOP_SM = {
  /** The forward rail (centre x 17), from pip 01 down to where the way back turns. */
  rail: "absolute bottom-2 left-4 top-[38px] w-[2px]",
  /** The way back as one tall pill (lane centre x 3), its right straight under the rail. */
  track: "absolute bottom-[0.25px] left-[2.25px] top-[30.25px] w-[15.5px] rounded-full border-[1.5px]",
  /** A 14x8 box whose tip (7, 1.5) sits on the lane (x 3), halfway up. */
  arrow: "absolute left-[-4px] top-1/2 h-[8px] w-[14px]",
} as const;

/** Arrow strokes. Up in a 14x8 box, tip (7, 1.5); left in an 8x14 box, tip (1.5, 7). */
export const ARROW_UP_PATH = "M1.5 7 7 1.5 12.5 7";
export const ARROW_LEFT_PATH = "M7 1.5 1.5 7 7 12.5";
