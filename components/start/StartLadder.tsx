"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  Globe,
  Info,
  Minus,
  Tag,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { INSTALL_NAME, PROMO } from "@/config/pricing";
import type { DisplayTier } from "@/lib/pricing-data";
import type { DisplayProduct } from "@/lib/products-data";
import { attributionProps, getAttribution } from "@/lib/attribution";
import { captureEvent } from "@/lib/analytics";
import { getMetaContextId, trackMeta } from "@/lib/meta-pixel";
import { formatMoney } from "@/lib/money";
import { BlackHole } from "@/components/BlackHole";

/**
 * The /start ladder (Tekmadev 3.5 Phase 2, docs/3.5/PHASE2_DESIGN.md section 9):
 * Pilot, Convert and Grow side by side, then Scale as a row of its own.
 *
 * On wide screens every card is a subgrid of the same four rows (heading,
 * price, button, then the rest: the fee details and the lists), so prices and
 * buttons line up across the cards however long each card's copy runs.
 * Opening a card's details only lengthens the end of the cards, never the
 * space between a button and its list. No entrance animation: the offer is
 * readable the moment the page paints.
 *
 * A deal link (?deal=) is for Convert and Grow only, and it waives the very
 * fee the Pilot's credit comes off, so the Pilot card and the lede's Pilot
 * sentence are left out under a deal.
 */

const BOOK_HREF = "/#book";

const COPY = {
  h1: "Start with the leads you already get, then bring in more.",
  lede: "Convert answers, follows up and books every lead that already reaches you. Grow does the same and brings in new leads through Google and AI search, ads we build and run, and landing pages. If you want to see it work first, run a 21-day Pilot on your own leads.",
  ledeNoPilot:
    "Convert answers, follows up and books every lead that already reaches you. Grow does the same and brings in new leads through Google and AI search, ads we build and run, and landing pages.",
  dealLead: "Startup deal applied.",
  successPilot:
    "You're in. Your client portal invite is on its way to your inbox, so give it a few minutes. Set your password, then book your kickoff call.",
  success:
    "You're in. Your client portal invite is on its way to your inbox, so give it a few minutes. Set your password and your onboarding starts today.",
  cancelled: "Checkout cancelled. No charge was made. Pick a plan whenever you are ready.",
  error: "Something went wrong. Please book a call.",
  network: "Network error. Please try again or book a call.",
  loading: "Starting checkout",
  bookCall: "Book a call",
  pilotOnePayment: "One payment.",
  pilotCreditHeading: "Credited toward setup",
  pilotCreditText: `Move to Convert or Grow and what you paid for the Pilot comes off the ${INSTALL_NAME}. The credit is applied when you upgrade from your client portal.`,
  pilotCta: "Start the Pilot",
  pricedOnCall: "Priced on a call",
  installWaived: `${INSTALL_NAME} waived`,
  installCovers: `What your ${INSTALL_NAME} covers`,
  onlyOnGrow: "Only on Grow",
  scopedOnCall: "Scoped on a call",
  footnote:
    "A short call confirms fit before kickoff. Convert and Grow are month to month, with 30 days' written notice. You keep your domain, your website content, your ad accounts and your customer data. Prices are in Canadian dollars, and sales tax is added where it applies.",
} as const;

/** Whole dollars with the currency code, e.g. "$2,997 CAD": every price a visitor reads says CAD (3.5). */
function money(cents: number, currency: string) {
  return formatMoney(cents, currency, { cents: false, code: true });
}

/** "$1,497 CAD" as its figure and its code, so the figure can be set large and the code small. */
function splitCode(text: string): { figure: string; code: string } {
  const at = text.lastIndexOf(" ");
  return at < 0 ? { figure: text, code: "" } : { figure: text.slice(0, at), code: text.slice(at + 1) };
}

function setupLine(tier: DisplayTier, trialDays: number): string | null {
  if (!tier.setupAmount || tier.setupAmount <= 0) return null;
  return `${money(tier.setupAmount, tier.currency)} one-time ${INSTALL_NAME}. The monthly starts ${trialDays} days later.`;
}

