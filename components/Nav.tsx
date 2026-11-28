"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Menu, Phone, UserRound, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { business, menuMoreLinks, navCopy, navLinks, portalNav, type NavLink } from "@/config/site";
import { liveTools } from "@/config/tools";
import { portalOrigin } from "@/lib/portal-host";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Container } from "@/components/home/ui/Container";
import { buttonClass, buttonLabelClass } from "@/components/home/ui/button-styles";
import { homeTrack } from "@/components/home/ui/track";
import { localHref, useHomeFamily } from "@/components/home/ui/localHref";
import { SITE_MENU_ID, closeSiteMenu, openSiteMenu, siteMenuOpener, useSiteMenuOpen } from "@/components/home/ui/site-menu";

/** The portal root: a signed-in client lands on their dashboard, anyone else on sign-in. */
const portalHref = portalOrigin();

/** Free tools is listed only while a tool is live, so the nav never points at an empty section. */
function visibleLinks(): NavLink[] {
  const anyLive = liveTools().length > 0;
  return navLinks.filter((l) => !l.needsLiveTool || anyLive);
}

/**
 * The skip link's jump: <main> is not focusable on its own (a click on plain
 * text must never reset the Tab start point to the top of the page), so it
 * takes focus for this one jump and gives the attribute back when focus moves
 * on. The link's own #main navigation still scrolls and updates the address.
 */
function focusMain() {
  const main = document.getElementById("main");
  if (!main) return;
  main.setAttribute("tabindex", "-1");
  main.focus({ preventScroll: true });
  main.addEventListener("blur", () => main.removeAttribute("tabindex"), { once: true });
}

/**
 * The site header (Tekmadev 3.5, PHASE3_DESIGN.md section 6).
 *
 * 1024 and up: fixed, 72px. Logo; the four section links; the phone (the
 * number from 1280, an icon button below); the theme toggle; Client login;
 * "Book a call". Under 1024: 64px, logo, "Book a call" and the menu button.
 * On the homepage family the phone header is not fixed and scrolls away with
 * the page, because the sticky bar carries the action there; everywhere else
 * it stays fixed.
 *
 * At the top of the page the header is transparent. Once a 1px sentinel at
 * the top leaves the viewport (an IntersectionObserver, no scroll listener) a
 * bone layer with a rule fades in over 200ms. No blur, no shadow.
 *
 * On `/` and `/for/*` every `/#x` link renders as `#x`, so the visitor stays
 * on the page with their industry.
 */
