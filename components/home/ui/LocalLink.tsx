"use client";

import { localHref, useHomeFamily } from "@/components/home/ui/localHref";
import { homeTrack, type HomeEvent } from "@/components/home/ui/track";

/**
 * A plain link that follows the homepage-family rule: `/#x` becomes `#x` on
 * `/` and `/for/*`. For server components (the footer) that cannot read the
 * path themselves. Optional tracking for book-call and phone links.
 */
export function LocalLink({
  href,
  className,
  track,
  children,
  ...rest
}: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  track?: { event: HomeEvent; location: string };
}) {
  const home = useHomeFamily();
  return (
    <a
      {...rest}
      href={localHref(href, home)}
      className={className}
      onClick={track ? () => homeTrack(track.event, { location: track.location }) : undefined}
    >
      {children}
    </a>
  );
}