type Target = { tier: string } | { product: "pilot" };
type Banner = { kind: "success" | "cancelled" | "error"; text: string } | null;

export function StartLadder({
  tiers,
  pilot,
  deal,
  dealInfo,
  trialDays,
}: {
  tiers: DisplayTier[];
  pilot: DisplayProduct | null;
  deal: string | null;
  dealInfo: string | null;
  trialDays: number;
}) {
  const [loading, setLoading] = useState<string | null>(null);
  const [banner, setBanner] = useState<Banner>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const dealActive = Boolean(deal);
  const showPilot = Boolean(pilot?.inDb) && !dealActive;
  const ladder = tiers.filter((t) => t.cta.type === "checkout");
  const scale = tiers.find((t) => t.cta.type === "contact") ?? null;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("checkout");
    if (status === "success") {
      setBanner({
        kind: "success",
        text: params.get("offer") === "pilot" ? COPY.successPilot : COPY.success,
      });
      captureEvent("checkout_success", attributionProps(getAttribution()));
    } else if (status === "cancelled") {
      setBanner({ kind: "cancelled", text: COPY.cancelled });
    }

    // Back from Stripe restores this page from the back-forward cache with the
    // button still spinning. Put it back to its resting state.
    function onPageShow(e: PageTransitionEvent) {
      if (e.persisted) setLoading(null);
    }
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // An error appears in the status region above the cards. On a phone the
  // button that caused it can sit far below, so bring the message into view.
  useEffect(() => {
    if (banner?.kind !== "error") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    statusRef.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  }, [banner]);

  async function startCheckout(target: Target) {
    if (loading) return;
    const id = "tier" in target ? target.tier : target.product;
    setLoading(id);
    setBanner(null);

    const attribution = attributionProps(getAttribution());
    // With advertising consent, the ad context id travels into Stripe metadata
    // so the webhook can report the purchase to Meta. Absent otherwise.
    const mctx = getMetaContextId();
    const checkoutAttribution = mctx ? { ...attribution, mctx } : attribution;
    trackMeta("InitiateCheckout", { content_name: id });
    captureEvent(
      "begin_checkout",
      "tier" in target ? { tier: id, ...attribution } : { product: id, ...attribution },
    );

    // A tier or a product, never both. The startup deal applies to tiers only.
    const body =
      "tier" in target
        ? { tier: target.tier, attribution: checkoutAttribution, deal }
        : { product: target.product, attribution: checkoutAttribution };

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data: { url?: string; error?: string } = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setBanner({ kind: "error", text: data.error || COPY.error });
    } catch {
      setBanner({ kind: "error", text: COPY.network });
    }
    setLoading(null);
  }

  return (
    <section className="relative w-full pt-32 pb-24 sm:pt-40 sm:pb-32">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Left-aligned on a phone, where the lede runs to several lines; centred from sm up. */}
        <header className="mx-auto max-w-2xl text-left sm:text-center">
          <h1 className="display-l text-balance text-4xl text-ink sm:text-5xl lg:text-[3.5rem]">{COPY.h1}</h1>
          <p className="mt-6 max-w-[38rem] text-pretty text-lg leading-relaxed text-ink-2 sm:mx-auto">
            {showPilot ? COPY.lede : COPY.ledeNoPilot}
          </p>
        </header>

        <div className="mx-auto mt-10 flex max-w-xl flex-col gap-3 lg:max-w-2xl">
          {deal && (
            <Notice icon={Tag} tone="gold">
              <strong className="font-semibold">{COPY.dealLead}</strong> {dealInfo}
            </Notice>
          )}
          {PROMO.active && (
            <Notice icon={Globe} tone="neutral">
              {PROMO.text}
            </Notice>
          )}
          {/* Always in the page, so a screen reader is already listening when a
              message lands. Empty, it leaves the flow (not display:none, which
              would take it out of the accessibility tree). */}
          <div ref={statusRef} role="status" aria-live="polite" className="scroll-mt-28 empty:absolute">
            {banner && (
              <Notice
                icon={banner.kind === "success" ? CircleCheck : banner.kind === "error" ? CircleAlert : Info}
                tone={banner.kind === "success" ? "gold" : banner.kind === "error" ? "signal" : "neutral"}
              >
                {banner.text}
              </Notice>
            )}
          </div>
        </div>

        {/* One column up to lg, held to a readable measure on tablets. */}
        <div
          className={cn(
            "mx-auto mt-14 grid max-w-xl grid-cols-1 gap-6 lg:items-stretch",
            showPilot ? "lg:max-w-none lg:grid-cols-3" : "lg:max-w-5xl lg:grid-cols-2",
          )}
        >
          {showPilot && pilot && (
            <PilotCard
              pilot={pilot}
              loading={loading === "pilot"}
              anyLoading={loading !== null}
              onCheckout={() => startCheckout({ product: "pilot" })}
            />
          )}
          {ladder.map((tier) => (
            <TierCard
              key={tier.id}
              tier={tier}
              trialDays={trialDays}
              dealActive={dealActive}
              loading={loading === tier.id}
              anyLoading={loading !== null}
              onCheckout={() => startCheckout({ tier: tier.id })}
            />
          ))}
        </div>

        {scale && <ScaleRow tier={scale} wide={showPilot} />}

        <p className="mx-auto mt-12 max-w-2xl text-pretty text-center text-sm leading-relaxed text-ink-3">
          {COPY.footnote}
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Cards                                                               */
/* ------------------------------------------------------------------ */