export function Nav() {
  const home = useHomeFamily();
  const [scrolled, setScrolled] = useState(false);
  // Shared with the phone sticky bar, which can open the same menu (components/home/ui/site-menu.ts).
  const open = useSiteMenuOpen();
  const sentinelRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const links = visibleLinks();

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry) setScrolled(!entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Body scroll stays locked while the menu is open, as before.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // A route change never leaves the menu open behind the next page.
  useEffect(() => () => closeSiteMenu(), []);

  /**
   * Closing from Escape or the close button returns focus to the button that
   * opened the menu (the header's, or the sticky bar's once the header has
   * scrolled away); following a link does not.
   */
  const closeMenu = useCallback((restoreFocus: boolean) => {
    const back = siteMenuOpener() ?? menuButtonRef.current;
    closeSiteMenu();
    if (restoreFocus) requestAnimationFrame(() => back?.focus({ preventScroll: true }));
  }, []);

  const book = localHref("/#book", home);
  const tel = `tel:${business.phone.tel}`;

  return (
    <>
      {home ? (
        <a
          href="#main"
          onClick={focusMain}
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[70] focus:inline-flex focus:h-11 focus:items-center focus:rounded-full focus:bg-ink focus:px-5 focus:text-[15px] focus:font-medium focus:text-bg"
        >
          {navCopy.skip}
        </a>
      ) : null}
      <div ref={sentinelRef} aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px" />

      <header data-site-nav className={cn("inset-x-0 top-0 z-50", home ? "absolute lg:fixed" : "fixed")}>
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 border-b border-line-strong bg-bg transition-opacity duration-200 ease-out motion-reduce:transition-none",
            scrolled ? "opacity-100" : "opacity-0",
          )}
        />
        <Container className="relative flex h-16 items-center gap-3 lg:h-[72px] lg:gap-6">
          <Brand href={localHref("/#top", home)} />

          <nav aria-label={navCopy.navLabel} className="hidden min-w-0 flex-1 justify-center lg:flex">
            <ul className="flex items-center gap-1">
              {links.map((l) => (
                <li key={l.href}>
                  <a
                    href={localHref(l.href, home)}
                    className="inline-flex h-11 items-center whitespace-nowrap rounded-full px-3 text-[14px] font-medium text-ink-2 transition-colors duration-150 hover:text-ink"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto hidden items-center gap-1.5 lg:flex">
            <a
              href={tel}
              onClick={() => homeTrack("phone_click", { location: "nav" })}
              className="hidden h-11 items-center whitespace-nowrap rounded-full px-3 text-[14px] font-medium tabular-nums text-ink-2 transition-colors duration-150 hover:text-ink xl:inline-flex"
            >
              {business.phone.display}
            </a>
            <a
              href={tel}
              aria-label={`${navCopy.callPrefix} ${business.phone.display}`}
              title={`${navCopy.callPrefix} ${business.phone.display}`}
              onClick={() => homeTrack("phone_click", { location: "nav" })}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-2 transition-colors duration-150 hover:text-ink xl:hidden"
            >
              <Phone aria-hidden strokeWidth={2} className="h-5 w-5" />
            </a>
            <ThemeToggle className="h-11 w-11" />
            <a
              href={portalHref}
              title={portalNav.hint}
              aria-label={portalNav.label}
              className="group inline-flex h-11 w-11 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-line-strong text-[14px] font-medium text-ink-2 transition-colors duration-150 hover:border-ink/40 hover:text-ink xl:w-auto xl:px-4"
            >
              <UserRound aria-hidden strokeWidth={2} className="h-[18px] w-[18px] shrink-0" />
              <span className="hidden xl:inline">{portalNav.label}</span>
            </a>
            <a
              href={book}
              onClick={() => homeTrack("book_call_click", { location: "nav" })}
              className={buttonClass("primary", "md", "ml-1.5 px-5 text-[14px]")}
            >
              <span className={buttonLabelClass}>
                {navCopy.book}
              </span>
            </a>
          </div>

          <div className="ml-auto flex items-center gap-2 lg:hidden">
            <a
              href={book}
              onClick={() => homeTrack("book_call_click", { location: "nav" })}
              className={buttonClass("primary", "md", "px-4 text-[15px]")}
            >
              <span className={buttonLabelClass}>
                {navCopy.book}
              </span>
            </a>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={(e) => openSiteMenu(e.currentTarget)}
              aria-label={navCopy.openMenu}
              aria-expanded={open}
              aria-controls={SITE_MENU_ID}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-ink transition-colors duration-150 hover:border-ink/40"
            >
              <Menu aria-hidden strokeWidth={2} className="h-5 w-5" />
            </button>
          </div>
        </Container>
      </header>

      <AnimatePresence>
        {open ? <MobileMenu key="menu" home={home} links={links} onClose={closeMenu} /> : null}
      </AnimatePresence>
    </>
  );
}

/** The full-screen phone menu: opacity only (200ms in, 150ms out, instant with reduced motion). */
function MobileMenu({
  home,
  links,
  onClose,
}: {
  home: boolean;
  links: NavLink[];
  onClose: (restoreFocus: boolean) => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose(true);
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      // Focus stays inside the menu while it is open.
      const items = Array.from(
        panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      ).filter((el) => el.getClientRects().length > 0);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const follow = () => onClose(false);
  const book = localHref("/#book", home);

  return (
    <motion.div
      ref={panelRef}
      id={SITE_MENU_ID}
      role="dialog"
      aria-modal="true"
      aria-label={navCopy.menuLabel}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: reduce ? 0 : 0.2, ease: [0.16, 1, 0.3, 1] } }}
      exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.15, ease: [0.4, 0, 1, 1] } }}
      className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-bg lg:hidden"
    >
      <Container className="flex min-h-full flex-col pb-[max(24px,env(safe-area-inset-bottom))]">
        <div className="flex h-16 shrink-0 items-center justify-between gap-3">
          <Brand href={localHref("/#top", home)} onClick={follow} />
          <div className="flex items-center gap-2">
            <ThemeToggle className="h-11 w-11" />
            <button
              type="button"
              data-autofocus
              onClick={() => onClose(true)}
              aria-label={navCopy.closeMenu}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line-strong text-ink transition-colors duration-150 hover:border-ink/40"
            >
              <X aria-hidden strokeWidth={2} className="h-5 w-5" />
            </button>
          </div>
        </div>

        <nav aria-label={navCopy.navLabel} className="mt-6">
          <ul className="flex flex-col">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={localHref(l.href, home)}
                  onClick={follow}
                  className="flex min-h-14 items-center font-display text-[28px] font-bold leading-none tracking-[-0.03em] text-ink transition-colors duration-150 hover:text-ink-2"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <ul className="mt-5 flex flex-col border-t border-line pt-3">
            {menuMoreLinks.map((l) => (
              <li key={l.href}>
                <a
                  href={localHref(l.href, home)}
                  onClick={follow}
                  className="flex min-h-11 items-center text-[17px] font-medium text-ink-2 transition-colors duration-150 hover:text-ink"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-auto flex flex-col gap-3 pt-10">
          <a
            href={portalHref}
            onClick={follow}
            className="flex items-center gap-4 rounded-3xl border border-line-strong bg-surface px-5 py-4 transition-colors duration-150 hover:border-ink/30"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gold-tint text-gold-deep dark:text-gold">
              <UserRound aria-hidden strokeWidth={2} className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-[16px] font-semibold text-ink">{portalNav.label}</span>
              <span className="block text-[14px] leading-snug text-ink-3">{portalNav.hint}</span>
            </span>
          </a>
          <a
            href={`tel:${business.phone.tel}`}
            onClick={() => {
              homeTrack("phone_click", { location: "menu" });
              follow();
            }}
            className={buttonClass("secondary", "lg", "w-full tabular-nums")}
          >
            <Phone aria-hidden strokeWidth={2} className="h-4 w-4 shrink-0" />
            <span>{business.phone.display}</span>
          </a>
          <a
            href={book}
            onClick={() => {
              homeTrack("book_call_click", { location: "menu" });
              follow();
            }}
            className={buttonClass("primary", "lg", "w-full")}
          >
            <span className={buttonLabelClass}>
              {navCopy.book}
            </span>
          </a>
        </div>
      </Container>
    </motion.div>
  );
}

function Brand({ href, onClick }: { href: string; onClick?: () => void }) {
  return (
    <a href={href} onClick={onClick} className="-ml-1 inline-flex h-11 shrink-0 items-center gap-2.5 rounded-full pl-1 pr-2">
      {/* Eager (it is above the fold) but low priority: React skips its automatic
          preload, so the hero photo stays the one image the page preloads. */}
      <Image src="/images/logo/TMD2_logo.svg" alt="" width={32} height={32} className="h-8 w-8" loading="eager" fetchPriority="low" />
      {/* Under 360px the mark carries the brand alone, so "Book a call" and the menu still fit; the name stays for screen readers. */}
      <span className="font-display text-[20px] font-bold tracking-[-0.02em] text-ink max-[359px]:sr-only">{business.name}</span>
    </a>
  );
}
