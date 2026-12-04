"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "motion/react";
import { variantFromParam, type VariantId } from "@/config/home";
import { homeTrack } from "@/components/home/ui/track";

/** What last changed the variant: the server ("initial"), a chip, or the ?for= fallback. */
export type VariantChangeSource = "initial" | "chip" | "query";

export type HomeVariantContext = {
  variant: VariantId;
  setVariant: (id: VariantId, source: "chip" | "query") => void;
  /** Bumped on every replay request; the phone demo restarts when it changes. */
  replayToken: number;
  requestReplay: (source: "button" | "loop_note") => void;
  /**
   * Additive to the design's signature: a "query" switch happens before the
   * demo starts and must not animate (PHASE3_DESIGN.md section 4).
   */
  changeSource: VariantChangeSource;
};

const Ctx = createContext<HomeVariantContext | null>(null);

/**
 * The active industry for the homepage family. The server renders the
 * variant of the route (`/` is "any", `/for/clinics` is "clinic"), so the h1
 * noun, the thread and the photo are right in the HTML.
 *
 * `readQuery` (only on `/`): after mount, a `?for=` id or slug switches the
 * variant without tracking and without rewriting the URL. It is read from
 * window.location in an effect, never with useSearchParams, so `/` stays
 * static. Ads land on the /for/* routes; this is the fallback.
 *
 * The active variant is mirrored onto `main[data-home-page]` as
 * `data-variant`, for tracking (components/home/ui/track.ts) and Phase 6.
 *
 * MotionConfig reducedMotion="user" turns transform animations off for
 * visitors who ask for reduced motion; components still decide their own
 * static alternative.
 */
export function VariantProvider({
  initialVariant,
  readQuery,
  children,
}: {
  initialVariant: VariantId;
  readQuery: boolean;
  children: React.ReactNode;
}) {
  const [variant, setVariantState] = useState<VariantId>(initialVariant);
  const [changeSource, setChangeSource] = useState<VariantChangeSource>("initial");
  const [replayToken, setReplayToken] = useState(0);
  const variantRef = useRef(variant);

  const setVariant = useCallback((id: VariantId, source: "chip" | "query") => {
    setChangeSource(source);
    setVariantState(id);
    if (source === "chip") homeTrack("demo_engaged", { trigger: "chip", variant: id });
  }, []);

  const requestReplay = useCallback((source: "button" | "loop_note") => {
    setReplayToken((t) => t + 1);
    homeTrack("demo_engaged", { trigger: source, variant: variantRef.current });
  }, []);

  // Deep links such as /#book (from every page, emails and ads) must land.
  // The browser scrolls to a fragment while it parses; when the page streams
  // (it awaits prices, so it can suspend) the section can arrive in a hidden
  // boundary after that attempt, and the visit starts at the top. Finish the
  // job once, instantly, only when the browser did not.
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const target = document.getElementById(id);
    if (!target || window.scrollY > 0) return;
    if (target.getBoundingClientRect().top > 120) target.scrollIntoView({ block: "start", behavior: "instant" });
  }, []);

  useEffect(() => {
    if (!readQuery) return;
    const match = variantFromParam(new URLSearchParams(window.location.search).get("for"));
    if (match && match.id !== initialVariant) setVariant(match.id, "query");
  }, [readQuery, initialVariant, setVariant]);

  useEffect(() => {
    variantRef.current = variant;
    const main = document.querySelector<HTMLElement>("main[data-home-page]");
    if (main) main.dataset.variant = variant;
  }, [variant]);

  const value = useMemo<HomeVariantContext>(
    () => ({ variant, setVariant, replayToken, requestReplay, changeSource }),
    [variant, setVariant, replayToken, requestReplay, changeSource],
  );

  return (
    <MotionConfig reducedMotion="user">
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
    </MotionConfig>
  );
}

/** The homepage variant state. Throws outside VariantProvider, which only the homepage family renders. */
export function useHomeVariant(): HomeVariantContext {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useHomeVariant() needs <VariantProvider> (components/home/HomePage.tsx).");
  return ctx;
}