/**
 * The card frame. Below lg it is a plain column; from lg it spans the four
 * rows of the ladder grid and takes them as a subgrid, so each of its four
 * children (head, price, button, the rest) lines up with the same child in
 * the cards beside it. The last child grows freely: whatever opens inside it
 * pushes only the end of the cards down.
 */
function CardFrame({ highlighted, children }: { highlighted?: boolean; children: ReactNode }) {
  return (
    <article
      className={cn(
        "flex flex-col gap-6 rounded-3xl border p-7 sm:p-8 lg:row-span-4 lg:grid lg:grid-rows-subgrid",
        highlighted
          ? "border-gold-deep/70 bg-surface shadow-[0_22px_44px_-28px_rgba(13,12,10,0.38)]"
          : "border-line-strong bg-surface",
      )}
    >
      {children}
    </article>
  );
}

function CardHead({
  name,
  badge,
  promise,
  blurb,
  children,
}: {
  name: string;
  badge?: string;
  promise?: string;
  blurb?: string;
  children?: ReactNode;
}) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink">{name}</h2>
        {badge && (
          <span className="rounded-full bg-gold-tint px-2.5 py-1 text-xs font-medium text-gold-deep">{badge}</span>
        )}
      </div>
      {promise && <p className="mt-2 text-pretty text-base font-medium leading-snug text-ink">{promise}</p>}
      {blurb && <p className="mt-3 text-pretty text-base leading-relaxed text-ink-3">{blurb}</p>}
      {children}
    </div>
  );
}

function PriceBlock({ figure, suffix, note }: { figure: string; suffix?: string; note?: ReactNode }) {
  return (
    <div className="border-t border-line pt-6">
      <p className="flex flex-wrap items-baseline gap-x-1.5">
        <span className="display-xl number-tabular text-5xl text-ink">{figure}</span>{" "}
        {suffix && <span className="text-sm font-medium text-ink-3">{suffix}</span>}
      </p>
      {note && <p className="mt-2.5 text-pretty text-sm leading-relaxed text-ink-2">{note}</p>}
    </div>
  );
}

const BUTTON_BASE =
  "group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-base font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep disabled:cursor-not-allowed disabled:opacity-60";

const BUTTON_TONE = {
  ink: "bg-ink text-bg hover:bg-ink-2",
  gold: "bg-gold-deep text-bg hover:bg-gold-deep/90",
  outline: "border border-line-strong text-ink hover:border-ink",
} as const;

