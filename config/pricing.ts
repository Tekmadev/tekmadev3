/**
 * Tier METADATA only (names, blurbs, feature lists, CTA behavior). The actual
 * prices live in the `plans` table in Supabase and are edited from the admin
 * dashboard, so changing a number never requires a code change. See
 * lib/pricing-data.ts (display) and lib/plan-sync.ts (Stripe sync).
 *
 * Pricing stays private: the /start page is noindex and unlisted.
 */

export type TierId = "convert" | "grow" | "lets-talk";
export type PaidTierId = "convert" | "grow";

export type TierMeta = {
  id: TierId;
  name: string;
  blurb: string;
  highlighted?: boolean;
  badge?: string;
  /**
   * The bookings guarantee was retired on 2026-11-27 (Tekmadev 3.5). Kept as a
   * field because provisioning (lib/client-provisioning.ts) and the admin plan
   * options (lib/admin-api/clients/core/labels.ts) read it; it stays false on
   * every tier so new buyers are never marked guarantee-eligible. A plan change
   * in the admin no longer recomputes eligibility from it. Clients already
   * marked eligible keep their portal tracker: that machinery reads
   * clients.guarantee_eligible, not this.
   */
  guarantee: boolean;
  features: string[];
  /** Higher-tier items this plan does NOT get. Shown as a "what you give up" list
   *  to make the next tier up feel like the better deal (loss aversion). */
  missing?: string[];
  /**
   * What the one-time fee buys, itemized. A bare "$4,997 setup" reads like a
   * toll; the same number next to the work it pays for reads like a build.
   * Only list work that tier actually includes, and never attach dollar
   * "values" we cannot back up.
   */
  install?: string[];
  cta: { type: "checkout"; label: string } | { type: "contact"; label: string; href: string };
};

/**
 * The customer-facing name of the one-time fee. Internally (database columns,
 * Stripe sync, coupon scopes, the Terms' defined term) it is still "setup".
 */
export const INSTALL_NAME = "Build & Install";

/**
 * Optional banner above the plan cards on /start and the portal Plans page.
 * Tekmadev 3.5: it states scope (every plan includes the website), never a
 * "free" launch offer, which is not an offer spec section 5 makes.
 */
export const PROMO = {
  active: true,
  text: "Every plan includes your website, built to be found on Google and AI search.",
};

export const tierMeta: TierMeta[] = [
  {
    id: "convert",
    name: "Convert",
    blurb:
      "The capture-and-convert system. Stop losing leads to missed calls and slow replies. Every inquiry answered, qualified, and booked, automatically.",
    guarantee: false,
    features: [
      "Every call answered around the clock and every message replied to in under a minute, so no job goes to voicemail",
      "Missed calls get an instant text back, before they try your competitor",
      "Calls, texts, emails, and web chat in one inbox, nothing slips through",
      "Leads book themselves onto your calendar, no phone tag",
      "12 automatic follow-ups chase every lead so none go cold on you",
      "Every lead and deal on one pipeline board, nothing forgotten",
      "Every customer asked for a review automatically after the job",
      "One dashboard shows where each booking came from",
      "Your website, built to be found on Google and AI search",
    ],
    missing: [
      "Google and Meta ads built and run for you. You pay the ad spend directly to Google and Meta.",
      "Landing pages that turn clicks into bookings",
      "Email and SMS campaigns that turn old leads into new revenue",
      "A dedicated strategist on your account, plus front-of-line support",
    ],
    install: [
      "A full audit of how leads reach you today, and exactly where they leak",
      "Your AI receptionist built and trained on your business, your services, your answers",
      "Missed-call text back, one shared inbox, and online booking wired to your calendar",
      "12 follow-up messages written for your offer",
      "Your pipeline and dashboard set up and wired to every channel",
      "Your professional website, built to be found on Google and AI search",
      "Testing, launch, and training for you and your team",
    ],
    cta: { type: "checkout", label: "Get started" },
  },
  {
    id: "grow",
    name: "Grow",
    blurb:
      "The full done-for-you growth engine. Everything that captures and converts, plus the marketing that fills the top of the funnel. We run all of it. Ad spend is separate, and you pay it directly to Google and Meta.",
    highlighted: true,
    badge: "Flagship",
    guarantee: false,
    features: [
      "Everything in Convert, plus:",
      "A website built to get you found on Google and AI search",
      "Google and Meta ads built and run for you. You pay the ad spend directly to Google and Meta.",
      "Landing pages that turn clicks into bookings",
      "Review requests after every job, and your reviews looked after",
      "Email and SMS campaigns that turn old leads into new revenue",
      "Payments and invoicing built in, get paid without the back-and-forth",
      "A dedicated strategist on your account, plus front-of-line support",
    ],
    install: [
      "Everything in the Convert build, plus:",
      "Your offer sharpened, so the ads have something worth clicking",
      "Google and Meta ad accounts, tracking, and your first campaigns built",
      "The ads themselves: creative and copy produced for launch",
      "Funnels and landing pages built to turn clicks into bookings",
      "Email and SMS campaigns written to wake up your old leads",
      "Review management and payments connected",
    ],
    cta: { type: "checkout", label: "Get started" },
  },
  {
    id: "lets-talk",
    name: "Let's Talk",
    blurb:
      "Custom, enterprise-grade growth for multi-location brands and teams that need the best of everything, scoped one-to-one.",
    guarantee: false,
    features: [
      "Everything in Grow, plus:",
      "Multi-location / multi-brand rollout",
      "Custom AI agents & deep integrations",
      "Memberships, communities & courses",
      "A dedicated growth team",
      "Custom SLAs & reporting",
    ],
    cta: { type: "contact", label: "Book a call", href: "/#book" },
  },
];

export function getTierMeta(id: string): TierMeta | undefined {
  return tierMeta.find((t) => t.id === id);
}
