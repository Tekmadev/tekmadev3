"use client";

import { useState } from "react";
import { ArrowRight, CircleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { attributionProps, getAttribution } from "@/lib/attribution";
import { captureEvent } from "@/lib/analytics";
import { getMetaContextId, trackMeta } from "@/lib/meta-pixel";
import { BlackHole } from "@/components/BlackHole";
import { homeTrack } from "@/components/home/ui/track";
import { buttonClass, buttonLabelClass, type ButtonSize, type ButtonVariant } from "@/components/home/ui/button-styles";

/* The original looks. The admin Test mode page renders `outline` / `sm`, so these stay exactly as they were. */
const VARIANT = {
  primary: "bg-ink text-bg hover:bg-ink-2",
  gold: "bg-gold text-bg hover:bg-gold-deep",
  outline: "border border-line-strong bg-bg-2/40 text-ink hover:border-ink",
} as const;

const SIZE = {
  md: "px-6 py-3.5 text-sm",
  lg: "px-7 py-4 text-base",
  sm: "px-4 py-2.5 text-sm",
} as const;

/* The Phase 3 pill (components/home/ui/button-styles.ts), used on /webline from Phase 4. */
const PILL_VARIANT = { ink: "primary", line: "secondary", band: "onBand" } as const satisfies Record<string, ButtonVariant>;
const PILL_SIZE = { pill: "md", pillLg: "lg" } as const satisfies Record<string, ButtonSize>;

type PillVariant = keyof typeof PILL_VARIANT;
type Variant = keyof typeof VARIANT | PillVariant;
type Size = keyof typeof SIZE | keyof typeof PILL_SIZE;

const FALLBACK_LABEL = "Book a call to get started";
const LOADING_LABEL = "Opening secure checkout";
const ERROR_GENERIC = "Something went wrong. Please try again or book a call.";
const ERROR_NETWORK = "Network error. Please try again or book a call.";

function isPill(variant: Variant): variant is PillVariant {
  return variant in PILL_VARIANT;
}

/** A pill size key for a pill variant: an old size key maps to its nearest pill (sm and md to pill, lg to pillLg). */
function pillSize(size: Size): ButtonSize {
  if (size === "pill" || size === "pillLg") return PILL_SIZE[size];
  return size === "lg" ? "lg" : "md";
}

/** The arrow after a pill's label: it moves 2px on hover, the pill never moves (motion M4). */
function PillArrow() {
  return (
    <ArrowRight
      aria-hidden
      strokeWidth={2}
      className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-0.5"
    />
  );
}

/**
 * Starts a Stripe Checkout session for a one-time product. When the product
 * is not purchasable yet (no Stripe price, or sales paused), it degrades to a
 * "book a call" link so the page never shows a dead button.
 *
 * Two looks share one behaviour (the POST to /api/checkout with attribution,
 * the Meta and analytics events, the redirect, the loading and error states):
 * - the original variants (`primary`, `gold`, `outline`; sizes `md`, `lg`,
 *   `sm`), rendered exactly as before Phase 4 (the admin Test mode page);
 * - the Phase 3 pill (`ink`, `line`, `band`; sizes `pill` 44px and `pillLg`
 *   56px): an ArrowRight, the label sinking 1px on press, a 14px error line,
 *   and a tracked `book_call_click` on the not-purchasable fallback.
 * `wrapperClassName` styles the wrapper around the button and its error line,
 * so a caller can make the button fill its container; `errorClassName` places
 * a pill's error line (the fixed phone bar puts it above itself).
 */
export function CheckoutButton({
  productId,
  purchasable,
  children,
  className,
  wrapperClassName = "inline-flex flex-col items-start gap-2",
  errorClassName,
  variant = "primary",
  size = "md",
  location = "page",
  quantity,
}: {
  productId: string;
  purchasable: boolean;
  children: React.ReactNode;
  className?: string;
  /** The wrapper around the button and its error line. */
  wrapperClassName?: string;
  /** Pill variants only: placement of the error line (the phone buy bar sets it above the bar). */
  errorClassName?: string;
  variant?: Variant;
  size?: Size;
  /** Where on the page this button sits (for analytics). */
  location?: string;
  /**
   * Shipped products (Review Magnet): the starting quantity. The buyer can
   * still change it on the payment page; the server clamps it to the
   * product's range and ignores it for anything else.
   */
  quantity?: number;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pill = isPill(variant);

  // The busy state keeps full colour (the spinner says it is working) and shows a wait cursor.
  const base = pill
    ? buttonClass(PILL_VARIANT[variant], pillSize(size), cn("disabled:cursor-wait disabled:opacity-100", className))
    : cn(
        "group inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 disabled:opacity-60",
        VARIANT[variant as keyof typeof VARIANT],
        SIZE[size as keyof typeof SIZE],
        className,
      );

  if (!purchasable) {
    if (pill) {
      return (
        <a href="/#book" className={base} onClick={() => homeTrack("book_call_click", { location })}>
          <span className={buttonLabelClass}>{FALLBACK_LABEL}</span>
          <PillArrow />
        </a>
      );
    }
    return (
      <a href="/#book" className={base}>
        {FALLBACK_LABEL}
        <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
      </a>
    );
  }

  async function go() {
    if (loading) return;
    setLoading(true);
    setError(null);
    const attribution = attributionProps(getAttribution());
    // With advertising consent, the ad context id travels into Stripe metadata
    // so the webhook can report the purchase to Meta. Absent otherwise.
    const mctx = getMetaContextId();
    const checkoutAttribution = mctx ? { ...attribution, mctx } : attribution;
    trackMeta("InitiateCheckout", { content_name: productId });
    const hasQuantity = typeof quantity === "number" && Number.isFinite(quantity);
    captureEvent("begin_checkout", {
      product: productId,
      location,
      ...attribution,
      ...(hasQuantity ? { quantity: String(quantity) } : {}),
    });
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          product: productId,
          attribution: checkoutAttribution,
          ...(hasQuantity ? { quantity } : {}),
        }),
      });
      const data: { url?: string; error?: string } = await res.json();
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      setError(data.error || ERROR_GENERIC);
    } catch {
      setError(ERROR_NETWORK);
    }
    setLoading(false);
  }

  if (pill) {
    return (
      <div className={wrapperClassName}>
        <button type="button" onClick={go} disabled={loading} aria-busy={loading || undefined} className={base}>
          {loading ? (
            <>
              <BlackHole />
              <span className={buttonLabelClass}>{LOADING_LABEL}</span>
            </>
          ) : (
            <>
              <span className={buttonLabelClass}>{children}</span>
              <PillArrow />
            </>
          )}
        </button>
        {error ? (
          // The words carry the meaning; the icon is the signal colour, which is
          // 3:1 or better on every ground, while the text keeps full contrast
          // (signal red as 14px text is under 4.5:1 on the band and on a dark card).
          <p
            role="alert"
            className={cn(
              "flex items-start gap-2 text-[14px] leading-[1.45] text-pretty",
              variant === "band" ? "text-on-band" : "text-ink-2",
              errorClassName,
            )}
          >
            <CircleAlert aria-hidden strokeWidth={2} className="mt-px h-4 w-4 shrink-0 text-signal" />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className={wrapperClassName}>
      <button type="button" onClick={go} disabled={loading} className={base}>
        {loading ? (
          <>
            <BlackHole />
            {LOADING_LABEL}
          </>
        ) : (
          <>
            {children}
            <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
          </>
        )}
      </button>
      {error && (
        <p role="alert" className="text-xs text-signal">
          {error}
        </p>
      )}
    </div>
  );
}
