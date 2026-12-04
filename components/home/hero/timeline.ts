import type { AnimationSequence } from "motion/react";

/**
 * The phone demo's timeline (PHASE3_DESIGN.md section 8, M1), in seconds from
 * the start of a run. Messages land a little under a second apart; each one is
 * announced by typing dots in the space it is about to fill. There are no
 * timestamps on messages and no "replied in N seconds": the demo shows what
 * the system does, never a measured speed.
 *
 * The run starts on its own, so it settles inside five seconds (the booked
 * card's spring is visually done by about 4.75s; measured end to end, with
 * the phone's chat window scrolling, about 4.9s): WCAG 2.2.2 asks for a pause
 * control on anything that moves on its own for longer, and the demo has none.
 * Keep the last arrival under that line when retiming.
 */
export const TIMELINE = {
  /** The missed-call line fades in. */
  system: 0,
  /** [typing dots appear, message lands] for slots 1 to 5. */
  messages: [
    [0.25, 0.7],
    [1.1, 1.55],
    [1.95, 2.4],
    // A quarter past, on purpose: the grep gate bans the round figure a little earlier
    // (a retired lift claim used it), so keep this one off it when retiming.
    [2.8, 3.25],
    [3.6, 4.0],
  ] as const,
  /** The booked card. */
  booked: 4.35,
  /** Reduced motion: opacity-only reveals this far apart, on request only. */
  calmStep: 0.4,
} as const;

/** Arrivals and state changes. */
export const EASE_ARRIVE = [0.16, 1, 0.3, 1] as const;
/** Exits, always quicker than the arrival they make room for. */
export const EASE_EXIT = [0.4, 0, 1, 1] as const;

/** Bubbles and the chat window: a confident arrival with no overshoot. */
const BUBBLE_SPRING = { type: "spring", visualDuration: 0.32, bounce: 0 } as const;
/** The booked card lands a touch slower: it is the point of the whole exchange. */
const CARD_SPRING = { type: "spring", visualDuration: 0.4, bounce: 0 } as const;
/** Opacity settles faster than the transform it travels with. */
const QUICK_FADE = { type: "keyframes", duration: 0.2, ease: EASE_ARRIVE } as const;

/** The live elements of one thread, read from the DOM at the start of a run. */
export type ThreadParts = {
  /** [data-msg] per slot, 0 to 6. */
  msgs: HTMLElement[];
  /** [data-typing] per slot; null for the missed-call line and the booked card. */
  typing: (HTMLElement | null)[];
};

/**
 * Where the chat window must sit so a given point of the thread is at its
 * bottom edge. Only used under 1024px, where the thread scrolls inside a
 * fixed window instead of showing whole.
 */
export type WindowFollow = {
  stack: HTMLElement;
  /** Translate for a thread bottom (px from the thread's top) to sit at the window's bottom. */
  targetFor: (bottom: number) => number;
  /** Bottom (px from the thread's top) of an element in the thread. */
  bottomOf: (el: HTMLElement) => number;
};

/**
 * The authored run: the missed-call line, then five messages each preceded by
 * typing dots, then the booked card. Every keyframe names its start value, so
 * a run never inherits a stale value from the one before it.
 */
export function buildRun(parts: ThreadParts, follow: WindowFollow | null): AnimationSequence {
  const seq: AnimationSequence = [];
  let windowY = 0;
  const scrollTo = (bottom: number, at: number) => {
    if (!follow) return;
    const y = follow.targetFor(bottom);
    if (Math.abs(y - windowY) < 0.5) return;
    seq.push([follow.stack, { y: [windowY, y] }, { at, ...BUBBLE_SPRING }]);
    windowY = y;
  };

  const sys = parts.msgs[0];
  if (sys) seq.push([sys, { opacity: [0, 1] }, { at: TIMELINE.system, duration: 0.2, ease: EASE_ARRIVE }]);

  TIMELINE.messages.forEach(([typeAt, landAt], i) => {
    const slot = i + 1;
    const msg = parts.msgs[slot];
    const dots = parts.typing[slot];
    if (!msg) return;
    if (dots) {
      seq.push([dots, { opacity: [0, 1], scale: [0.92, 1] }, { at: typeAt, duration: 0.2, ease: EASE_ARRIVE }]);
      if (follow) scrollTo(follow.bottomOf(dots), typeAt);
      seq.push([dots, { opacity: [1, 0] }, { at: landAt, duration: 0.1, ease: EASE_EXIT }]);
    }
    seq.push([msg, { opacity: [0, 1], y: [10, 0], scale: [0.97, 1] }, { at: landAt, ...BUBBLE_SPRING, opacity: QUICK_FADE }]);
    if (follow) scrollTo(follow.bottomOf(msg), landAt);
  });

  const card = parts.msgs[6];
  if (card) {
    seq.push([card, { opacity: [0, 1], y: [12, 0], scale: [0.96, 1] }, { at: TIMELINE.booked, ...CARD_SPRING, opacity: { ...QUICK_FADE, duration: 0.25 } }]);
    if (follow) scrollTo(follow.bottomOf(card), TIMELINE.booked);
  }
  return seq;
}

/** Reduced motion, on request only: the same conversation, revealed by opacity alone, nothing moves. */
export function buildCalmRun(parts: ThreadParts): AnimationSequence {
  return parts.msgs.map((el, i) => [el, { opacity: [0, 1] }, { at: i * TIMELINE.calmStep, duration: 0.2, ease: "linear" }] as const);
}
