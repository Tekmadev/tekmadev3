/**
 * One-time products and care levels, as opposed to the subscription tiers in
 * config/pricing.ts: Webline (a website, one payment, plus a required monthly
 * care plan), Webline Plus (a care level of Webline), the Review Magnet (a
 * shipped review stand) and the Pilot (a 21-day run, one payment). Like tiers,
 * this file holds METADATA only: the live prices live in the `products` table
 * and are edited from the admin dashboard, which also keeps Stripe in sync.
 *
 * Webline's build fee and its care plan are two separate checkouts. The build
 * fee is a one-time payment, paid once, in full, by card. The care plan is a
 * subscription that starts {days} days later from a card the client adds in
 * the portal, and the site is not launched until it is set up (Terms, Section
 * 5A). A one-time payment and a subscription like that run as separate Stripe
 * sessions, which is why the two stay apart.
 *
 * Tekmadev 3.5 reverses the earlier owner rule (2026-09-12) that kept the two
 * checkouts apart so a payment plan could cover the build fee. No payment plan
 * of any kind is offered, named or hinted at.
 *
 * A product that provisions a client (`provisionsClient`) doubles as a
 * `clients.plan_id` (Webline, Pilot). A care level and a shipped product never
 * become a plan.
 */
import { tierMeta, type PaidTierId } from "@/config/pricing";
import { WEBLINE_TARGET_DAYS } from "@/config/webline-delivery";
import { HOME_FAMILY_PATHS } from "@/config/industries";

export type ProductId = "webline" | "webline_plus" | "review_magnet" | "pilot";

/**
 * standalone: a one-time checkout from a page; may provision a client (Webline, Pilot).
 * care_level: another care plan for a parent product, sold only at the portal
 *             care step (Webline Plus). amount = one-time setup, monthly = the plan.
 * physical:   a shipped good, one-time, adjustable quantity, never an account (Review Magnet).
 */
export type ProductKind = "standalone" | "care_level" | "physical";

export type ShippingCountry = "CA" | "US";

export type ProductMeta = {
  id: ProductId;
  kind: ProductKind;
  name: string;
  /** Public page the admin links to. Webline Plus: the parent page. */
  path: string;
  /** One line for admin lists, portal headers, and the Stripe product. */
  tagline: string;
  /** One-line promise for cards (Pilot, Review Magnet). */
  promise?: string;
  /** What it includes, in display order (Pilot, Review Magnet). Care levels use care.includes. */
  includes?: readonly string[];
  /**
   * Admin, coupon and API label for the one-time amount: "One-time fee", "Setup fee", "Unit price", "Pilot fee".
   * Also lowercased into sentences ("Review Magnet: unit price", "the unit price is still $197"), so it must read as a noun.
   */
  amountLabel: string;
  stripe: {
    name: string;
    description: string;
    /** Up to 22 characters; what the buyer sees on their statement. */
    statementDescriptor: string;
    /** Site path of the image Stripe shows on Checkout, or null for none. */
    imagePath: string | null;
    /** Stripe Tax product code. Unset: the account default. */
    taxCode?: string;
  };
  /** Cents. Seeds the row; after that the DB is the source of truth. */
  defaultAmount: number;
  currency: "cad";
  /** A paid order creates or updates a portal account with this id as plan_id. */
  provisionsClient: boolean;
  /** Where a checkout may start. Enforced on the server, never trusted from the page. */
  sellFrom: { publicCheckout: boolean; portalPlans: boolean };
  /** Extra paths to revalidate when the price is saved (meta.path is always revalidated). */
  revalidate: readonly string[];
  /** care_level only: the product whose care plan this replaces. */
  parent?: ProductId;
  /** physical only. */
  quantity?: { min: number; max: number };
  shipping?: { countries: readonly ShippingCountry[] };
  /** Review Magnets that come with this product. Fulfilled by the onboarding template payload; keep equal. */
  includedReviewMagnets?: number;
  /** A client on this plan may move to these tiers from the portal (Pilot). */
  upgradeTo?: readonly PaidTierId[];
  /** What was paid for this product is credited toward the tier setup on upgrade (Pilot). */
  creditsTowardSetup?: boolean;
  /** provisionsClient products only. */
  onboarding?: {
    /** Internal go-live goal in days, for the admin tracker. Never shown to the client. */
    targetLiveDays: number;
    /** The in-app welcome notification body when the run starts. */
    welcomeBody: string;
  };
  /** provisionsClient products only: how the portal frames the account. */
  portal?: { kind: "website" | "pilot"; bookings: boolean };
  checkout: {
    successPath: string;
    cancelPath: string;
    /** Shown under the pay button. Care levels: unused, the care step uses care.submitMessage. */
    submitMessage: string;
  };
  /**
   * The monthly care plan that comes with the product (Webline), or the plan a
   * care level sells (Webline Plus). Its amount and start delay live in the DB
   * (`monthly_amount`, `monthly_trial_days`).
   */
  care?: {
    name: string;
    /** Stripe monthly product description. Kept in step on every Save (reconcileCareCopy). */
    description: string;
    statementDescriptor: string;
    /** What the plan covers, in the order the sales page lists it. */
    includes: readonly string[];
    /** Cents. Seeds `monthly_amount`; after that the DB is the source of truth. */
    defaultMonthlyAmount: number;
    defaultTrialDays: number;
    /** Onboarding task completed when this plan is set up. Every level of one parent shares it. */
    taskKey: string;
    /**
     * Appended to the parent's one-time checkout message, so the recurring
     * charge is disclosed on the payment page itself. {monthly} and {days} are
     * filled from the DB. "" on a care level (never used).
     */
    checkoutNote: string;
    /** Closing sentence on the care checkout page, after the charge sentence. */
    submitMessage: string;
    /** Shown above the care fields in Admin, Pricing. */
    adminNote: string;
  };
};

