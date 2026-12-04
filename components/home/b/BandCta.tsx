"use client";

import { ArrowRight } from "lucide-react";
import { anchors, booking } from "@/config/home";
import { homeTrack } from "@/components/home/ui/track";
import { buttonClass, buttonLabelClass } from "@/components/home/ui/button-styles";

/**
 * The booking band's "Book a call". A plain #calendar link, so it still scrolls
 * there without JavaScript; with it, focus moves into the calendar region as
 * well, so the next Tab lands inside the calendar (PHASE3_DESIGN.md 2.12).
 * The page scroll itself stays the browser's (smooth unless reduced motion).
 */
export function BandCta() {
  return (
    <a
      href={booking.cta.href}
      className={buttonClass("onBand", "lg")}
      onClick={() => {
        homeTrack("book_call_click", { location: "band" });
        document.getElementById(anchors.calendar)?.focus({ preventScroll: true });
      }}
    >
      <span className={buttonLabelClass}>{booking.cta.label}</span>
      <ArrowRight
        aria-hidden
        strokeWidth={2}
        className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-0.5"
      />
    </a>
  );
}
