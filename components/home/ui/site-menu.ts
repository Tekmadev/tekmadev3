import { useSyncExternalStore } from "react";

// No "use client" on purpose: plain functions and a hook, only ever called
// from client components (components/Nav.tsx and the phone sticky bar).

/**
 * Whether the phone menu (components/Nav.tsx MobileMenu) is open, shared so
 * more than one button can open it. On the homepage family the header scrolls
 * away on phones, so the sticky bar carries a menu button too; both open the
 * same menu, and closing it returns focus to whichever button opened it.
 */
let open = false;
let opener: HTMLElement | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Opens the menu; `from` is the button that opened it, where focus goes back on close. */
export function openSiteMenu(from: HTMLElement | null): void {
  opener = from;
  if (open) return;
  open = true;
  emit();
}

export function closeSiteMenu(): void {
  if (!open) return;
  open = false;
  emit();
}

/** The button that opened the menu last, if it is still on the page and visible. */
export function siteMenuOpener(): HTMLElement | null {
  if (!opener || !opener.isConnected || opener.getClientRects().length === 0) return null;
  return opener;
}

export function useSiteMenuOpen(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => open,
    () => false,
  );
}

/** The id of the menu dialog, for aria-controls on every button that opens it. */
export const SITE_MENU_ID = "site-menu";
