"use client";

import { useEffect, useState } from "react";
import { growWelcome } from "@/config/grow";
import { readGrowSession, type GrowSession } from "@/components/grow/session";
import { CalendarSlot } from "@/components/home/b/CalendarSlot";
import { CalendarFallback } from "@/components/home/b/CalendarFallback";
import { homeTrack, type HomeEvent } from "@/components/home/ui/track";

/**
 * "You're in, Jane." when the form was filled in this tab, "You're in."
 * otherwise. A block one line tall at the start of the lede (PHASE4_PLAN.md
 * A9): the name arrives after hydration, and on a line of its own it can never
 * re-wrap the sentence under it. A very long first name is cut with an
 * ellipsis rather than taking a second line.
 */
export function WelcomeGreeting() {
  const [first, setFirst] = useState<string | null>(null);
  useEffect(() => {
    const name = readGrowSession()?.name ?? "";
    setFirst(name.split(/\s+/)[0] || null);
  }, []);
  const { named, plain } = growWelcome.greeting;
  return <span className="block truncate font-medium text-ink">{first ? named.replace("{first}", first) : plain}</span>;
}

/**
 * The calendar, pre-filled with what they just typed and carrying their lead
 * id, so the booking lands on the same lead instead of a second one. Cal reads
 * its config once, so the calendar waits until the session has been read; until
 * then this holds the same 720px box the calendar reserves, so nothing moves
 * (without JavaScript the box carries the fallback line instead).
 *
 * Then it is the homepage's calendar slot (CalendarSlot): its skeleton, the
 * fallback line 15 seconds after the calendar starts loading, and the
 * #calendar region. Nothing of it is re-implemented here.
 */
export function WelcomeBooking() {
  const [session, setSession] = useState<GrowSession | null | undefined>(undefined);
  useEffect(() => {
    setSession(readGrowSession());
  }, []);

  if (session === undefined) {
    return (
      <div className="relative min-h-[720px]">
        <div aria-hidden className="absolute inset-0 rounded-2xl border border-line-strong bg-surface" />
        {/* Without JavaScript the session is never read and the calendar never loads: say where else to book. */}
        <noscript>
          <div className="absolute inset-0">
            <CalendarFallback location="welcome_fallback" />
          </div>
        </noscript>
      </div>
    );
  }
  // The wrapper keeps the 720px box while the calendar swaps its loading box for its own card:
  // the card mounts empty for a frame before the calendar fills it (the embed renders nothing on
  // its first pass), and without a floor the footer would jump up 720px and back (measured, CLS 0.25).
  return (
    <div className="min-h-[720px]">
      <CalendarSlot
        embed={{
          prefill: session ? { name: session.name, email: session.email } : undefined,
          metadata: session?.lead ? { lead_ref: session.lead } : undefined,
        }}
        fallbackLocation="welcome_fallback"
      />
    </div>
  );
}

/**
 * A plain text link that reports its click (the offer cards' second actions).
 * Plain, not next/link: "#book" must fire hashchange, which starts the
 * calendar loading, and "/#loop" lands on the homepage section.
 */
export function WelcomeLink({
  href,
  track,
  className,
  children,
}: {
  href: string;
  track: { event: HomeEvent; location: string; props?: Record<string, string> };
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a href={href} className={className} onClick={() => homeTrack(track.event, { location: track.location, ...track.props })}>
      {children}
    </a>
  );
}
