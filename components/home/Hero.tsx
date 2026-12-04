"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { anchors, demo, hero, variantById, type IndustryVariant, type VariantId } from "@/config/home";
import { business } from "@/config/site";
import { cn } from "@/lib/cn";
import { useHomeVariant, type VariantChangeSource } from "@/components/home/VariantContext";
import { PhoneDemo } from "@/components/home/PhoneDemo";
import { IndustryChips } from "@/components/home/IndustryChips";
import { Button, ButtonLink } from "@/components/home/ui/ButtonLink";
import { Container } from "@/components/home/ui/Container";
import { homeTrack } from "@/components/home/ui/track";
import { homeType } from "@/components/home/ui/type";
import { Headline } from "@/components/home/hero/Headline";
import { HeroPhoto } from "@/components/home/hero/HeroPhoto";
import { ConversationText } from "@/components/home/hero/ConversationText";
import { conversationAnnouncement } from "@/components/home/hero/conversation";
import styles from "@/components/home/hero/hero.module.css";

/** Photo and conversation wait this long after the last chip change, so arrowing through the radios never thrashes. */
const SETTLE_MS = 250;

/**
 * The hero (PHASE3_DESIGN.md 2.2, 5.3): the headline with the visitor's
 * industry in it, the missed-call demo over that industry's still life, the
 * "Show me this for" switch, the lede, the two buttons and the line that
 * puts the real AI receptionist one call away.
 *
 * Ids are fixed: section#top, h1#hero-title, figure#demo (the loop's step 02
 * note links here), a#hero-cta (the phone sticky bar watches it).
 */
export function Hero(): React.JSX.Element {
  const { variant, setVariant, replayToken, requestReplay, changeSource } = useHomeVariant();
  const current = variantById(variant);
  const settled = useSettled(current, changeSource);
  const still = useStill();
  const figureRef = useRef<HTMLElement>(null);
  const [played, setPlayed] = useState(false);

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
      setVariant(id, "chip");
      showDemo();
    },
    [setVariant, showDemo],
  );

  const onWatch = useCallback(() => {
    announceNext.current = true;
    showDemo();
    requestReplay("button");
  }, [requestReplay, showDemo]);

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
    <section id={anchors.top} aria-labelledby="hero-title" className={styles.section}>
      <Container>
        <div className={styles.grid}>
          <div className={styles.h1Area}>
            <Headline noun={current.noun} animate={changeSource === "chip" && !still} />
          </div>

          <figure id={anchors.demo} ref={figureRef} aria-labelledby="demo-caption" className={styles.media}>
            <div className={styles.stage}>
              <HeroPhoto variant={settled} instant={changeSource !== "chip" || still} />
              <div className={styles.phoneSlot}>
                <PhoneDemo variant={settled} replayToken={replayToken} onFinished={onFinished} />
              </div>
            </div>
            <ConversationText variant={settled} />
            <figcaption id="demo-caption" className={styles.caption}>
              {demo.caption}
            </figcaption>
          </figure>

          <div className={styles.chips}>
            <IndustryChips value={variant} onChange={onChip} />
          </div>

          <p className={cn(homeType.lede, styles.lede)}>{hero.lede}</p>

          <div className={cn(styles.cta, "flex flex-col gap-3 sm:flex-row sm:flex-wrap")}>
            <ButtonLink
              id={anchors.heroCta}
              href={hero.primaryCta.href}
              size="lg"
              icon="arrow"
              track={{ event: "book_call_click", location: "hero" }}
              className="w-full sm:w-auto"
            >
              {hero.primaryCta.label}
            </ButtonLink>
            <Button size="lg" icon={played ? "replay" : "play"} onClick={onWatch} className="w-full sm:w-auto">
              {hero.demoCta}
            </Button>
          </div>

          <p className={cn(homeType.fine, styles.line)}>
            {hero.phoneLine.before}{" "}
            <a
              href={`tel:${business.phone.tel}`}
              className={cn(styles.tel, "font-medium text-gold-deep underline hover:text-ink dark:text-gold dark:hover:text-ink")}
              onClick={() => homeTrack("phone_click", { location: "hero_line" })}
            >
              {business.phone.display}
            </a>{" "}
            {hero.phoneLine.after}
          </p>
        </div>
      </Container>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </div>
    </section>
  );
}

/** The variant the photo and the phone show: a chip settles for 250ms first; the server and ?for= apply at once. */
function useSettled(current: IndustryVariant, source: VariantChangeSource): IndustryVariant {
  const [settled, setSettled] = useState(current);
  useEffect(() => {
    if (source !== "chip") {
      setSettled(current);
      return;
    }
    const timer = window.setTimeout(() => setSettled(current), SETTLE_MS);
    return () => window.clearTimeout(timer);
  }, [current, source]);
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
