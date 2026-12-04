import { ArrowUpRight } from "lucide-react";
import type { ResultCopy, ResultFacts, ResultVideo } from "@/config/home";
import { cn } from "@/lib/cn";
import { homeType } from "@/components/home/ui/type";
import { TrackedLink } from "@/components/home/ui/TrackedLink";

/**
 * The result cards (PHASE3_DESIGN.md 2.6, 5.4). Pure server components with
 * plain props: Results.tsx feeds them from config/home.ts. Every card shows
 * the three facts spec section 6 asks for (what we built, what the owner did
 * himself, the relationship), at the same size as the claim, never in a
 * footnote.
 */

const CARD = "rounded-[24px] border border-line-strong bg-surface";

/* ---------- the three facts ---------- */

type FactsLayout = "feature" | "card";

/**
 * Under 640, both layouts are ledger rows: label left, value right, a rule on
 * top of each row. From 640 they become a strip of three cells under one rule,
 * label above value. The feature card (KeyFoby) goes back to rows from 1024,
 * where its facts have a column of their own beside the title.
 */
const DL: Record<FactsLayout, string> = {
  feature: "sm:grid sm:grid-cols-3 sm:gap-x-6 sm:border-t sm:border-line lg:block lg:border-t-0",
  card: "sm:grid sm:grid-cols-3 sm:gap-x-5 sm:border-t sm:border-line",
};

const ROW: Record<FactsLayout, string> = {
  feature:
    "flex items-baseline justify-between gap-x-6 border-t border-line py-3 sm:block sm:border-t-0 sm:pb-0 sm:pt-3.5 lg:flex lg:border-t lg:py-3.5",
  card: "flex items-baseline justify-between gap-x-6 border-t border-line py-3 sm:block sm:border-t-0 sm:pb-0 sm:pt-3.5",
};

const VALUE: Record<FactsLayout, string> = {
  feature: "text-right sm:mt-1 sm:text-left lg:mt-0 lg:text-right",
  card: "text-right sm:mt-1 sm:text-left",
};

