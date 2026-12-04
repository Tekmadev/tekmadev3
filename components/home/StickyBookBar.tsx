"use client";

import { useEffect, useState } from "react";
import { Menu, Phone } from "lucide-react";
import { cn } from "@/lib/cn";
import { anchors, stickyBar } from "@/config/home";
import { business, navCopy } from "@/config/site";
import { CONSENT_EVENT, CONSENT_OPEN_EVENT, getConsent, globalPrivacyControl } from "@/lib/consent";
import { homeTrack } from "@/components/home/ui/track";
import { buttonClass, buttonLabelClass } from "@/components/home/ui/button-styles";
import { SITE_MENU_ID, openSiteMenu, useSiteMenuOpen } from "@/components/home/ui/site-menu";
import styles from "./StickyBookBar.module.css";

/** A text field that brings up the on-screen keyboard. Radios and checkboxes do not. */
function isTypingField(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  return el.matches(
    "textarea, select, input:not([type=radio]):not([type=checkbox]):not([type=button]):not([type=submit]):not([type=reset]):not([type=range]):not([type=color]):not([type=file])",
  );
}

/**
 * "Book a call" that stays in reach on phones (under 1024px only), on the
 * homepage family, where the nav scrolls away with the page. It carries the
 * menu too (the same menu as the header's button, components/Nav.tsx), so
 * every section and page stays one tap away halfway down a long page, and the
 * phone number (an icon under 420px, so "Book a call" keeps its room).
 *
 * Shown only while all four hold (PHASE3_DESIGN.md 5.2):
 * - the hero's own button (#hero-cta) has been scrolled past,
 * - the booking band (#book) is not on screen (its own button is there),
 * - the cookie banner is closed (the bar never sits under or over it),
 * - no text field has focus (the keyboard is up).
 * Visibility comes from IntersectionObservers, never a scroll listener. While
 * hidden it is inert and out of the accessibility tree. The page ends with a
 * spacer of the same height, so it never covers the footer's last line.
 */
export function StickyBookBar() {
  const [pastHero, setPastHero] = useState(false);
  const [bandInView, setBandInView] = useState(false);
  const [bannerOpen, setBannerOpen] = useState(false);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const cta = document.getElementById(anchors.heroCta);
    const band = document.getElementById(anchors.book);
    if (!("IntersectionObserver" in window)) return;

    // The root reaches far below the viewport, so "intersecting" means "not yet
    // scrolled past" (on screen or still below it) and the state flips exactly
    // when the button goes above the top edge. With a plain viewport root, a
    // jump straight past a button that started below the fold (a nav link, the
    // End key) never crossed a threshold and the bar never came.
    const heroIo = new IntersectionObserver(
      ([entry]) => {
        if (entry) setPastHero(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
      },
      { rootMargin: "0px 0px 100000px 0px" },
    );
    const bandIo = new IntersectionObserver(([entry]) => {
      if (entry) setBandInView(entry.isIntersecting);
    });
    if (cta) heroIo.observe(cta);
    if (band) bandIo.observe(band);
    return () => {
      heroIo.disconnect();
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

  const menuOpen = useSiteMenuOpen();
  const visible = pastHero && !bandInView && !bannerOpen && !typing;
  const callLabel = `${navCopy.callPrefix} ${business.phone.display}`;

  return (
    <div
      data-sticky-bar
      data-state={visible ? "shown" : "hidden"}
      inert={!visible}
      aria-hidden={visible ? undefined : true}
      className={cn(styles.bar, "fixed inset-x-0 bottom-0 z-40 border-t border-line-strong bg-bg lg:hidden")}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex h-[72px] w-full max-w-[1216px] items-center gap-3 px-5 sm:px-8">
        <button
          type="button"
          onClick={(e) => openSiteMenu(e.currentTarget)}
          aria-label={navCopy.openMenu}
          aria-expanded={menuOpen}
          aria-controls={SITE_MENU_ID}
          className={buttonClass("secondary", "md", "h-12 w-12 px-0")}
        >
          <Menu aria-hidden strokeWidth={2} className="h-5 w-5" />
        </button>
        <a
          href={`tel:${business.phone.tel}`}
          aria-label={callLabel}
          title={callLabel}
          onClick={() => homeTrack("phone_click", { location: "sticky" })}
          className={buttonClass("secondary", "md", "h-12 gap-2 px-4 tabular-nums max-[419px]:w-12 max-[419px]:px-0")}
        >
          <Phone aria-hidden strokeWidth={2} className="h-4 w-4 shrink-0" />
          <span aria-hidden className="max-[419px]:hidden">
            {business.phone.display}
          </span>
        </a>
        <a
          href={`#${anchors.book}`}
          onClick={() => homeTrack("book_call_click", { location: "sticky" })}
          className={buttonClass("primary", "md", "h-12 min-w-0 flex-1 px-4")}
        >
          <span className={buttonLabelClass}>
            {stickyBar.book}
          </span>
        </a>
      </div>
    </div>
  );
}
