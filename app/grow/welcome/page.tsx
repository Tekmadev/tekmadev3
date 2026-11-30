import type { Metadata } from "next";
import { fill, NO_PRICES, type HomePrices } from "@/config/home";
import { business } from "@/config/site";
import { WEBLINE_ID } from "@/config/webline";
import { CALL_MINUTES, growWelcome, isGrowPath, pathOrder, type GrowOffer, type GrowPath } from "@/config/grow";
import { getDisplayProduct } from "@/lib/products-data";
import { cn } from "@/lib/cn";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { SectionHead } from "@/components/home/ui/SectionHead";
import { MonoLabel } from "@/components/home/ui/MonoLabel";
import { ButtonLink } from "@/components/home/ui/ButtonLink";
import { LocalLink } from "@/components/home/ui/LocalLink";
import { getHomePrices } from "@/components/home/ui/prices";
import { homeType } from "@/components/home/ui/type";
import { FoundersCard } from "@/components/home/b/FoundersCard";
import { GrowResults } from "@/components/grow/GrowResults";
import { WelcomeBooking, WelcomeGreeting, WelcomeLink } from "@/components/grow/WelcomeClient";

/**
 * Where /grow sends people after the form (Tekmadev 3.5, PHASE4_PLAN.md
 * 3.5.2): what fits their answers, led by that offer (?for=growth|webline|custom,
 * never anything personal in the address), the results, and the calendar.
 * Its close is the booking section, so it has no closing band.
 *
 * Dynamic: it reads the query and the live Webline price on every request, so
 * a price change in the admin shows here at once. A new lead lands here, so a
 * failed price read never fails the page: the Webline card drops its price line.
 */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: growWelcome.meta.title,
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  alternates: { canonical: undefined },
};

/**
 * "$997 CAD, one payment. Then $77 CAD a month for hosting and care, starting
 * 30 days after you buy." Only with a printed price from the products table
 * (CAD in every price, PLAN 3.6); no care price, the first sentence alone; no
 * Webline price, no line at all. Never a number from code.
 */
function weblinePriceLine(offer: GrowOffer, prices: HomePrices, days: number): string | undefined {
  if (!prices.weblinePrice) return undefined;
  if (prices.careMonthly && offer.priceLine) {
    return fill(offer.priceLine, { price: prices.weblinePrice, monthly: prices.careMonthly, days: String(days) });
  }
  return offer.priceLineNoCare ? fill(offer.priceLineNoCare, { price: prices.weblinePrice }) : undefined;
}