export function Facts({
  facts,
  labels,
  layout,
  className,
}: {
  facts: ResultFacts;
  labels: ResultFacts;
  layout: FactsLayout;
  className?: string;
}): React.JSX.Element {
  const rows: [string, string][] = [
    [labels.built, facts.built],
    [labels.ownerDid, facts.ownerDid],
    [labels.relationship, facts.relationship],
  ];
  return (
    <dl className={cn(DL[layout], className)}>
      {rows.map(([label, value]) => (
        <div key={label} className={ROW[layout]}>
          <dt className={cn(homeType.factLabel, "shrink-0")}>{label}</dt>
          <dd className={cn(homeType.factValue, "text-pretty", VALUE[layout])}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ---------- KeyFoby, full width ---------- */

/** 30px on phones, 40px from 1024: a complete, typeset entry when there is no video beside it. */
const FEATURE_TITLE = "text-[30px] font-bold leading-[1.05] tracking-[-0.035em] text-ink text-balance lg:text-[40px]";

/**
 * The full-width result. With no video it is a typeset entry: the title large
 * in internal columns 1 to 7, the facts as a ruled table in 8 to 12, its top
 * rule on the title's first line. With `video` set (config/home.ts
 * results.keyfoby.video) the 16:9 player takes columns 1 to 7 and the text
 * moves to 8 to 12 at the regular h3 size; under 1024 the player leads.
 *
 * The player never starts on its own: controls, preload="none", a poster and
 * English captions, no autoplay, no loop, no muted autoplay.
 */
export function FeatureResultCard({
  copy,
  video,
  labels,
  titleHref,
}: {
  copy: ResultCopy;
  video: ResultVideo | null;
  labels: ResultFacts;
  /** A published case study for this result (KeyFoby's since Phase 4). Omit it where the page has no exits, such as /grow. */
  titleHref?: string;
}): React.JSX.Element {
  const titleId = `${copy.id}-title`;
  return (
    <article id={copy.id} aria-labelledby={titleId} className={cn(CARD, "p-6 sm:p-8 lg:p-10")}>
      <div className="grid grid-cols-1 gap-y-7 lg:grid-cols-12 lg:gap-x-6">
        <div className={video ? "lg:col-span-5 lg:col-start-8 lg:row-start-1" : "lg:col-span-7"}>
          <h3 id={titleId} className={video ? cn(homeType.h3, "text-ink") : FEATURE_TITLE}>
            {titleHref ? (
              <TitleLink title={copy.title} href={titleHref} location={`results_${copy.id}`} iconSize={video ? "0.8em" : "0.6em"} />
            ) : (
              copy.title
            )}
          </h3>
          <p className={cn(homeType.body, "mt-4 max-w-[62ch] lg:max-w-[60ch]")}>{copy.body}</p>
          {video ? <Facts facts={copy.facts} labels={labels} layout="feature" className="mt-7" /> : null}
        </div>
        {video ? (
          <div className="order-first lg:order-none lg:col-span-7 lg:col-start-1 lg:row-start-1">
            <video
              className="block aspect-video w-full rounded-[16px] bg-bg-3 object-cover"
              src={video.src}
              poster={video.poster}
              controls
              preload="none"
              playsInline
              aria-label={video.title}
            >
              <track kind="captions" srcLang="en" label="English" src={video.captions} default />
            </video>
          </div>
        ) : (
          <Facts facts={copy.facts} labels={labels} layout="feature" className="lg:col-span-5 lg:col-start-8 lg:mt-1" />
        )}
      </div>
    </article>
  );
}

/* ---------- Fixible and Stoneworks, side by side ---------- */

/**
 * A title that links to its case study, the arrow kept on the last word's
 * line. `iconSize` is relative to the title (smaller on the 40px title).
 */
function TitleLink({
  title,
  href,
  location,
  iconSize = "0.8em",
}: {
  title: string;
  href: string;
  location: string;
  iconSize?: "0.8em" | "0.6em";
}) {
  const cut = title.lastIndexOf(" ");
  const head = cut > 0 ? title.slice(0, cut + 1) : "";
  const tail = cut > 0 ? title.slice(cut + 1) : title;
  return (
    <TrackedLink
      href={href}
      track={{ event: "cta_click", location }}
      // One box around the whole title, so a title that wraps gets one clean focus ring instead
      // of a ring traced line by line. The 9px padding lifts a one-line title (a 26px line at
      // 768) to a 44px target; the equal negative margin keeps the layout exactly where it was.
      className="group/title -my-[9px] inline-block rounded-[6px] py-[9px] decoration-1 underline-offset-[5px] outline-offset-4 hover:underline"
    >
      {head}
      <span className="whitespace-nowrap">
        {tail}
        <ArrowUpRight
          aria-hidden
          strokeWidth={2}
          className={cn(
            "ml-1 inline-block align-[-0.06em] text-ink-3 transition-[translate,color] duration-150 ease-out group-hover/title:text-ink motion-safe:group-hover/title:-translate-y-0.5 motion-safe:group-hover/title:translate-x-0.5",
            iconSize === "0.6em" ? "size-[0.6em]" : "size-[0.8em]",
          )}
        />
      </span>
    </TrackedLink>
  );
}

/**
 * Fixible and Stoneworks. From 1024 the pair shares a subgrid of three rows
 * (title, body, facts; Results.tsx sets the rows), so the titles, the bodies
 * and the facts strips each start on one line across both cards. Under 1024
 * the facts sit at the foot of each card. `titleHref` links the title to a
 * published case study; `after` sits at the end of the body (the Stoneworks
 * quote placeholder).
 */
export function ResultCard({
  copy,
  labels,
  titleHref,
  after,
}: {
  copy: ResultCopy;
  labels: ResultFacts;
  titleHref?: string;
  after?: React.ReactNode;
}): React.JSX.Element {
  const titleId = `${copy.id}-title`;
  return (
    <article
      id={copy.id}
      aria-labelledby={titleId}
      className={cn(CARD, "flex flex-col p-6 sm:p-8 lg:row-span-3 lg:grid lg:grid-rows-subgrid")}
    >
      <h3 id={titleId} className={cn(homeType.h3Small, "text-ink")}>
        {titleHref ? <TitleLink title={copy.title} href={titleHref} location={`results_${copy.id}`} /> : copy.title}
      </h3>
      <p className={cn(homeType.body, "mt-4")}>
        {copy.body}
        {after ? <> {after}</> : null}
      </p>
      {/* At the foot of the card on its own; from 1024 at the top of the shared facts row, so both rules align. */}
      <div className="mt-auto pt-7 lg:mt-0">
        <Facts facts={copy.facts} labels={labels} layout="card" />
      </div>
    </article>
  );
}
