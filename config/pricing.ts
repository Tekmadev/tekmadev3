/**
 * Tier METADATA only (names, blurbs, feature lists, CTA behavior). The actual
 * prices live in the `plans` table in Supabase and are edited from the admin
 * dashboard, so changing a number never requires a code change. See
 * lib/pricing-data.ts (display) and lib/plan-sync.ts (Stripe sync).
 *
 * Pricing stays private: the /start page is noindex and unlisted.
 *
 * The tier id `lets-talk` stays the id in code and in the database (Tekmadev
 * 3.5). Only its display name changed, to Scale.
 *
 * Tiers carry no results promise of any kind (retired 2026-11-27, Tekmadev
 * 3.5). What a new buyer's account records about the retired one is set in
 * lib/client-provisioning.ts, never read from this file.
 */

export type TierId = "convert" | "grow" | "lets-talk";
export type PaidTierId = "convert" | "grow";

export type TierMeta = {
  id: TierId;
  name: string;
  /** One line under the name: what the tier is for, in the spec's words. */
  promise: string;
  blurb: string;
  highlighted?: boolean;
  badge?: string;
  /**
   * Review Magnets that come with the tier. Fulfilled by the onboarding
   * template payload (review_magnet.ship), so keep the two equal.
   */
  includedReviewMagnets?: number;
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
 * Days between the setup charge and the first monthly charge of a growth plan.
 * Read by checkout, /start and the portal Plans page; never hardcode 30 elsewhere.
 */
export const PLAN_TRIAL_DAYS = 30;

/**
 * Optional banner above the plan cards on /start and the portal Plans page.
 * Tekmadev 3.5: it states scope (Convert and Grow include the website), never
 * a "free" launch offer, which is not an offer spec section 5 makes. It names
 * the two tiers because the Pilot sits on the same page and has no website.
 */
export const PROMO = {
  active: true,
  text: "Convert and Grow include your website, built to be found on Google and AI search.",
};

export const tierMeta: TierMeta[] = [
  {
    id: "convert",
    name: "Convert",
    promise: "Never lose a lead you already get.",
    blurb:
      "For a business that already gets calls and messages and loses some of them. Every call is answered, every new lead gets a reply in under a minute, and follow-up runs until the lead books or says no. Your website and 2 Review Magnets are included.",
    includedReviewMagnets: 2,
    features: [
      "Every call answered around the clock by an AI receptionist",
      "A reply to every new call, text and web form in under a minute",
      "Missed calls get a text back before the caller tries the next business",
      "Calls, texts, emails and web chat in one inbox",
      "Leads book themselves onto your calendar",
      "Follow-up until the lead books or says no",
      "Every lead and booking on one pipeline board",
      "A review request after every job, and 2 Review Magnets with your review link",
      "One dashboard that shows where each booking came from",
      "Your website, built to be found on Google and AI search",
    ],
    // Only what Grow adds. Grow is Convert plus these six (its three
    // lead-generation items and the three extras it has always included), so
    // the list stays true.
    missing: [
      "Monthly Google and AI search work that brings in new leads",
      "Google and Meta ads built and run for you. You pay the ad spend directly to Google and Meta.",
      "Landing pages built to turn ad clicks into bookings",
      "Email and SMS campaigns that wake up old leads",
      "Payments and invoicing built in",
      "A dedicated strategist on your account, plus front-of-line support",
    ],
    install: [
      "An audit of how leads reach you today, and where they slip away",
      "Your AI receptionist built and trained on your services and your answers",
      "Missed-call text-back, one shared inbox, and online booking on your calendar",
      "Follow-up messages written for your offer",
      "Your pipeline and dashboard, connected to every channel",
      "Your website, built to be found on Google and AI search",
      "2 Review Magnets made with your business name and review link",
      "Testing, launch, and training for you and your team",
    ],
    cta: { type: "checkout", label: "Start Convert" },
  },
  {
    id: "grow",
    name: "Grow",
    promise: "More qualified leads, every one of them booked.",
    blurb:
      "For a business that can take on more work. Everything in Convert, plus the work that brings in new leads: monthly Google and AI search work, Google and Meta ads we build and run, and landing pages. You pay the ad spend directly to Google and Meta.",
    highlighted: true,
    badge: "Flagship",
    includedReviewMagnets: 2,
    features: [
      "Everything in Convert, plus:",
      "Monthly Google and AI search work, so more of the right people find you",
      "Google and Meta ads built and run for you. You pay the ad spend directly to Google and Meta.",
      "Landing pages built to turn ad clicks into bookings",
      "Every new lead answered, followed up and booked by the same system",
      // Grow included these before 3.5 and still does: removing scope needs the
      // owner (owner checklist).
      "Email and SMS campaigns that wake up old leads",
      "Payments and invoicing built in",
      "A dedicated strategist on your account, plus front-of-line support",
    ],
    install: [
      "Everything in the Convert build, plus:",
      "Your offer sharpened, so the ads have something worth clicking",
      "Google and Meta ad accounts, tracking and your first campaigns built",
      "Ad creative and copy produced for launch",
      "Landing pages built for your first campaigns",
      "A search plan for Google and AI search, ready for the monthly work",
    ],
    cta: { type: "checkout", label: "Start Grow" },
  },
  {
    id: "lets-talk",
    name: "Scale",
    promise: "Custom software, integrations and AI agents.",
    blurb:
      "Built around how your business runs, for a business that has outgrown a packaged plan. A business with several locations is one case of it.",
    features: [
      "Custom software built around how your business runs",
      "Integrations with the systems you already use",
      "AI agents that take on work your team does by hand",
      "Rollout across several locations or brands",
    ],
    cta: { type: "contact", label: "Book a call", href: "/#book" },
  },
];

export function getTierMeta(id: string): TierMeta | undefined {
  return tierMeta.find((t) => t.id === id);
}
