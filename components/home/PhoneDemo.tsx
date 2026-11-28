"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePageInView } from "motion/react";
import { demo, variants, type IndustryVariant } from "@/config/home";
import { Thread } from "@/components/home/hero/Thread";
import { DemoPlayer } from "@/components/home/hero/player";
import styles from "@/components/home/hero/hero.module.css";

/**
 * The missed-call demo: the page's one authored motion moment
 * (PHASE3_DESIGN.md 5.3, motion M1 and M2).
 *
 * A missed call is answered by text, the customer asks, two times are
 * offered, one is picked and the booking lands on the calendar. It plays once
 * when half the phone is in view, replays on `replayToken` and on a new
 * `variant`, and calls `onFinished` at the end of each run.
 *
 * The whole phone is decorative (aria-hidden): the conversation reaches
 * screen readers once, from the visually hidden list in the hero's figure.
 * Without scripts, or with reduced motion, every message is visible from the
 * first paint and nothing moves.
 */
export function PhoneDemo({
  variant,
  replayToken,
  onFinished,
}: {
  variant: IndustryVariant;
  replayToken: number;
  onFinished?: () => void;
}): React.JSX.Element {
  const phoneRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const stackRef = useRef<HTMLDivElement>(null);
  const threadRef = useRef<HTMLOListElement>(null);
  const playerRef = useRef<DemoPlayer | null>(null);
  const pageVisible = usePageInView();

  // The conversation on screen. It follows `variant`, but only once the
  // player has cleared the old one away.
  const [shown, setShown] = useState(variant);
  const shownRef = useRef(shown);
  const committed = useRef<(() => void) | null>(null);
  const commit = useCallback(
    (next: IndustryVariant) =>
      new Promise<void>((resolve) => {
        if (shownRef.current.id === next.id) {
          resolve();
          return;
        }
        committed.current?.();
        committed.current = resolve;
        setShown(next);
      }),
    [],
  );
  useLayoutEffect(() => {
    shownRef.current = shown;
    const resolve = committed.current;
    committed.current = null;
    resolve?.();
  }, [shown]);

  const onFinishedRef = useRef(onFinished);
  useEffect(() => {
    onFinishedRef.current = onFinished;
  }, [onFinished]);

  // Before the first paint after hydration: take over from the CSS failsafe.
  useLayoutEffect(() => {
    const phone = phoneRef.current;
    const win = windowRef.current;
    const stack = stackRef.current;
    if (!phone || !win || !stack) return;
    const player = new DemoPlayer({
      phone,
      win,
      stack,
      thread: () => threadRef.current,
      commit,
      onFinished: () => onFinishedRef.current?.(),
    });
    playerRef.current = player;
    player.mount();
    return () => {
      player.destroy();
      playerRef.current = null;
    };
  }, [commit]);

  const lastVariant = useRef(variant.id);
  useEffect(() => {
    if (variant.id === lastVariant.current) return;
    lastVariant.current = variant.id;
    playerRef.current?.switchTo(variant);
  }, [variant]);

  const lastToken = useRef(replayToken);
  useEffect(() => {
    if (replayToken === lastToken.current) return;
    lastToken.current = replayToken;
    playerRef.current?.replay();
  }, [replayToken]);

  useEffect(() => {
    playerRef.current?.setPageVisible(pageVisible);
  }, [pageVisible]);

  return (
    <div ref={phoneRef} className={styles.phone} aria-hidden="true">
      <div className={styles.screen}>
        <div className={styles.header}>
          <span className={styles.avatar}>{demo.avatar}</span>
          <span className={styles.who}>
            <span className={styles.whoName}>{demo.business}</span>
            <span className={styles.whoBy}>{demo.answeredBy}</span>
          </span>
        </div>
        <div ref={windowRef} className={styles.window}>
          <div ref={stackRef} className={styles.stack}>
            {/* Every conversation, invisible, so the phone is always as tall as the longest one. */}
            {variants.map((v) => (
              <Thread key={v.id} variant={v} ghost />
            ))}
            <Thread ref={threadRef} variant={shown} />
          </div>
        </div>
      </div>
    </div>
  );
}
