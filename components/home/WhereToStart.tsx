import {
  aliasesFor,
  anchors,
  goLive,
  plusLine,
  start,
  weblineGoLiveBullet,
  weblineOnceLine,
  type HomePrices,
} from "@/config/home";
import { cn } from "@/lib/cn";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { SectionHead } from "@/components/home/ui/SectionHead";
import { MonoLabel } from "@/components/home/ui/MonoLabel";
import { Money } from "@/components/home/ui/Money";
import { ButtonLink, type TrackSpec } from "@/components/home/ui/ButtonLink";
import type { ButtonVariant } from "@/components/home/ui/button-styles";
import { homeType } from "@/components/home/ui/type";

/**
 * Where to start (PHASE3_DESIGN.md 2.7, 5.4): Webline with its live price,
 * Convert and Grow "priced on a call", then one line each for Pilot and Scale.
 *
 * Prices come only from the `prices` prop (the products table, formatted with
 * CAD). A missing price drops its clause: no Webline price, no price block;
 * no care price, the "monthly plan" wording; Plus not on sale, no Plus line.
 * Nothing here prints a number from code, links to /start, or offers a
 * payment plan. "Get Webline" goes to the sales page, never to a checkout.
 *
 * From 1024 the three cards share one subgrid of three rows, and only the rows
 * a visitor compares line up: the label and title, and the button. Between
 * them each card's price or fit line flows straight into its own features
 * (and the note that qualifies them), so no card carries an empty band sized
 * by another card's price block or a longer title. Without subgrid each card
 * is a plain column with its button at the foot.
 *
 * Under 1024 the cards stack. From 768 each one uses the width: the offer
 * (label, title, price or fit line, button) on the left, the features on the
 * right. Under 768, one column.
 */

/**
 * Where each part sits. 768 to 1023: two columns inside the card (the body
 * wrapper steps aside with display: contents, so its lead and features are
 * placed on their own). From 1024: the head, the body and the button on the
 * three shared rows.
 */
const PLACE = {
  head: "md:col-start-1 md:row-start-1",
  body: "flex flex-col gap-6 md:contents lg:col-start-1 lg:row-start-2 lg:flex lg:gap-5",
  lead: "md:col-start-1 md:row-start-2",
  features: "md:col-start-2 md:row-span-3 md:row-start-1",
  cta: "mt-auto md:col-start-1 md:row-start-3 lg:row-start-3",
} as const;

type Offer = {
  id: "webline" | "convert" | "grow";
  label: string;
  title: string;
  lead: React.ReactNode;
  features: readonly string[];
  note: string | null;
  cta: { label: string; href: string; variant: ButtonVariant; track: TrackSpec };
  /** Grow, the full system: the gold border and label. */
  featured?: boolean;
};

function OfferCard({ offer }: { offer: Offer }) {
  const titleId = `start-${offer.id}-title`;
  return (
    <article
      aria-labelledby={titleId}
      className={cn(
        "flex flex-col gap-6 rounded-[24px] border bg-surface p-6 sm:p-8",
        "md:grid md:grid-cols-2 md:grid-rows-[auto_auto_1fr] md:gap-x-10",
        "lg:row-span-3 lg:grid-cols-1 lg:grid-rows-subgrid lg:gap-x-0 lg:gap-y-5",
        offer.featured ? "border-gold-mid dark:border-gold-mid/60" : "border-line-strong",
      )}
    >
      <div className={PLACE.head}>
        <MonoLabel as="p" tone={offer.featured ? "gold" : "muted"}>
          {offer.label}
        </MonoLabel>
        <h3 id={titleId} className={cn(homeType.h3, "mt-3 text-ink")}>
          {offer.title}
        </h3>
      </div>
      <div className={PLACE.body}>
        {offer.lead ? <div className={PLACE.lead}>{offer.lead}</div> : null}
        <div className={PLACE.features}>
          <ul role="list" className="divide-y divide-line border-y border-line">
            {offer.features.map((f) => (
              <li key={f} className="py-2.5 text-[16px] leading-[1.45] text-ink-2 text-pretty">
                {f}
              </li>
            ))}
          </ul>
          {offer.note ? <p className={cn(homeType.fine, "mt-4")}>{offer.note}</p> : null}
        </div>
      </div>
      <div className={PLACE.cta}>
        {/* Full width for a thumb on phones and in a column; its own width on a wide single card. */}
        <ButtonLink
          href={offer.cta.href}
          variant={offer.cta.variant}
          icon="arrow"
          track={offer.cta.track}
          className="w-full sm:w-auto sm:min-w-60 md:w-full"
        >
          {offer.cta.label}
        </ButtonLink>
      </div>
    </article>
  );
}

/** "$997 CAD" large, then "once, then $77 CAD a month for care" under it. Only ever called with a printed price. */
function WeblinePrice({ price, prices }: { price: string; prices: HomePrices }) {
  return (
    <>
      <p>
        <Money value={price} size="lg" />
      </p>
      <p className={cn(homeType.fine, "mt-2")}>{weblineOnceLine(prices)}</p>
    </>
  );
}

function FitLine({ text }: { text: string }) {
  return <p className="text-[16px] leading-[1.55] text-ink-2 text-pretty">{text}</p>;
}

export function WhereToStart({ prices }: { prices: HomePrices }): React.JSX.Element {
  const { webline, convert, grow, pilot, scale } = start;
  const offers: Offer[] = [
    {
      id: "webline",
      label: webline.label,
      title: webline.title,
      lead: prices.weblinePrice ? <WeblinePrice price={prices.weblinePrice} prices={prices} /> : null,
      features: [...webline.bullets, weblineGoLiveBullet(goLive)],
      note: plusLine(prices),
      cta: {
        label: webline.cta.label,
        href: webline.cta.href,
        variant: "secondary",
        track: { event: "cta_click", location: "start_webline" },
      },
    },
    {
      id: "convert",
      label: convert.label,
      title: convert.title,
      lead: <FitLine text={convert.fit} />,
      features: convert.bullets,
      note: null,
      cta: {
        label: convert.cta.label,
        href: convert.cta.href,
        variant: "secondary",
        track: { event: "book_call_click", location: "start_convert" },
      },
    },
    {
      id: "grow",
      label: grow.label,
      title: grow.title,
      lead: <FitLine text={grow.fit} />,
      features: grow.bullets,
      note: grow.note,
      // The only filled button in the section.
      cta: {
        label: grow.cta.label,
        href: grow.cta.href,
        variant: "primary",
        track: { event: "book_call_click", location: "start_grow" },
      },
      featured: true,
    },
  ];

  return (
    <HomeSection id={anchors.start} labelledBy="start-title" size="L" aliasIds={aliasesFor(anchors.start)}>
      <SectionHead id="start-title" title={start.heading} intro={start.intro} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:grid-rows-[auto_1fr_auto] lg:gap-x-6 lg:gap-y-5">
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </div>

      <div className="mt-12 grid grid-cols-1 gap-y-4 border-t border-line-strong pt-6 lg:mt-14 lg:grid-cols-2 lg:gap-x-6">
        {[pilot, scale].map((line) => (
          <p key={line.lead} className="max-w-[60ch] text-[16px] leading-[1.6] text-ink-2 text-pretty">
            <strong className="font-semibold text-ink">{line.lead}</strong> {line.body}
          </p>
        ))}
      </div>
    </HomeSection>
  );
}
