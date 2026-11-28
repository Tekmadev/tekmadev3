"use client";

import { useEffect, useRef } from "react";
import { useAnimate, useInView, useReducedMotion, type AnimationSequence } from "motion/react";
import { cn } from "@/lib/cn";
import { ARROW_LEFT_PATH, LOOP_LG, pipLeft } from "@/components/home/a/loop-geometry";

/**
 * Motion M3 (PHASE3_DESIGN.md section 8): the loop draws itself once, in gold,
 * over the static circuit Loop.tsx renders on the server. The gold runs along
 * the forward rule and lights pips 02, 03 and 04 as it reaches each one, turns
 * up at the right end, runs back along the lane past the arrowhead, turns down
 * at the left end into pip 01, holds, then fades. Pip 01 is gold before and
 * after, so the resting state is the same with or without JS.
 *
 * Only from 1024px, once, when 40% of the frame is in view, and only when the
 * pre-paint script armed motion (html[data-motion]: JS ran, reduced motion is
 * off). Transform and opacity only: the straights scale from where the gold
 * enters them, the rounded ends and the arrows fade in. Otherwise nothing
 * here ever shows.
 *
 * The overlays start at scale 0 or opacity 0 from inline styles, not from
 * Tailwind's scale utilities: those set the `scale` property, which would
 * compound with the `transform` Motion writes.
 */

/** The loop draw (design section 8), for the lane of the way back. */
const DRAW = [0.65, 0, 0.35, 1] as const;
const EXIT = [0.4, 0, 1, 1] as const;
/** Quadratic in and out: their end slopes match the steady middle, so the top sweep never changes speed abruptly. */
const QUAD_IN = [0.11, 0, 0.5, 0] as const;
const QUAD_OUT = [0.5, 1, 0.89, 1] as const;

/** The forward sweep, 900ms in thirds: it speeds up to the first pip, runs steady, then settles into the turn. */
const TOP = 0.9;
/** A rounded end lights while the gold passes through it. */
const TURN = 0.16;
/** The lane back, right to left. */
const LANE = 0.6;

/**
 * When the sweep's front reaches `fraction` of the rule. Inverts the three
 * segments above (a quarter of the length in each outer third, half in the
 * middle one), so a pip lights exactly as the gold touches it.
 */
function reachAt(fraction: number): number {
  const third = TOP / 3;
  if (fraction <= 0.25) return third * Math.sqrt(fraction / 0.25);
  if (fraction <= 0.75) return third + third * ((fraction - 0.25) / 0.5);
  return 2 * third + third * (1 - Math.sqrt(1 - (fraction - 0.75) / 0.25));
}

function GoldArrow({ c, className, path, viewBox }: { c: string; className: string; path: string; viewBox: string }) {
  return (
    // The wrapper fades, not the svg: an HTML layer composites, an SVG element repaints.
    <span data-c={c} className={cn(className, "text-gold")} style={{ opacity: 0 }}>
      <svg viewBox={viewBox} className="block size-full overflow-visible">
        <path d={path} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function LoopCircuit({ steps }: { steps: number }): React.JSX.Element {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const inView = useInView(scope, { amount: 0.4, once: true });
  const reduce = useReducedMotion();
  const played = useRef(false);

  useEffect(() => {
    if (!inView || reduce || played.current) return;
    const root = document.documentElement;
    if (!root.hasAttribute("data-motion") || !window.matchMedia("(min-width: 1024px)").matches) return;
    played.current = true;

    const endRight = TOP;
    const lane = endRight + TURN;
    const endLeft = lane + LANE;
    // The gold arrives back at pip 01, the whole circuit holds lit for 300ms, then lets go.
    const fade = endLeft + TURN + 0.3;

    // Pips 02 to 04 sit at a quarter, a half and three quarters of the columns,
    // which is a little further along the rule (it starts at pip 01).
    // Layout widths (offsetWidth ignores the scale the rule starts at).
    const rule = scope.current?.querySelector<HTMLElement>('[data-c="rule"]');
    const frameWidth = scope.current?.offsetWidth ?? 0;
    const ruleWidth = rule?.offsetWidth ?? 0;
    const along = (i: number) => (ruleWidth > 0 ? Math.min(1, ((i / steps) * frameWidth) / ruleWidth) : i / steps);

    const pips: AnimationSequence = Array.from({ length: steps - 1 }, (_, i) => [
      `[data-c="pip-${i + 2}"]`,
      { opacity: [0, 1] },
      // 20ms early: the pip is 10px wide and the gold reaches its left side first.
      { duration: 0.15, ease: "easeOut", at: Math.max(0, reachAt(along(i + 1)) - 0.02) },
    ]);

    const sequence: AnimationSequence = [
      [
        '[data-c="rule"]',
        { scaleX: [0, 0.25, 0.75, 1] },
        { duration: TOP, times: [0, 1 / 3, 2 / 3, 1], ease: [QUAD_IN, "linear", QUAD_OUT], at: 0 },
      ],
      ...pips,
      ['[data-c="end-right"]', { opacity: [0, 1] }, { duration: TURN, ease: "linear", at: endRight }],
      ['[data-c="lane"]', { scaleX: [0, 1] }, { duration: LANE, ease: DRAW, at: lane }],
      // The arrowhead lights as the gold passes it, halfway along the lane.
      ['[data-c="arrow"]', { opacity: [0, 1] }, { duration: 0.15, ease: "easeOut", at: lane + LANE / 2 - 0.05 }],
      ['[data-c="end-left"]', { opacity: [0, 1] }, { duration: TURN, ease: "linear", at: endLeft }],
      ["[data-c]", { opacity: 0 }, { duration: 0.4, ease: EXIT, at: fade }],
    ];

    const controls = animate(sequence);
    const frame = scope.current;
    return () => {
      controls.stop();
      // Never leave a half-drawn circuit behind: the static one underneath is complete.
      frame?.querySelectorAll<HTMLElement>("[data-c]").forEach((el) => {
        el.style.opacity = "0";
      });
    };
  }, [inView, reduce, animate, scope, steps]);

  return (
    <div ref={scope} aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block">
      <span data-c="rule" className={cn(LOOP_LG.rule, "origin-left bg-gold")} style={{ transform: "scaleX(0)" }} />
      {Array.from({ length: steps - 1 }, (_, i) => (
        <span
          key={i}
          data-c={`pip-${i + 2}`}
          className={cn(LOOP_LG.pip, "border-gold bg-gold")}
          style={{ left: pipLeft(i + 1, steps), opacity: 0 }}
        />
      ))}
      <span data-c="end-right" className={cn(LOOP_LG.endRight, "border-gold")} style={{ opacity: 0 }} />
      <span data-c="lane" className={cn(LOOP_LG.lane, "origin-right border-gold")} style={{ transform: "scaleX(0)" }} />
      <GoldArrow c="arrow" className={LOOP_LG.arrow} path={ARROW_LEFT_PATH} viewBox="0 0 8 14" />
      <span data-c="end-left" className={cn(LOOP_LG.endLeft, "border-gold")} style={{ opacity: 0 }} />
    </div>
  );
}
