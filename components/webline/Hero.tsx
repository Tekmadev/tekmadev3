import { cn } from "@/lib/cn";
import { fillWebline, webline, type WeblineMoney } from "@/config/webline";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { ButtonLink } from "@/components/home/ui/ButtonLink";
import { MonoLabel } from "@/components/home/ui/MonoLabel";
import { Money } from "@/components/home/ui/Money";
import { homeType } from "@/components/home/ui/type";
import { CheckoutButton } from "@/components/webline/CheckoutButton";
import { CheckoutNotice } from "@/components/webline/CheckoutNotice";
import { keepFigures } from "@/components/webline/typeset";

/**
 * The /webline header (PHASE4_PLAN 3.1, section 1): the page's h1 and lede,
 * the buy card, and "See what's included". A server component with no motion:
 * everything is painted at once and works without JavaScript (the buy button
 * itself needs it, as every checkout does).
 *
 * One DOM order, h1, lede, card, button, so the keyboard follows the eye at
 * every width. 1024 and up: the text in columns 1 to 7 and the card in 8 to
 * 12, top-aligned with the h1; the third row is flexible, so a card taller
 * than the text never pulls the lede or the button down. Under 1024 the card
 * follows the lede and the button follows the card.
 *
 * Prices come only from `money` (the products table, with CAD). With no price
 * there is no price block, and the button reads "Get Webline"; Webline cannot
 * be bought then, so CheckoutButton shows its "Book a call" fallback.
 */
export function WeblineHero({
  productId,
  purchasable,
  money,
  goLiveSentence,
}: {
  productId: string;
  purchasable: boolean;
  money: WeblineMoney | null;
  /** weblineGoLiveBullet(goLive) from config/home.ts: the card's last bullet and the success notice. */
  goLiveSentence: string;
}): React.JSX.Element {
  const h = webline.hero;
  const notice = webline.checkoutNotice;
  return (
    <HomeSection id="top" labelledBy="top-title" size="top">
      <CheckoutNotice
        productId={productId}
        successText={keepFigures(notice.success.replaceAll("{goLive}", goLiveSentence))}
        cancelledText={notice.cancelled}
      />
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_auto_1fr] lg:gap-x-6">
        <h1 id="top-title" className={cn(homeType.pageH1, "text-ink lg:col-span-7 lg:row-start-1")}>
          {h.title}
        </h1>
        <p className={cn(homeType.lede, "mt-6 max-w-[34em] lg:col-span-7 lg:row-start-2 lg:mt-7")}>{h.lede}</p>
        <BuyCard
          productId={productId}
          purchasable={purchasable}
          money={money}
          goLiveSentence={goLiveSentence}
          className="mt-8 lg:col-span-5 lg:col-start-8 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:self-start"
        />
        <div className="mt-6 lg:col-span-7 lg:row-start-3 lg:mt-10">
          <ButtonLink href="#included" variant="secondary" size="md">
            {h.included}
          </ButtonLink>
        </div>
      </div>
    </HomeSection>
  );
}

/**
 * The offer as one card: the label, the live price and what follows it, five
 * ruled bullets (the go-live one last), the buy button across the card and two
 * fine-print lines. `#webline-buy` is what the phone buy bar watches.
 */
function BuyCard({
  productId,
  purchasable,
  money,
  goLiveSentence,
  className,
}: {
  productId: string;
  purchasable: boolean;
  money: WeblineMoney | null;
  goLiveSentence: string;
  className?: string;
}) {
  const h = webline.hero;
  const bullets = [...h.bullets, goLiveSentence];
  return (
    <article
      aria-labelledby="webline-card-label"
      className={cn("rounded-[24px] border border-line-strong bg-surface p-6 lg:p-8", className)}
    >
      <MonoLabel as="p" id="webline-card-label">
        {h.cardLabel}
      </MonoLabel>
      {money ? (
        <div className="mt-4">
          <p>
            <Money value={money.price} size="lg" />
          </p>
          <p className={cn(homeType.fine, "mt-2")}>{keepFigures(money.monthly ? fillWebline(h.once, money) : h.onceNoCare)}</p>
        </div>
      ) : null}
      <ul role="list" className="mt-6 divide-y divide-line border-y border-line">
        {bullets.map((b) => (
          <li key={b} className="py-2.5 text-[16px] leading-[1.45] text-ink-2 text-pretty">
            {keepFigures(b)}
          </li>
        ))}
      </ul>
      <div id="webline-buy" className="mt-6">
        <CheckoutButton
          productId={productId}
          purchasable={purchasable}
          variant="ink"
          size="pillLg"
          location="hero"
          wrapperClassName="flex w-full flex-col gap-2"
          className="w-full"
        >
          {money ? fillWebline(h.ctaWithPrice, money) : h.cta}
        </CheckoutButton>
      </div>
      <div className="mt-4 space-y-1">
        {h.fine.map((line) => (
          <p key={line} className={homeType.fine}>
            {line}
          </p>
        ))}
      </div>
    </article>
  );
}
