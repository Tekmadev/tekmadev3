import { ArrowRight } from "lucide-react";
import {
  CASE_STUDIES_PATH,
  PROOF_BASIS_LABELS,
  caseStudiesHub,
  caseStudyPlaceLine,
  type CaseStudy,
} from "@/config/case-studies";
import { cn } from "@/lib/cn";
import { homeType } from "@/components/home/ui/type";
import { TrackedLink } from "@/components/home/ui/TrackedLink";
import type { HomeEvent, TrackLocation } from "@/components/home/ui/track";
import { Facts } from "@/components/home/a/ResultCards";

/**
 * One case study as a ruled row (PHASE4_PLAN.md 3.3): the title links to the
 * study, the business and its place sit under it (never above it, where they
 * would read as a kicker), then the blurb and the three facts. A title is a
 * claim with a number, so it is never shown without the words that must
 * appear with it (spec section 6): each blurb carries them, and the facts say
 * what we built, what the owner did and how we know the business. That holds
 * for "More case studies" under a study too, which is why those rows are this
 * row and not a title with a one-line caption.
 *
 * The title is the row's only link. Its hit area, and the focus ring drawn on
 * it, is stretched over the whole row (as the homepage tool rows do), so
 * "Read the case study" at the foot is a visual cue only, hidden from screen
 * readers, and nothing in the row is a second target. The row needs no
 * script: everything is visible and readable on first paint.
 *
 * "index": the /case-studies list, title at the h3 size (26 / 30px).
 * "more": "More case studies" under a study, title at 24 / 26px.
 */

const ROW_LINK = cn(
  // The 7px of inline padding changes no layout; it only makes the link's own box at least 44px
  // tall on a one-line title (45px at the smallest title, 24px), so the target holds even where
  // the stretched hit area is not counted.
  "py-[7px] underline-offset-[5px] decoration-1 outline-none group-hover/row:underline",
  // The hit area and its focus ring: 4px inside the rules above and below, 12px past the text edges.
  "after:absolute after:-inset-x-3 after:inset-y-1 after:rounded-[12px] after:content-['']",
  "focus-visible:after:outline-2 focus-visible:after:outline-offset-0 focus-visible:after:outline-focus focus-visible:after:outline-solid",
);

export function StudyRow({
  study,
  variant,
  track,
  className,
}: {
  study: CaseStudy;
  variant: "index" | "more";
  track: { event: HomeEvent; location: TrackLocation; props?: Record<string, string> };
  className?: string;
}): React.JSX.Element {
  const index = variant === "index";
  return (
    <li className={cn("group/row relative", className)}>
      <h3 className={cn(index ? homeType.h3 : homeType.h3Small, "text-ink")}>
        <TrackedLink href={`${CASE_STUDIES_PATH}/${study.slug}`} track={track} className={ROW_LINK}>
          {study.card.title}
        </TrackedLink>
      </h3>
      <p className="mt-2 text-[14px] leading-[1.35] text-ink-3">{caseStudyPlaceLine(study)}</p>
      <p className={cn(homeType.body, "mt-4 max-w-[62ch]")}>{study.card.blurb}</p>
      <Facts facts={study.basis} labels={PROOF_BASIS_LABELS} layout="card" className="mt-6" />
      <p aria-hidden className="mt-6 flex items-center gap-2 text-[16px] font-medium leading-[1.2] text-ink">
        {caseStudiesHub.readLink}
        <ArrowRight
          strokeWidth={2}
          className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out motion-safe:group-hover/row:translate-x-0.5"
        />
      </p>
    </li>
  );
}
