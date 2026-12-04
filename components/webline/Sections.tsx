import { ArrowRight, Check, Minus } from "lucide-react";
import { cn } from "@/lib/cn";
import { webline } from "@/config/webline";
import { getProductMeta } from "@/config/products";
import { fill, ledgerItems, type HomePrices } from "@/config/home";
import { portfolioBuilds } from "@/config/site";
import { CASE_STUDIES_PATH } from "@/config/case-studies";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { SectionHead } from "@/components/home/ui/SectionHead";
import { MonoLabel } from "@/components/home/ui/MonoLabel";
import { Money } from "@/components/home/ui/Money";
import { ExternalLink } from "@/components/home/ui/ExternalLink";
import { TrackedLink } from "@/components/home/ui/TrackedLink";
import { Ledger, ledgerSectionClass } from "@/components/home/ui/Ledger";
import { FaqDisclosure } from "@/components/home/ui/FaqDisclosure";
import { homeType } from "@/components/home/ui/type";
import { FoundersCard } from "@/components/home/b/FoundersCard";
import { keepFigures } from "@/components/webline/typeset";

/**
 * The /webline sections between the header and the comparison, and after it
 * (PHASE4_PLAN 3.1), in the Phase 3 world: bone and paper bands that
 * alternate, ink rules, set type and one card style. No motion, no gold
 * beyond focus, inline links and the writing numbers. Every string comes from
 * config/webline.ts or the shared config it names; every price from the
 * products table through `prices`.
 */

/** A list row title: 17px, 600, ink. */
const ROW_TITLE = "text-[17px] font-semibold leading-[1.35] tracking-[-0.005em] text-ink text-balance";
/** A list row body: 16px, ink-2, at most 60ch. */
const ROW_BODY = "mt-1.5 max-w-[60ch] text-[16px] leading-[1.6] text-ink-2 text-pretty";

/* ------------------------------------------------------------------------ */
/* 2. Proof: the ledger, then the builds by name                            */
/* ------------------------------------------------------------------------ */

/**
 * Three ledger figures from config/home.ts, verbatim (each with its source
 * line), then "More builds": the portfolio builds by name only, no number and
 * no result, and the way to the case studies. The ledger cells carry the
 * band's padding, so the builds row carries its own.
 */
export function Proof(): React.JSX.Element {
  const p = webline.proof;
  const items = ledgerItems(p.ledger);
  return (
    <HomeSection id="proof" labelledBy="proof-title" tone="paper" size="ledger" className={ledgerSectionClass(items.length)}>
      <h2 id="proof-title" className="sr-only">
        {p.srHeading}
      </h2>
      <Ledger items={items} />
      <div className="flex flex-col gap-y-1 border-t border-line py-4 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-8 lg:py-5">
        <MonoLabel as="p" className="py-2.5 sm:py-0">
          {p.buildsLabel}
        </MonoLabel>
        <ul role="list" className="flex flex-wrap items-center gap-x-7 text-[16px] leading-[1.6]">
          {portfolioBuilds.map((build) => (
            <li key={build.id}>
              {build.url ? (
                <ExternalLink
                  href={build.url}
                  track={{ event: "cta_click", location: "webline_builds", props: { build: build.id } }}
                  // A name in a row, not a link inside a sentence: it gets the full 44px target.
                  className="min-h-11"
                >
                  {build.name}
                </ExternalLink>
              ) : (
                <span className="inline-flex min-h-11 items-center text-ink-2">{build.name}</span>
              )}
            </li>
          ))}
        </ul>
        <TrackedLink
          href={CASE_STUDIES_PATH}
          track={{ event: "cta_click", location: "webline_case_studies" }}
          className="group inline-flex min-h-11 items-center gap-1 self-start text-[16px] font-medium text-gold-deep underline decoration-current/40 transition-colors duration-150 hover:text-ink hover:decoration-current sm:ml-auto sm:self-auto dark:text-gold"
        >
          <span>{p.caseStudiesLink}</span>
          <ArrowRight
            aria-hidden
            strokeWidth={2}
            className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-0.5"
          />
        </TrackedLink>
      </div>
    </HomeSection>
  );
}

/* ------------------------------------------------------------------------ */
/* 3. What you get                                                          */
/* ------------------------------------------------------------------------ */

/** The ten things Webline includes, as a ruled list: two columns from 768, one under. */
export function Included(): React.JSX.Element {
  const s = webline.stack;
  return (
    <HomeSection id="included" labelledBy="included-title" size="L">
      <SectionHead id="included-title" title={s.heading} intro={keepFigures(s.intro)} />
      <ul role="list" className="grid grid-cols-1 border-t border-line-strong md:grid-cols-2 md:gap-x-6">
        {s.items.map((item) => (
          <li key={item.title} className="border-b border-line py-5">
            <h3 className={ROW_TITLE}>{item.title}</h3>
            <p className={ROW_BODY}>{keepFigures(item.body)}</p>
          </li>
        ))}
      </ul>
    </HomeSection>
  );
}

