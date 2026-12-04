import { usePathname } from "next/navigation";
import { isIndustrySlug } from "@/config/industries";

// No "use client" on purpose: the two pure helpers are safe on the server,
// and the hook is only ever called from client components.

/**
 * `/` and the real industry routes (`/for/home-services` and the rest): the
 * homepage family, where the visitor's industry lives on the page. Any other
 * `/for/...` is a 404 page, which has none of the homepage's sections, so its
 * links must stay `/#x`.
 */
export function isHomeFamily(pathname: string | null | undefined): boolean {
  if (pathname === "/") return true;
  if (!pathname?.startsWith("/for/")) return false;
  return isIndustrySlug(pathname.slice("/for/".length).replace(/\/$/, ""));
}

/**
 * On the homepage family a `/#x` link becomes `#x`, so a click scrolls the page
 * the visitor is on and never drops their industry (a `/#x` from `/for/clinics`
 * or `/?for=auto` would load `/` and reset it). Elsewhere links stay `/#x`.
 */
export function localHref(href: string, home: boolean): string {
  return home && href.startsWith("/#") ? href.slice(1) : href;
}

/** Client components only. */
export function useHomeFamily(): boolean {
  return isHomeFamily(usePathname());
}
