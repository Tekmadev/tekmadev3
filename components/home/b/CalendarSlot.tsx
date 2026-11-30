"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { anchors, booking } from "@/config/home";
import { LazyBookingEmbed } from "@/components/LazyBookingEmbed";
import type { BookingEmbedProps } from "@/components/BookingEmbed";
import { CalendarFallback } from "@/components/home/b/CalendarFallback";
import styles from "./calendar.module.css";

/** How long the calendar gets to put its frame on the page before the fallback line shows. */
const GIVE_UP_MS = 15_000;

/** The element the calendar's script inserts, with its own spinner and skeleton, before its frame. */
const CALENDAR_ELEMENTS = "cal-inline, iframe";

type Phase = "loading" | "ready" | "failed";

/**
 * The calendar's shape while it loads: the loading line where the month name
 * will be, two quiet arrow buttons, a weekday row, a 7x5 grid of day cells and
 * three time slots, in the embed's own surface and line colours. Static (nothing pulses: the one
 * moving thing on the page is the phone demo), and laid over the same reserved
 * box, so the band shows a calendar from the first frame and nothing shifts when
 * the real one arrives. Visual only: LazyBookingEmbed's placeholder already
 * tells screen readers it is loading.
 */
function CalendarSkeleton() {
  return (
    <div aria-hidden className="absolute inset-0 flex flex-col rounded-2xl border border-line-strong bg-surface p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm text-ink-3">{booking.loading}</span>
        <span className="flex gap-2">
          <span className="size-9 rounded-full border border-line-strong" />
          <span className="size-9 rounded-full border border-line-strong" />
        </span>
      </div>
      <div className="mt-8 grid grid-cols-7 gap-2">
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i} className="mx-auto h-2 w-6 rounded-full bg-line-strong" />
        ))}
      </div>
      {/* Under 1024 the box can be 960px wide: square cells would push the third time slot out of
          the 720px box, so their height stops at 68px there (from 1024 the column keeps them square). */}
      <div className="mt-4 grid grid-cols-7 gap-2">
        {Array.from({ length: 35 }, (_, i) => (
          <span key={i} className="aspect-square rounded-lg border border-line-strong max-lg:max-h-[68px]" />
        ))}
      </div>
      {/* Where the open times will list. */}
      <div className="mt-8 flex flex-col gap-2">
        {Array.from({ length: 3 }, (_, i) => (
          <span key={i} className="h-11 rounded-full border border-line-strong" />
        ))}
      </div>
    </div>
  );
}

/**
 * The live booking calendar in the band (PHASE3_DESIGN.md 5.5). It renders
 * LazyBookingEmbed unchanged: that already reserves the 720px box and starts
 * loading within about a screen and a half, or on #book.
 *
 * Three states over that box, all at the same height, so nothing shifts:
 * - loading: LazyBookingEmbed shows "Loading the calendar…" until its code
 *   arrives, then an empty card until the calendar's own script has run and
 *   drawn its spinner. This slot lays a static calendar skeleton (with the
 *   loading line as its month name) over the box across that whole gap, which
 *   is what a visitor sees after "Book a call" on a slow phone.
 * - ready: the calendar's element is on the page; its own loader takes over.
 * - failed: no calendar frame 15s after loading started (the script was
 *   blocked or is down). The fallback line is laid over the box; if the
 *   calendar still arrives later, the fallback goes.
 *
 * The region is the "Book a call" target: #calendar, focusable by script
 * (tabIndex -1), named "Booking calendar". `children` is for server-rendered
 * content that sits over the box, such as the no-JavaScript fallback; it
 * renders after the loading line, so without JavaScript it covers it.
 *
 * `embed` is passed to the calendar as is (the /grow welcome page's prefill
 * and lead reference; props must be final on the first render, see
 * BookingEmbed). `fallbackLocation` is the fallback line's tracking location.
 * The homepage passes neither.
 */
export function CalendarSlot({
  children,
  embed,
  fallbackLocation,
}: {
  children?: React.ReactNode;
  embed?: BookingEmbedProps;
  fallbackLocation?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("loading");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const hasFrame = () => el.querySelector("iframe") !== null;
    const hasCalendar = () => el.querySelector(CALENDAR_ELEMENTS) !== null;

    let timer: number | undefined;
    const start = () => {
      if (timer !== undefined) return;
      timer = window.setTimeout(() => {
        if (!hasFrame()) setPhase("failed");
      }, GIVE_UP_MS);
    };

    const frames = new MutationObserver(() => {
      if (hasFrame()) setPhase("ready");
      else if (hasCalendar()) setPhase((p) => (p === "loading" ? "ready" : p));
    });
    frames.observe(el, { childList: true, subtree: true });
    // The calendar's script runs after this effect (it is fetched on demand), so the
    // observer sees it arrive; this covers a calendar that was somehow already there.
    if (hasCalendar()) setPhase("ready");

    let near: IntersectionObserver | undefined;
    const onHash = () => window.location.hash === `#${anchors.book}` && start();
    if (window.location.hash === `#${anchors.book}` || !("IntersectionObserver" in window)) {
      start();
    } else {
      near = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            start();
            near?.disconnect();
          }
        },
        { rootMargin: "1200px 0px" },
      );
      near.observe(el);
      window.addEventListener("hashchange", onHash);
    }

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      frames.disconnect();
      near?.disconnect();
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  const failed = phase === "failed";
  return (
    <div
      id={anchors.calendar}
      ref={ref}
      tabIndex={-1}
      role="region"
      aria-label={booking.calendarLabel}
      // The phone is the page's only shadow (PHASE3_DESIGN.md 1.6): drop the one the shared
      // calendar card carries (LazyBookingEmbed's wrapper > BookingEmbed's card), which is
      // not edited because other pages use it.
      className="relative rounded-2xl [&>div:first-child>div]:shadow-none"
    >
      <LazyBookingEmbed {...embed} />
      {phase === "loading" ? <CalendarSkeleton /> : null}
      {children}
      {/* Present from the start, so a screen reader announces the line when it fills. */}
      <div role="status" className={failed ? cn("absolute inset-0", styles.fallback) : "sr-only"}>
        {failed ? <CalendarFallback location={fallbackLocation} /> : null}
      </div>
    </div>
  );
}
