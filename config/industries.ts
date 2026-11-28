/**
 * The industry routes under /for (Tekmadev 3.5, Phase 3). Each industry's copy
 * (headline noun, sample conversation, photo) lives in config/home.ts; this
 * tiny module holds only the routes, so code that needs nothing else (the
 * nav's link rule, the price revalidation list in config/products.ts) never
 * pulls the homepage copy into its bundle.
 *
 * Adding a sixth industry: its slug here, then its entry in variants
 * (config/home.ts) and its photo. The type below makes a slug that is not
 * listed here a compile error there.
 */

export const INDUSTRY_SLUGS = ["home-services", "auto-services", "clinics", "professional-offices"] as const;

export type IndustrySlug = (typeof INDUSTRY_SLUGS)[number];

export function isIndustrySlug(value: string): value is IndustrySlug {
  return (INDUSTRY_SLUGS as readonly string[]).includes(value);
}

/** The homepage and its industry routes: every page that prints the homepage's live prices. */
export const HOME_FAMILY_PATHS: readonly string[] = ["/", ...INDUSTRY_SLUGS.map((slug) => `/for/${slug}`)];