/** Order: webline, webline_plus, review_magnet, pilot. It is the order of the admin page, the admin API and the test catalog. */
export const productMeta: ProductMeta[] = [
  {
    id: "webline",
    kind: "standalone",
    name: "Webline",
    path: "/webline",
    tagline: "Custom website launched on your domain, with SEO, GEO, and AEO built in.",
    amountLabel: "One-time fee",
    stripe: {
      name: "Webline",
      // Reaches Stripe only when the owner saves the product in Admin, Pricing (lib/product-sync.ts).
      description:
        "Custom-designed website with the SEO, GEO, and AEO foundation built in. Up to 5 pages, copy written for you, launched on your domain, and 1 Review Magnet included. You own the site, its design and its copy.",
      statementDescriptor: "TEKMADEV WEBLINE",
      imagePath: "/webline/opengraph-image",
    },
    // Only shown if the products table cannot be read. Keep it equal to the live price (Admin, Pricing).
    defaultAmount: 99700,
    currency: "cad",
    provisionsClient: true,
    sellFrom: { publicCheckout: true, portalPlans: true },
    // The homepage, its industry routes (/for/*, from config/industries.ts, so a new
    // industry is covered too) and llms.txt carry the Webline price.
    revalidate: [...HOME_FAMILY_PATHS, "/llms.txt"],
    includedReviewMagnets: 1,
    onboarding: {
      targetLiveDays: WEBLINE_TARGET_DAYS,
      welcomeBody:
        "Your build has started. Two quick things to do today: accept your agreement and tell us about your business. We start designing the moment we have them.",
    },
    portal: { kind: "website", bookings: false },
    checkout: {
      successPath: "/webline?checkout=success",
      cancelPath: "/webline?checkout=cancelled",
      submitMessage:
        "Your client portal invite lands in your inbox right after payment. Your site is live as soon as your onboarding is finished.",
    },
    care: {
      name: "Webline Care",
      // Kept in step with Stripe on every Save in Admin, Pricing (lib/product-sync.ts reconcileCareCopy).
      description:
        "Hosting and maintenance for your Webline site: secure hosting with SSL, security updates, uptime monitoring, backups and small content edits. Webline Care is required for as long as we host your site, and it is month to month.",
      statementDescriptor: "TEKMADEV CARE",
      includes: [
        "Fast, secure hosting with SSL",
        "Security and software updates",
        "Uptime monitoring and backups",
        "Small text and image edits, on request",
        "SEO, GEO, and AEO foundation kept current",
      ],
      defaultMonthlyAmount: 7700,
      defaultTrialDays: 30,
      taskKey: "webline.welcome.care_plan",
      checkoutNote:
        "Includes a hosting and care plan, Webline Care at {monthly} a month, starting {days} days from today. You add a card for it in your portal; nothing more is charged today. A care plan is required while we host your site and is month to month.",
      submitMessage:
        "Webline Care is required while we host your site and is month to month. You can cancel from your portal, and we move your site to hosting in your name when you ask.",
      adminNote:
        "Required for as long as we host the site. Month to month. If the client cancels, we move the site to hosting in their name when they ask.",
    },
  },
  {
    id: "webline_plus",
    kind: "care_level",
    parent: "webline",
    name: "Webline Plus",
    path: "/webline",
    tagline: "Webline Care, plus missed-call text-back, review requests and monthly search upkeep.",
    amountLabel: "Setup fee",
    stripe: {
      name: "Webline Plus setup",
      description:
        "One-time setup for Webline Plus: missed-call text-back and review requests connected to your Webline site.",
      statementDescriptor: "TEKMADEV PLUS SETUP",
      imagePath: null,
    },
    defaultAmount: 49700,
    currency: "cad",
    provisionsClient: false,
    sellFrom: { publicCheckout: false, portalPlans: false },
    // The homepage family and llms.txt print the Plus line while Plus is on sale
    // (with this setup fee), and /webline (its path, always revalidated) prints
    // the Plus card and the Plus FAQ.
    revalidate: [...HOME_FAMILY_PATHS, "/llms.txt"],
    checkout: {
      successPath: "/billing?care=success",
      cancelPath: "/billing?care=cancelled",
      submitMessage: "", // unused for a care level
    },
    care: {
      name: "Webline Plus",
      description:
        "Webline Care for your Webline site, plus missed-call text-back, a review request after every job, and monthly upkeep of how you show up on Google and AI search. A care plan is required for as long as we host your site, and it is month to month.",
      statementDescriptor: "TEKMADEV PLUS",
      includes: [
        "Everything in Webline Care",
        "Missed calls get a text back, so the caller does not move on",
        "A review request after every job",
        "Monthly search upkeep for Google and AI search",
      ],
      defaultMonthlyAmount: 29700,
      defaultTrialDays: 30,
      // Shared with Webline Care: either level ticks the same checklist step.
      taskKey: "webline.welcome.care_plan",
      checkoutNote: "",
      submitMessage:
        "Webline Plus includes Webline Care. A care plan is required while we host your site, and it is month to month. You can cancel from your portal, and we move your site to hosting in your name when you ask.",
      adminNote:
        "A care level for Webline. Clients pick it instead of Webline Care at the care step in their portal. The setup is charged at that checkout; the monthly starts after the delay below, counted from the Webline purchase. Moving a client already on Webline Care is done by hand (docs/3.5/PHASE2_DESIGN.md, section 11).",
    },
  },
  {
    id: "review_magnet",
    kind: "physical",
    name: "Review Magnet",
    // The homepage has its section (#review-magnet). There is no public buy button yet: before
    // ticking Purchasable, give it a buy path and point successPath and cancelPath (below) at a
    // page that confirms the order; the homepage ignores ?checkout= (owner checklist, Phase 3).
    path: "/",
    tagline: "A custom-branded review stand. One tap or scan opens your Google review page.",
    promise: "More reviews from the customers you already have.",
    includes: [
      "NFC and a QR code on one stand",
      "Your business name on it",
      "Opens your Google review page in one tap or scan",
      "Shipped to you in Canada or the United States",
    ],
    amountLabel: "Unit price",
    stripe: {
      name: "Review Magnet",
      description:
        "A custom-branded review stand with NFC and a QR code. One tap or scan opens your Google review page. Made with your business name and shipped to you.",
      statementDescriptor: "TEKMADEV REVIEW MAGNET",
      // Not set yet: the homepage shows a generated scene around KeyFoby's real disc; the Stripe
      // product image waits for the owner's own product photo (owner checklist, Assets).
      imagePath: null,
      taxCode: "txcd_99999999", // General, tangible goods. Owner confirms with the accountant.
    },
    defaultAmount: 19700,
    currency: "cad",
    provisionsClient: false,
    sellFrom: { publicCheckout: true, portalPlans: false },
    // The homepage family and llms.txt print the price while the magnet is on sale.
    revalidate: [...HOME_FAMILY_PATHS, "/llms.txt"],
    quantity: { min: 1, max: 10 },
    shipping: { countries: ["CA", "US"] },
    checkout: {
      successPath: "/?checkout=success&offer=review_magnet",
      cancelPath: "/?checkout=cancelled&offer=review_magnet",
      submitMessage:
        "We make your stand with the business name and review link you enter above, then ship it to your address. Your receipt is emailed to you.",
    },
  },
  {
    id: "pilot",
    kind: "standalone",
    name: "Pilot",
    path: "/start",
    tagline: "A 21-day run on the leads you already get.",
    promise: "21 days on the leads you already get.",
    includes: [
      "Missed calls get a text back before the caller tries the next business",
      "A reply to every new call, text and web form in under a minute",
      "Follow-up until the lead books or says no",
      "Online booking onto your calendar",
      "A results call at the end, with every lead it handled and every booking it made",
    ],
    amountLabel: "Pilot fee",
    stripe: {
      name: "Tekmadev Pilot",
      description:
        "A 21-day run on the leads your business already gets: missed-call text-back, a reply to every new lead in under a minute, follow-up and online booking. If you move to Convert or Grow from your client portal, what you paid comes off the setup.",
      statementDescriptor: "TEKMADEV PILOT",
      imagePath: null,
    },
    defaultAmount: 149700,
    currency: "cad",
    provisionsClient: true,
    sellFrom: { publicCheckout: true, portalPlans: false },
    revalidate: [],
    upgradeTo: ["convert", "grow"],
    creditsTowardSetup: true,
    onboarding: {
      targetLiveDays: 7, // internal admin target, owner to confirm (owner checklist)
      welcomeBody: "Your Pilot has started. Two quick things to do today: tell us about your business and book your kickoff call.",
    },
    portal: { kind: "pilot", bookings: true },
    checkout: {
      successPath: "/start?checkout=success&offer=pilot",
      cancelPath: "/start?checkout=cancelled",
      submitMessage:
        "Your client portal invite lands in your inbox right after payment. If you move to Convert or Grow from your client portal, what you paid for the Pilot comes off the setup.",
    },
  },
];

export function getProductMeta(id: string | null | undefined): ProductMeta | undefined {
  if (!id) return undefined;
  return productMeta.find((p) => p.id === id);
}

/** Products that can be a clients.plan_id, in productMeta order. */
export function planProducts(): ProductMeta[] {
  return productMeta.filter((p) => p.provisionsClient);
}

/** The parent's own care plan first, then every care_level whose parent is parentId. [] when the parent has no care. */
export function careLevelsOf(parentId: string): ProductMeta[] {
  const parent = getProductMeta(parentId);
  if (!parent?.care) return [];
  return [parent, ...productMeta.filter((p) => p.kind === "care_level" && p.parent === parent.id && Boolean(p.care))];
}

/** True when a client on planId may buy tierId from the portal as an upgrade. */
export function canUpgrade(planId: string | null | undefined, tierId: string): boolean {
  const from = getProductMeta(planId);
  return Boolean(from?.upgradeTo?.some((t) => t === tierId));
}

/** Display name for any plan id: subscription tier or one-time product. */
export function offerName(id: string | null | undefined): string | null {
  if (!id) return null;
  return tierMeta.find((t) => t.id === id)?.name ?? getProductMeta(id)?.name ?? null;
}
