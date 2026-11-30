"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MotionConfig } from "motion/react";
import { demo, hero, toolsDemo, variantById, type IndustryVariant, type VariantId } from "@/config/home";
import { business } from "@/config/site";
import { cn } from "@/lib/cn";
import { PhoneDemo } from "@/components/home/PhoneDemo";
import { IndustryChips } from "@/components/home/IndustryChips";
import { Button, ButtonLink } from "@/components/home/ui/ButtonLink";
import { homeTrack } from "@/components/home/ui/track";
import { homeType } from "@/components/home/ui/type";
import { ConversationText } from "@/components/home/hero/ConversationText";
import { conversationAnnouncement } from "@/components/home/hero/conversation";
import heroStyles from "@/components/home/hero/hero.module.css";
import styles from "@/components/tools/tools-demo.module.css";

/** The phone waits this long after the last chip change, so arrowing through the radios never thrashes. */
const SETTLE_MS = 250;
/** Tracking location of the chips and the replay button. */
const LOCATION = "tools";
const CAPTION_ID = "tools-demo-caption";

/**
 * The missed-call demo as a section of its own on /tools
 * (docs/3.5/PHASE4_PLAN.md 3.6.1 and A11): the homepage's phone demo,
 * unchanged, driven by its own "Show me this for" chips and replay button.
 *
 * The phone, its timings, the cookie-banner hold and the reduced-motion
 * behaviour are PhoneDemo's own: it plays once when half the phone is in
 * view, replays on the button and on a chip, and shows the whole conversation,
 * still, without scripts or with reduced motion. It never asks for a phone
 * number; the line under the buttons gives ours instead.
 *
 * What the hero does around the phone is copied here, not imported (its hooks
 * are private to components/home/Hero.tsx): a chip settles for 250ms before
 * the phone switches; a chip or the button brings the figure into view when
 * less than 60% of it is on screen (under 1024px the chips and buttons sit
 * below the phone); a run the visitor asked for is announced once, politely,
 * when it ends, and at once when nothing moves. demo_engaged fires once per
 * chip change and once per press, never for the autoplay.
 */
export function ToolsDemo({ titleId }: { titleId: string }): React.JSX.Element {
  const [variant, setVariant] = useState<VariantId>("any");
  const current = variantById(variant);
  const settled = useSettled(current);
  const still = useStill();
  const figureRef = useRef<HTMLElement>(null);
  const [replayToken, setReplayToken] = useState(0);
  const [played, setPlayed] = useState(false);

  // The variant tracked with a press: the one chosen, even if the phone has not settled on it yet.
  const variantRef = useRef(variant);
  useEffect(() => {
    variantRef.current = variant;
  }, [variant]);

  // The finished conversation is announced once, politely, after a run the visitor asked for.
  const [announcement, setAnnouncement] = useState("");
  const announceNext = useRef(false);
  const announce = useCallback((v: IndustryVariant) => {
    setAnnouncement("");
    window.setTimeout(() => setAnnouncement(conversationAnnouncement(v)), 60);
  }, []);
  const settledRef = useRef(settled);
  useEffect(() => {
    settledRef.current = settled;
  }, [settled]);

  /** Bring the demo into view when less than 60% of it is on screen. */
  const showDemo = useCallback(() => {
    const el = figureRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const seen = Math.max(0, Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0));
    if (r.height > 0 && seen / r.height >= 0.6) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, []);

  const onChip = useCallback(
    (id: VariantId) => {
      announceNext.current = true;
      setVariant(id);
      homeTrack("demo_engaged", { trigger: "chip", variant: id, location: LOCATION });
      showDemo();
    },
    [showDemo],
  );

  const onWatch = useCallback(() => {
    announceNext.current = true;
    showDemo();
    setReplayToken((t) => t + 1);
    homeTrack("demo_engaged", { trigger: "button", variant: variantRef.current, location: LOCATION });
  }, [showDemo]);

  const onFinished = useCallback(() => {
    setPlayed(true);
    if (!announceNext.current) return;
    announceNext.current = false;
    announce(settledRef.current);
  }, [announce]);

  // Reduced motion: a chip swaps the conversation at once, with no run to wait for.
  useEffect(() => {
    if (!still || !announceNext.current) return;
    announceNext.current = false;
    announce(settled);
  }, [settled, still, announce]);

  return (
    <MotionConfig reducedMotion="user">
      <div className={styles.grid}>
        <div className={styles.head}>
          <h2 id={titleId} className={cn(homeType.h2, "text-ink")}>
            {toolsDemo.heading}
          </h2>
          <p className={cn(homeType.intro, "mt-5 max-w-[34em]")}>{toolsDemo.body}</p>
        </div>

        <figure ref={figureRef} aria-labelledby={CAPTION_ID} className={styles.media}>
          <div className={styles.phone}>
            <PhoneDemo variant={settled} replayToken={replayToken} onFinished={onFinished} />
          </div>
          <ConversationText variant={settled} />
          <figcaption id={CAPTION_ID} className={cn(homeType.fine, styles.caption)}>
            {demo.caption}
          </figcaption>
        </figure>

        <div className={styles.chips}>
          <IndustryChips value={variant} onChange={onChip} prefetch={false} />
        </div>

        <div className={cn(styles.cta, "flex flex-col gap-3 sm:flex-row sm:flex-wrap")}>
          <Button size="lg" icon={played ? "replay" : "play"} onClick={onWatch} className="w-full sm:w-auto">
            {hero.demoCta}
          </Button>
          <ButtonLink
            href="/#book"
            size="lg"
            icon="arrow"
            track={{ event: "book_call_click", location: "tools_demo" }}
            className="w-full sm:w-auto"
          >
            {toolsDemo.book}
          </ButtonLink>
        </div>

        <p className={cn(homeType.fine, styles.line)}>
          {hero.phoneLine.before}{" "}
          <a
            href={`tel:${business.phone.tel}`}
            className={cn(heroStyles.tel, "font-medium text-gold-deep underline hover:text-ink dark:text-gold dark:hover:text-ink")}
            onClick={() => homeTrack("phone_click", { location: "tools_demo_line" })}
          >
            {business.phone.display}
          </a>{" "}
          {hero.phoneLine.after}
        </p>
      </div>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>
    </MotionConfig>
  );
}

/** The variant the phone shows: it follows a chip once the chip has settled for 250ms. */
function useSettled(current: IndustryVariant): IndustryVariant {
  const [settled, setSettled] = useState(current);
  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(current), SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [current]);
  return settled;
}

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/** True when nothing should move: no data-motion flag (set before first paint), or reduced motion turned on since. */
function useStill(): boolean {
  const reduced = useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE).matches,
    () => false,
  );
  const [armed, setArmed] = useState(true);
  useEffect(() => {
    setArmed(document.documentElement.hasAttribute("data-motion"));
  }, []);
  return !armed || reduced;
}