/* ------------------------------------------------------------------------ */
/* 4. What happens after you pay                                            */
/* ------------------------------------------------------------------------ */

/**
 * Four steps under a 2px ink rule: one row each under 1024, four columns from
 * 1024. From 1024 the steps share a subgrid (label, title, body), so a title
 * that wraps never pushes its body below the others. No day counts.
 */
export function Process(): React.JSX.Element {
  const p = webline.process;
  return (
    <HomeSection id="process" labelledBy="process-title" tone="paper" size="L">
      <SectionHead id="process-title" title={p.heading} layout="stack" />
      <ol role="list" className="grid grid-cols-1 border-t-2 border-ink lg:grid-cols-4 lg:grid-rows-[auto_auto_auto] lg:gap-x-6">
        {p.steps.map((step) => (
          <li
            key={step.title}
            className="border-b border-line py-6 last:border-b-0 lg:row-span-3 lg:grid lg:grid-rows-subgrid lg:border-b-0 lg:pb-0 lg:pt-7"
          >
            <p className={homeType.factLabel}>{step.when}</p>
            <h3 className={cn(homeType.h3Small, "mt-2 text-ink")}>{step.title}</h3>
            <p className={cn(homeType.body, "mt-3")}>{keepFigures(step.body)}</p>
          </li>
        ))}
      </ol>
    </HomeSection>
  );
}

/* ------------------------------------------------------------------------ */
/* 5. Webline Care, and Webline Plus while it is on sale                   */
/* ------------------------------------------------------------------------ */

/**
 * A care plan card: the label as its h3, the live price when there is one,
 * what it covers, then the lead and note. The lead follows the list, so two
 * cards side by side keep their labels, prices and lists on the same lines.
 */
function PlanCard({
  id,
  label,
  lead,
  price,
  priceNote,
  includes,
  note,
  className,
}: {
  id: string;
  label: string;
  lead?: string;
  price: string | null;
  priceNote: string;
  includes: readonly string[];
  note?: string;
  className?: string;
}) {
  return (
    <article aria-labelledby={id} className={cn("flex flex-col rounded-[24px] border border-line-strong bg-surface p-6 lg:p-8", className)}>
      {/* The offer label (a mono label, PHASE3_DESIGN 1.7) is the card's heading, set on the h3 itself so it keeps the label's own line height. */}
      <h3 id={id} className={cn(homeType.mono, "text-ink-3")}>
        {label}
      </h3>
      {price ? (
        <div className="mt-4">
          <p>
            <Money value={price} size="lg" />
          </p>
          <p className={cn(homeType.fine, "mt-2")}>{keepFigures(priceNote)}</p>
        </div>
      ) : null}
      <ul role="list" className="mt-6 divide-y divide-line border-y border-line">
        {includes.map((item) => (
          <li key={item} className="py-2.5 text-[16px] leading-[1.45] text-ink-2 text-pretty">
            {item}
          </li>
        ))}
      </ul>
      {lead || note ? (
        <div className="mt-6 space-y-2">
          {lead ? <p className="text-[16px] leading-[1.55] text-ink-2 text-pretty">{lead}</p> : null}
          {note ? <p className={homeType.fine}>{note}</p> : null}
        </div>
      ) : null}
    </article>
  );
}

/**
 * Webline Care, its price and what it covers, with the one true statement
 * about it. While Webline Plus is on sale (the care levels list it, the same
 * rule as the homepage Plus line) its card sits beside Care's at equal height
 * and the statement follows both as one fine-print paragraph; otherwise Care's
 * card is wider and the statement sits beside it as a ruled list.
 */
export function Care({
  prices,
  trialDays,
}: {
  prices: Pick<HomePrices, "careMonthly" | "plusMonthly" | "plusSetup">;
  trialDays: number;
}): React.JSX.Element {
  const c = webline.care;
  const careIncludes = getProductMeta("webline")?.care?.includes ?? [];
  const plusIncludes = getProductMeta("webline_plus")?.care?.includes ?? [];
  const carePriceNote = fill(c.priceNote, { days: String(trialDays) });
  const care = (
    <PlanCard
      id="care-plan-title"
      label={c.label}
      price={prices.careMonthly}
      priceNote={carePriceNote}
      includes={careIncludes}
      className={prices.plusMonthly ? "lg:col-span-6" : "lg:col-span-7"}
    />
  );

  return (
    <HomeSection id="care" labelledBy="care-title" size="L">
      {/* Stacked, not split: the intro runs eight lines in a four-column split and rose above its own heading. */}
      <SectionHead id="care-title" title={c.heading} intro={c.body} layout="stack" />
      {prices.plusMonthly ? (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {care}
            <PlanCard
              id="plus-plan-title"
              label={c.plus.label}
              lead={c.plus.lead}
              price={prices.plusMonthly}
              priceNote={`${[c.plus.priceNote, prices.plusSetup ? fill(c.plus.setup, { plusSetup: prices.plusSetup }) : null]
                .filter(Boolean)
                .join(", ")}.`}
              includes={plusIncludes}
              note={c.plus.note}
              className="lg:col-span-6"
            />
          </div>
          <p className={cn(homeType.fine, "mt-6 max-w-[65ch]")}>{c.points.join(" ")}</p>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:items-start lg:gap-x-6">
          {care}
          <ul role="list" className="divide-y divide-line border-y border-line lg:col-span-4 lg:col-start-9">
            {c.points.map((point) => (
              <li key={point} className="py-3 text-[16px] leading-[1.5] text-ink-2 text-pretty">
                {point}
              </li>
            ))}
          </ul>
        </div>
      )}
    </HomeSection>
  );
}

