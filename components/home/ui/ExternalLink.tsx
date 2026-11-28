"use client";

import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { homeA11y } from "@/config/home";
import { homeTrack, type HomeEvent, type TrackLocation } from "@/components/home/ui/track";

/**
 * A link that leaves the site in a new tab: rel=noopener, an ArrowUpRight that
 * moves on hover, and "(opens in a new tab)" for screen readers. Inline gold
 * link by default (gold-deep by day, gold at night); pass className to restyle.
 */
export function ExternalLink({
  href,
  children,
  className,
  iconClassName,
  track,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
  iconClassName?: string;
  track?: { event: HomeEvent; location: TrackLocation; props?: Record<string, string> };
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={track ? () => homeTrack(track.event, { location: track.location, ...track.props }) : undefined}
      className={cn(
        "group inline-flex items-center gap-1 text-gold-deep underline decoration-current/40 transition-colors duration-150 hover:text-ink hover:decoration-current dark:text-gold",
        className,
      )}
    >
      <span>{children}</span>
      <ArrowUpRight
        aria-hidden
        strokeWidth={2}
        className={cn(
          "h-4 w-4 shrink-0 transition-transform duration-150 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5",
          iconClassName,
        )}
      />
      <span className="sr-only"> {homeA11y.externalSuffix}</span>
    </a>
  );
}