function CheckoutAction({
  label,
  tone,
  loading,
  disabled,
  onClick,
}: {
  label: string;
  tone: keyof typeof BUTTON_TONE;
  loading: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={loading || undefined}
      className={cn(BUTTON_BASE, BUTTON_TONE[tone])}
    >
      {loading ? (
        <>
          <BlackHole />
          {COPY.loading}
        </>
      ) : (
        <>
          {label}
          <ArrowRight
            aria-hidden
            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-disabled:translate-x-0"
          />
        </>
      )}
    </button>
  );
}

function BookCallLink({ href = BOOK_HREF, className }: { href?: string; className?: string }) {
  return (
    <a href={href} className={cn(BUTTON_BASE, BUTTON_TONE.outline, className)}>
      {COPY.bookCall}
      <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
    </a>
  );
}

function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) =>
        item.endsWith("plus:") ? (
          <li key={item} className="text-base font-medium text-ink">
            {item}
          </li>
        ) : (
          <li key={item} className="flex items-start gap-3 text-base leading-snug text-ink-2">
            <Check aria-hidden strokeWidth={2.25} className="mt-[3px] h-4 w-4 shrink-0 text-gold-deep" />
            <span>{item}</span>
          </li>
        ),
      )}
    </ul>
  );
}

function PilotCard({
  pilot,
  loading,
  anyLoading,
  onCheckout,
}: {
  pilot: DisplayProduct;
  loading: boolean;
  anyLoading: boolean;
  onCheckout: () => void;
}) {
  const { figure, code } = splitCode(money(pilot.amount, pilot.currency));
  return (
    <CardFrame>
      {/* The credit sits where the tiers carry their blurb: it is what ties the
          Pilot to them, and it is the first question a buyer asks of it. */}
      <CardHead name={pilot.name} promise={pilot.promise}>
        <div className="mt-5">
          <p className="flex items-center gap-2 text-base font-medium text-ink">
            <BadgeCheck aria-hidden className="h-[18px] w-[18px] shrink-0 text-gold-deep" />
            {COPY.pilotCreditHeading}
          </p>
          <p className="mt-1.5 text-pretty text-base leading-relaxed text-ink-3">{COPY.pilotCreditText}</p>
        </div>
      </CardHead>
      <PriceBlock figure={figure} suffix={code} note={COPY.pilotOnePayment} />
      <div>
        {pilot.purchasable ? (
          <CheckoutAction
            label={COPY.pilotCta}
            tone="ink"
            loading={loading}
            disabled={anyLoading}
            onClick={onCheckout}
          />
        ) : (
          <BookCallLink />
        )}
      </div>
      <CheckList items={pilot.includes ?? []} />
    </CardFrame>
  );
}

