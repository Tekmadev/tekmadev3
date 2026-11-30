"use client";

import { navCopy } from "@/config/site";

/**
 * "Skip to content", first in the tab order on every public page (WCAG 2.4.1).
 * <main id="main"> is not focusable at rest (a click on plain text must never
 * move the Tab start point to the top), so it takes tabindex=-1 for this one
 * jump and gives it back when focus moves on. The link's own #main navigation
 * still scrolls and updates the address. Rendered by Nav on every page that
 * has the site header, and by the /grow layout.
 */
function focusMain() {
  const main = document.getElementById("main");
  if (!main) return;
  main.setAttribute("tabindex", "-1");
  main.focus({ preventScroll: true });
  main.addEventListener("blur", () => main.removeAttribute("tabindex"), { once: true });
}

export function SkipLink(): React.JSX.Element {
  return (
    <a
      href="#main"
      onClick={focusMain}
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[70] focus:inline-flex focus:h-11 focus:items-center focus:rounded-full focus:bg-ink focus:px-5 focus:text-[15px] focus:font-medium focus:text-bg"
    >
      {navCopy.skip}
    </a>
  );
}