/* ------------------------------------------------------------------------ */
/* 7. What we put in writing                                                */
/* ------------------------------------------------------------------------ */

/**
 * Three promises Tekmadev controls, the design approval first, on its real
 * terms (Terms 5A), beside the founders card. `#guarantee`, the old anchor,
 * lands here. 1024 and up: the list in columns 1 to 6, the card in 8 to 12.
 */
export function Writing(): React.JSX.Element {
  const w = webline.writing;
  return (
    <HomeSection id="writing" labelledBy="writing-title" size="M" aliasIds={["guarantee"]}>
      <div className="grid grid-cols-1 gap-y-12 lg:grid-cols-12 lg:items-start lg:gap-x-6">
        <div className="lg:col-span-6">
          <h2 id="writing-title" className={cn(homeType.h2, "text-ink")}>
            {w.heading}
          </h2>
          <ol className="mt-8 divide-y divide-line border-t border-line-strong lg:mt-12">
            {w.items.map((item) => (
              <li key={item.n} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 py-5">
                {/* The list is ordered already; the number is for the eye. 4px sets the 12px digits on the title's cap height. */}
                <span aria-hidden className={cn(homeType.seq, "pt-[4px]")}>
                  {item.n}
                </span>
                <div>
                  <h3 className={ROW_TITLE}>{item.title}</h3>
                  <p className={ROW_BODY}>{keepFigures(item.body)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <FoundersCard />
        </div>
      </div>
    </HomeSection>
  );
}

/* ------------------------------------------------------------------------ */
/* 8. Who it is for                                                         */
/* ------------------------------------------------------------------------ */

/** Two ruled lists, side by side from 768: a Check in ink for a fit, a Minus in ink-3 for what Webline is not. */
export function Fit(): React.JSX.Element {
  const f = webline.fit;
  const lists = [
    { title: f.yes.title, items: f.yes.items, Icon: Check, icon: "text-ink" },
    { title: f.no.title, items: f.no.items, Icon: Minus, icon: "text-ink-3" },
  ] as const;
  return (
    <HomeSection id="fit" labelledBy="fit-title" tone="paper" size="M">
      <h2 id="fit-title" className={cn(homeType.h2, "text-ink")}>
        {f.heading}
      </h2>
      <div className="mt-8 grid grid-cols-1 gap-y-10 md:grid-cols-2 md:gap-x-6 lg:mt-12">
        {lists.map(({ title, items, Icon, icon }) => (
          <div key={title}>
            <h3 className={ROW_TITLE}>{title}</h3>
            <ul role="list" className="mt-4 divide-y divide-line border-y border-line">
              {items.map((item) => (
                <li key={item} className="flex items-start gap-3 py-3 text-[16px] leading-[1.5] text-ink-2 text-pretty">
                  {/* One line tall, so the icon centres on the first line however the item wraps. */}
                  <span aria-hidden className="flex h-[1.5em] shrink-0 items-center">
                    <Icon strokeWidth={2} className={cn("h-4 w-4", icon)} />
                  </span>
                  <span>{keepFigures(item)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </HomeSection>
  );
}

/* ------------------------------------------------------------------------ */
/* 9. FAQ                                                                   */
/* ------------------------------------------------------------------------ */

/**
 * `items` is weblineFaqItems(), the same output the FAQPage JSON-LD is built
 * from, rendered as given, so the page and the markup match character for
 * character. 1024 and up: the h2 in columns 1 to 4, the list in 5 to 12.
 */
export function Faq({ items }: { items: readonly { q: string; a: string }[] }): React.JSX.Element {
  return (
    <HomeSection id="faq" labelledBy="faq-title" size="M">
      <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-6">
        <h2 id="faq-title" className={cn(homeType.h2, "text-ink lg:col-span-4")}>
          {webline.faqs.heading}
        </h2>
        <FaqDisclosure items={items} className="border-t border-line-strong lg:col-span-8 lg:col-start-5" />
      </div>
    </HomeSection>
  );
}