function TierCard({
  tier,
  trialDays,
  dealActive,
  loading,
  anyLoading,
  onCheckout,
}: {
  tier: DisplayTier;
  trialDays: number;
  dealActive: boolean;
  loading: boolean;
  anyLoading: boolean;
  onCheckout: () => void;
}) {
  // No `plans` row for this tier: there is no price to show or charge.
  const priced = tier.monthlyAmount !== null;
  const showInstall = priced && !dealActive && Boolean(tier.install?.length);

  return (
    <CardFrame highlighted={tier.highlighted}>
      <CardHead name={tier.name} badge={tier.badge} promise={tier.promise} blurb={tier.blurb} />

      {priced ? (
        <PriceBlock
          figure={formatMoney(tier.monthlyAmount as number, tier.currency, { cents: false })}
          suffix={`${tier.currency.toUpperCase()}/mo`}
          note={dealActive ? COPY.installWaived : setupLine(tier, trialDays)}
        />
      ) : (
        <div className="border-t border-line pt-6">
          <p className="font-display text-2xl font-bold tracking-tight text-ink">{COPY.pricedOnCall}</p>
        </div>
      )}

      <div>
        {priced && tier.cta.type === "checkout" ? (
          <CheckoutAction
            label={tier.cta.label}
            tone={tier.highlighted ? "gold" : "ink"}
            loading={loading}
            disabled={anyLoading}
            onClick={onCheckout}
          />
        ) : (
          <BookCallLink />
        )}
      </div>

      {/* One cell for the rest, so the details below never open a gap between
          the button and the list in the cards beside this one. */}
      <div className="flex flex-col gap-6">
        {/* What the one-time fee pays for. Native <details>: no script, keyboard and screen reader friendly. */}
        {showInstall && (
          <Disclosure label={COPY.installCovers} className="border-y border-line">
            <ul className="flex flex-col gap-2.5">
              {(tier.install ?? []).map((item) =>
                item.endsWith("plus:") ? (
                  <li key={item} className="text-sm font-medium text-ink">
                    {item}
                  </li>
                ) : (
                  <li key={item} className="flex items-start gap-2.5 text-sm leading-snug text-ink-3">
                    <Check aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-deep" />
                    <span>{item}</span>
                  </li>
                ),
              )}
            </ul>
          </Disclosure>
        )}

        <CheckList items={tier.features} />

        {/* What Grow adds, collapsed: the same lines are in the Grow card beside
            this one, and listed open they made Convert the longest card on the page. */}
        {tier.missing && tier.missing.length > 0 && (
          <Disclosure label={COPY.onlyOnGrow} className="border-y border-line">
            <ul className="flex flex-col gap-3">
              {tier.missing.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-snug text-ink-3">
                  <Minus aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-ink-4" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Disclosure>
        )}
      </div>
    </CardFrame>
  );
}

/** A native <details> with the ladder's summary row. No script; keyboard and screen reader friendly. */
function Disclosure({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <details className={cn("group", className)}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-sm py-3 text-sm font-medium text-ink-2 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown
          aria-hidden
          className="h-4 w-4 shrink-0 text-ink-3 transition-transform duration-200 group-open:rotate-180"
        />
      </summary>
      <div className="pb-4 pt-1">{children}</div>
    </details>
  );
}

function ScaleRow({ tier, wide }: { tier: DisplayTier; wide: boolean }) {
  const href = tier.cta.type === "contact" ? tier.cta.href : BOOK_HREF;
  return (
    <article
      className={cn(
        "mx-auto mt-6 max-w-xl gap-8 rounded-3xl border border-line-strong bg-bg-2 p-7 sm:p-8 lg:flex lg:items-center lg:justify-between",
        wide ? "lg:max-w-none" : "lg:max-w-5xl",
      )}
    >
      <div className="max-w-2xl">
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink">{tier.name}</h2>
        <p className="mt-2 text-pretty text-base leading-relaxed text-ink-3">
          <span className="font-medium text-ink">{tier.promise}</span> {tier.blurb}
        </p>
      </div>
      <div className="mt-6 flex shrink-0 flex-col gap-3 lg:mt-0 lg:flex-row lg:items-center lg:gap-5">
        <p className="text-sm font-medium text-ink-3">{COPY.scopedOnCall}</p>
        <BookCallLink href={href} className="lg:w-auto" />
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Notices                                                             */
/* ------------------------------------------------------------------ */

const NOTICE_TONE = {
  gold: { box: "border-gold/40 bg-gold-tint text-ink", icon: "text-gold-deep" },
  neutral: { box: "border-line-strong bg-bg-2 text-ink-2", icon: "text-ink-3" },
  signal: { box: "border-signal/40 bg-signal/[0.06] text-ink", icon: "text-signal" },
} as const;

function Notice({
  icon: Icon,
  tone,
  children,
}: {
  icon: LucideIcon;
  tone: keyof typeof NOTICE_TONE;
  children: ReactNode;
}) {
  const t = NOTICE_TONE[tone];
  return (
    <div className={cn("flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm leading-relaxed sm:px-5", t.box)}>
      <Icon aria-hidden className={cn("mt-0.5 h-4 w-4 shrink-0", t.icon)} />
      <p className="text-pretty">{children}</p>
    </div>
  );
}
