"use client";

import Link from "next/link";
import { homeTrack, type HomeEvent, type TrackLocation } from "@/components/home/ui/track";

/**
 * An internal route link (next/link, so it prefetches and navigates without a
 * full load) that reports its click through homeTrack(). Server components
 * render it with plain props: the Fixible case study links in the loop and in
 * the results, the free tool rows and the Review Magnet's free link.
 */
export function TrackedLink({
  href,
  track,
  className,
  children,
}: {
  href: string;
  track: { event: HomeEvent; location: TrackLocation; props?: Record<string, string> };
  className?: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <Link href={href} className={className} onClick={() => homeTrack(track.event, { location: track.location, ...track.props })}>
      {children}
    </Link>
  );
}
