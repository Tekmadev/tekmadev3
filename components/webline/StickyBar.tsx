"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { fillWebline, webline, type WeblineMoney } from "@/config/webline";
import { CONSENT_EVENT, CONSENT_OPEN_EVENT, getConsent, globalPrivacyControl } from "@/lib/consent";
import { CheckoutButton } from "@/components/webline/CheckoutButton";
import styles from "./StickyBar.module.css";

/** A text field that brings up the on-screen keyboard. Radios and checkboxes do not. */
function isTypingField(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  return el.matches(
    "textarea, select, input:not([type=radio]):not([type=checkbox]):not([type=button]):not([type=submit]):not([type=reset]):not([type=range]):not([type=color]):not([type=file])",
  );
}

/** The buy card's control (components/webline/Hero.tsx) and the closing band (components/webline/GetStarted.tsx). */
const BUY_ID = "webline-buy";
const BAND_ID = "get-started";

/**
 * The /webline buy bar on phones and tablets (under 1024px): the price and
 * the buy button, in reach once the buy card's own button has scrolled away.
 * The page renders it only when a price is printed and Webline can be bought
 * (PHASE4_PLAN A7), and ends with a spacer of the same height, so it never
 * covers the footer's last line. `data-sticky-bar` lets the page keep keyboard
 * focus clear of it (app/globals.css, A8).
 *
 * Shown only while all four hold, the rule of the homepage bar:
 * - the buy card's button (#webline-buy) has scrolled above the screen,
 * - the closing band (#get-started) is not on screen (its own button is there),
 * - the cookie banner is closed (the bar never sits under or over it),
 * - no text field has focus (the keyboard is up).
 * Visibility comes from IntersectionObservers, never a scroll listener. While
 * hidden it is inert and out of the accessibility tree. Motion: in 240ms from
 * below, out 180ms; a 150ms fade with reduced motion (StickyBar.module.css).
 */
export function StickyBar({ productId, money }: { productId: string; money: WeblineMoney }) {
  const [pastBuy, setPastBuy] = useState(false);
  const [bandInView, setBandInView] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const buy = document.getElementById(BUY_ID);
    const band = document.getElementById(BAND_ID);
    // The root reaches far below the viewport, so "intersecting" means "not yet
    // scrolled past" (on screen or still below it), and the state flips exactly
    // when the button goes above the top edge, however the visitor got there.
    const buyIo = new IntersectionObserver(
      ([entry]) => {
        if (entry) setPastBuy(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
      },
      { rootMargin: "0px 0px 100000px 0px" },
    );
    const bandIo = new IntersectionObserver(([entry]) => {
      if (entry) setBandInView(entry.isIntersecting);
    });
    if (buy) buyIo.observe(buy);
    if (band) bandIo.observe(band);
    return () => {
      buyIo.disconnect();
      bandIo.disconnect();
    };
  }, []);

  useEffect(() => {
    // The same rule ConsentBanner uses to decide whether it opens on load.
    setBannerOpen(!getConsent() && !globalPrivacyControl());
    const close = () => setBannerOpen(false);
    const open = () => setBannerOpen(true);
    window.addEventListener(CONSENT_EVENT, close);
    window.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => {
      window.removeEventListener(CONSENT_EVENT, close);
      window.removeEventListener(CONSENT_OPEN_EVENT, open);
    };
  }, []);

  useEffect(() => {
    const onIn = (e: FocusEvent) => setTyping(isTypingField(e.target));
    const onOut = (e: FocusEvent) => {
      if (!isTypingField(e.relatedTarget)) setTyping(false);
    };
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  const visible = pastBuy && !bandInView && !bannerOpen && !typing;
  const s = webline.sticky;
  const line = money.monthly ? fillWebline(s.line, money) : s.lineNoCare;

  return (
    <div
      data-sticky-bar
      data-state={visible ? "shown" : "hidden"}
      inert={!visible}
      aria-hidden={visible ? undefined : true}
      className={cn(styles.bar, "fixed inset-x-0 bottom-0 z-40 border-t border-line-strong bg-bg lg:hidden")}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className={cn(styles.row, "mx-auto flex h-[72px] w-full max-w-[1216px] items-center justify-between gap-3 px-5 sm:px-8")}>
        {/* Each line stays on one line at 360px wide (checked with the real font); nothing is cut with an ellipsis. */}
        <div className={cn(styles.info, "min-w-0 flex-1 overflow-hidden")}>
          <p className="whitespace-nowrap text-[15px] font-semibold leading-[1.3] tabular-nums text-ink">
            {s.label} · {money.price}
          </p>
          <p className="mt-0.5 whitespace-nowrap text-[14px] leading-[1.3] tabular-nums text-ink-3">{line}</p>
        </div>
        <CheckoutButton
          productId={productId}
          purchasable
          variant="ink"
          size="pill"
          location="sticky"
          // 16px sides, as on the homepage bar, so the price lines keep their room at 360px.
          className="px-4"
          // A failed checkout says so on a strip just above the bar, in view.
          errorClassName="absolute inset-x-0 bottom-full border-t border-line-strong bg-bg px-5 py-3 sm:px-8"
        >
          {s.cta}
        </CheckoutButton>
      </div>
    </div>
  );
}