export default async function GrowWelcome({ searchParams }: { searchParams: Promise<{ for?: string }> }) {
  const { for: requested } = await searchParams;
  const first: GrowPath = isGrowPath(requested) ? requested : "growth";
  const order = pathOrder(first);

  // HomePrices carries no care start delay, so the products row gives {days}.
  const [prices, product] = await Promise.all([
    getHomePrices().catch(() => NO_PRICES),
    getDisplayProduct(WEBLINE_ID).catch(() => null),
  ]);
  const days = product?.monthly?.trialDays ?? 30;
  const offers = growWelcome.offers;
  const priceLines: Partial<Record<GrowPath, string>> = { webline: weblinePriceLine(offers.webline, prices, days) };
  const call = fill(growWelcome.actions.call, { phone: business.phone.display });

  return (
    <>
      {/* 1. You're in */}
      <HomeSection id="welcome" labelledBy="welcome-title" size="top" className="pt-12 md:pt-14 lg:pt-16">
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
          <div className="lg:col-span-9">
            <h1 id="welcome-title" className={cn(homeType.pageH1, "text-ink")}>
              {growWelcome.h1}
            </h1>
            <p className={cn(homeType.lede, "mt-6 max-w-[34em] lg:mt-7")}>
              <WelcomeGreeting /> {growWelcome.lede}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:mt-10">
              <ButtonLink
                href="#book"
                size="lg"
                icon="arrow"
                track={{ event: "book_call_click", location: "welcome_hero" }}
                className="w-full sm:w-auto"
              >
                {growWelcome.actions.book}
              </ButtonLink>
              <ButtonLink
                href={`tel:${business.phone.tel}`}
                variant="secondary"
                size="lg"
                track={{ event: "phone_click", location: "welcome_hero" }}
                className="w-full tabular-nums sm:w-auto"
              >
                {call}
              </ButtonLink>
            </div>
          </div>
        </div>
      </HomeSection>

      {/* 2. What fits, led by their answers. Only the first card gets the filled button. */}
      <HomeSection id="offers" labelledBy="offers-title" tone="paper" size="L">
        <SectionHead id="offers-title" title={growWelcome.offersHeading} layout="stack" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:grid-rows-[auto_auto_1fr_auto] lg:gap-x-6 lg:gap-y-0">
          {order.map((path, i) => (
            <OfferCard key={path} path={path} offer={offers[path]} best={i === 0} priceLine={priceLines[path]} />
          ))}
        </div>
      </HomeSection>

      {/* 3. The results. */}
      <GrowResults tone="bone" />

      {/* 4. The step that matters, beside the people it is with ("the people who would build it").
          DOM order: the words, the calendar, then the founders card, so on a phone the calendar
          comes straight after the words. Under 1024 the calendar spans the container, as it does in
          the homepage's booking band. From 1024 the card sits under the words on the left and the
          calendar takes the homepage band's six columns on the right. */}
      <HomeSection id="book" labelledBy="book-title" tone="paper" size="L">
        <div className="grid grid-cols-1 gap-y-12 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-6 lg:gap-y-0">
          <div className="lg:col-span-5 lg:row-start-1">
            <h2 id="book-title" className={cn(homeType.h2, "text-ink")}>
              {growWelcome.book.heading}
            </h2>
            <p className={cn(homeType.intro, "mt-5 max-w-[34em] lg:mt-6")}>
              {fill(growWelcome.book.body, { minutes: String(CALL_MINUTES) })}
            </p>
            <ul role="list" className="mt-8 divide-y divide-line border-y border-line">
              {growWelcome.book.points.map((point) => (
                <li key={point} className="py-3 text-[16px] leading-[1.5] text-ink-2 text-pretty">
                  {point}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-[16px] leading-[1.5] text-ink-2">
              <PhoneLine />
            </p>
          </div>
          <div className="w-full lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:self-start">
            <WelcomeBooking />
          </div>
          <div className="lg:col-span-5 lg:row-start-2 lg:mt-10 lg:self-start">
            <FoundersCard />
          </div>
        </div>
      </HomeSection>
    </>
  );
}

/** "Rather call? 1-866-966-1988", the number a tracked tel: link. */
function PhoneLine() {
  const [lead] = growWelcome.book.phone.split("{phone}");
  return (
    <>
      {lead}
      <LocalLink
        href={`tel:${business.phone.tel}`}
        track={{ event: "phone_click", location: "welcome_book" }}
        className="-my-2.5 inline-flex min-h-11 items-center whitespace-nowrap font-medium tabular-nums text-gold-deep underline decoration-current/40 underline-offset-[3px] transition-colors duration-150 hover:text-ink hover:decoration-current dark:text-gold"
      >
        {business.phone.display}
      </LocalLink>
    </>
  );
}

/**
 * Where each part sits, as on the homepage's "Where to start" cards
 * (components/home/WhereToStart.tsx). 768 to 1023: two columns inside the
 * card (the offer and its buttons left, the points right). From 1024 the three
 * cards share one subgrid of four rows: the label row, the title, the body,
 * the buttons. The label row is a row of its own because only the first card
 * carries "Best fit for you", which can wrap under its label: on a shared row
 * the three titles still start on one line. No row gaps from 1024; the
 * margins below space the rows, so the label sits 12px over its title.
 */
const PLACE = {
  head: "md:col-start-1 md:row-start-1 lg:contents",
  label: "lg:row-start-1",
  title: "lg:row-start-2",
  body: "flex flex-col gap-6 md:contents lg:col-start-1 lg:row-start-3 lg:mt-5 lg:flex lg:gap-5",
  lead: "md:col-start-1 md:row-start-2",
  features: "md:col-start-2 md:row-span-3 md:row-start-1",
  // From 1024 the buttons share the subgrid's last row and start at its top, so the three
  // buttons line up whether or not a card has a second link under its button.
  cta: "mt-auto md:col-start-1 md:row-start-3 lg:row-start-4 lg:mt-5",
} as const;

/** A link that stays on the page or goes to the booking section is a booking click; the rest are cta clicks. */
function eventFor(href: string): "book_call_click" | "cta_click" {
  return href === "#book" ? "book_call_click" : "cta_click";
}

const TEXT_LINK =
  "-mx-2 inline-flex min-h-11 items-center rounded-[12px] px-2 text-[15px] font-medium text-ink-2 underline decoration-ink/30 underline-offset-[3px] transition-colors duration-150 hover:text-ink hover:decoration-ink";

function OfferCard({
  path,
  offer,
  best,
  priceLine,
}: {
  path: GrowPath;
  offer: GrowOffer;
  best: boolean;
  priceLine?: string;
}) {
  const titleId = `offer-${path}-title`;
  // The Grow card always carries the gold edge and label (PHASE3_DESIGN.md 1.3, job 4), wherever it sits.
  const grow = path === "growth";
  const fine = offer.note ?? priceLine;
  return (
    <article
      aria-labelledby={titleId}
      className={cn(
        "flex flex-col gap-6 rounded-[24px] border bg-surface p-6 sm:p-8",
        "md:grid md:grid-cols-2 md:grid-rows-[auto_auto_1fr] md:gap-x-10",
        "lg:row-span-4 lg:grid-cols-1 lg:grid-rows-subgrid lg:gap-x-0 lg:gap-y-0",
        grow ? "border-gold-mid dark:border-gold-mid/60" : "border-line-strong",
      )}
    >
      <div className={PLACE.head}>
        {/* "Best fit for you" sits on the label's row, right side (PHASE4_PLAN A9 point 4). Beside
            "Webline" or "Custom work" it fits at every width. Beside the Grow label it misses by a
            few pixels at best (measured at 390, 768, 1024 and 1440), so when Grow is the best fit
            it wraps to its own line under the label, 6px down and left-aligned, 12px above the
            title. That is accepted (an option the design review gave) rather than moving it to the
            button row, which would drop the first card's button below the other two from 1024.
            One line tall (leading-none), so beside a label it neither deepens the row nor pushes
            the label off the line the other cards' labels sit on. */}
        <div className={cn(PLACE.label, "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1.5")}>
          <MonoLabel as="p" tone={grow ? "gold" : "muted"}>
            {offer.label}
          </MonoLabel>
          {best ? <p className="text-[14px] leading-none text-ink-2">{growWelcome.bestFit}</p> : null}
        </div>
        <h3 id={titleId} className={cn(homeType.h3, PLACE.title, "mt-3 text-ink")}>
          {offer.title}
        </h3>
      </div>
      <div className={PLACE.body}>
        <p className={cn(PLACE.lead, "text-[16px] leading-[1.55] text-ink-2 text-pretty")}>{offer.lead}</p>
        <div className={PLACE.features}>
          <ul role="list" className="divide-y divide-line border-y border-line">
            {offer.points.map((point) => (
              <li key={point} className="py-2.5 text-[16px] leading-[1.45] text-ink-2 text-pretty">
                {point}
              </li>
            ))}
          </ul>
          {fine ? <p className={cn(homeType.fine, "mt-4")}>{fine}</p> : null}
          {offer.proof ? (
            <p className="mt-4 border-t border-line pt-4 text-[15px] leading-[1.5] text-ink-2 text-pretty">{offer.proof}</p>
          ) : null}
        </div>
      </div>
      <div className={cn(PLACE.cta, "flex flex-col items-start gap-2")}>
        <ButtonLink
          href={offer.cta.href}
          variant={best ? "primary" : "secondary"}
          icon="arrow"
          track={{ event: eventFor(offer.cta.href), location: "welcome_offer", props: { path } }}
          className="w-full sm:w-auto sm:min-w-60 md:w-full"
        >
          {offer.cta.label}
        </ButtonLink>
        {offer.secondary ? (
          <WelcomeLink
            href={offer.secondary.href}
            track={{ event: eventFor(offer.secondary.href), location: "welcome_offer", props: { path } }}
            className={TEXT_LINK}
          >
            {offer.secondary.label}
          </WelcomeLink>
        ) : null}
      </div>
    </article>
  );
}
