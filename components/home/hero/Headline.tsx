"use client";

import { AnimatePresence, motion, type Variants } from "motion/react";
import { hero } from "@/config/home";
import { cn } from "@/lib/cn";
import { EASE_ARRIVE, EASE_EXIT } from "@/components/home/hero/timeline";
import styles from "@/components/home/hero/hero.module.css";

/**
 * The noun's swap (motion M2): out in 140ms, in over 220ms, a hair of travel.
 * `custom` reaches the exiting noun too, so the very first change animates
 * out as well as in; with `false` both sides are instant.
 */
const noun: Variants = {
  enter: (animate: boolean) => (animate ? { opacity: 0, y: "0.08em" } : { opacity: 1, y: 0 }),
  center: (animate: boolean) => ({ opacity: 1, y: 0, transition: { duration: animate ? 0.22 : 0, ease: EASE_ARRIVE } }),
  exit: (animate: boolean) => ({
    opacity: 0,
    y: animate ? "-0.08em" : 0,
    transition: { duration: animate ? 0.14 : 0, ease: EASE_EXIT },
  }),
};

/**
 * "We bring you {noun} who are ready to book." in four set lines
 * (PHASE3_DESIGN.md 2.2, 5.3). Each line ends in a space, so the accessible
 * name is one sentence. The headline is sized from its column (14.8cqi) so the
 * longest line always fits: changing the noun never re-wraps it and never
 * changes its height.
 *
 * The noun is the only thing that moves, and only when a visitor picks a chip.
 * Otherwise (server render, ?for=, reduced motion) it swaps without animation.
 */
export function Headline({ noun: word, animate }: { noun: string; animate: boolean }) {
  const h = hero.headline;
  return (
    <h1 id="hero-title" className={cn(styles.h1, "text-ink")}>
      <span className={styles.hl}>{h.line1} </span>
      <span className={styles.hl}>
        <span className={styles.nounHost}>
          <AnimatePresence mode="wait" initial={false} custom={animate}>
            <motion.span key={word} className={styles.noun} custom={animate} variants={noun} initial="enter" animate="center" exit="exit">
              {word}
            </motion.span>
          </AnimatePresence>
        </span>{" "}
      </span>
      <span className={styles.hl}>
        {h.line3} <span className="text-gold">{h.accent3}</span>{" "}
      </span>
      <span className={cn(styles.hl, "text-gold")}>{h.accent4}</span>
    </h1>
  );
}
