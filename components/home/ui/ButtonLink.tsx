"use client";

import Link from "next/link";
import { ArrowRight, Play, RotateCcw, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { homeTrack, type HomeEvent, type TrackLocation } from "@/components/home/ui/track";
import { buttonClass, buttonLabelClass, type ButtonSize, type ButtonVariant } from "@/components/home/ui/button-styles";

export type { ButtonSize, ButtonVariant } from "@/components/home/ui/button-styles";
export type ButtonIcon = "arrow" | "play" | "replay";

const ICONS: Record<ButtonIcon, { Icon: LucideIcon; lead: boolean; hover: string }> = {
  arrow: { Icon: ArrowRight, lead: false, hover: "motion-safe:group-hover:translate-x-0.5" },
  play: { Icon: Play, lead: true, hover: "motion-safe:group-hover:translate-x-0.5" },
  replay: { Icon: RotateCcw, lead: true, hover: "motion-safe:group-hover:-rotate-12" },
};

/** Hover moves the icon 2px (150ms ease-out); press sinks the label 1px. The pill itself never moves. */
function Inner({ icon, children }: { icon?: ButtonIcon; children: React.ReactNode }) {
  const spec = icon ? ICONS[icon] : null;
  const glyph = spec ? (
    <spec.Icon
      aria-hidden
      strokeWidth={2}
      className={cn("h-4 w-4 shrink-0 transition-transform duration-150 ease-out", spec.hover)}
    />
  ) : null;
  return (
    <>
      {spec?.lead ? glyph : null}
      <span className={buttonLabelClass}>{children}</span>
      {spec && !spec.lead ? glyph : null}
    </>
  );
}

export type TrackSpec = { event: HomeEvent; location: TrackLocation; props?: Record<string, string> };

function fire(track?: TrackSpec) {
  if (track) homeTrack(track.event, { location: track.location, ...track.props });
}

/** Same-page anchors, `/#x`, tel: and mailto: are plain links; other internal routes use next/link. */
function isPlain(href: string) {
  return href.startsWith("#") || href.startsWith("/#") || /^[a-z][a-z0-9+.-]*:/i.test(href);
}

/** A pill link, optionally tracked. Server components may render it with plain props. */
export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  icon,
  track,
  id,
  className,
  children,
}: {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ButtonIcon;
  track?: TrackSpec;
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const cls = buttonClass(variant, size, className);
  const onClick = () => fire(track);
  if (isPlain(href)) {
    return (
      <a id={id} href={href} className={cls} onClick={onClick}>
        <Inner icon={icon}>{children}</Inner>
      </a>
    );
  }
  return (
    <Link id={id} href={href} className={cls} onClick={onClick}>
      <Inner icon={icon}>{children}</Inner>
    </Link>
  );
}

/** The same look for an action (the demo replay). */
export function Button({
  variant = "secondary",
  size = "md",
  icon,
  track,
  className,
  children,
  onClick,
  type = "button",
  ...rest
}: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ButtonIcon;
  track?: TrackSpec;
  children: React.ReactNode;
}) {
  return (
    <button
      type={type}
      className={buttonClass(variant, size, className)}
      onClick={(e) => {
        fire(track);
        onClick?.(e);
      }}
      {...rest}
    >
      <Inner icon={icon}>{children}</Inner>
    </button>
  );
}
