/**
 * Fixed-scope products (a one-time build fee at checkout, plus a required
 * monthly care plan), as opposed to the subscription tiers in
 * config/pricing.ts. Like tiers, this file holds METADATA only: the live
 * prices live in the `products` table and are edited from the admin
 * dashboard, which also keeps Stripe in sync.
 *
 * The build fee and the care plan are two separate checkouts. The build fee is
 * a one-time payment, paid once, in full, by card. The care plan is a
 * subscription that starts {days} days later from a card the client adds in
 * the portal, and the site is not launched until it is set up (Terms, Section
 * 5A). A one-time payment and a subscription like that run as separate Stripe
 * sessions, which is why the two stay apart.
 *
 * Tekmadev 3.5 reverses the earlier owner rule (2026-09-12) that kept the two
 * checkouts apart so a payment plan could cover the build fee. No payment plan
 * of any kind is offered, named or hinted at.
 *
 * A product id doubles as a `clients.plan_id`, so onboarding templates,
 * the portal, and the admin all treat "webline" the same way they treat
 * "grow": one string that says what the client bought.
 */
import { tierMeta } from "@/config/pricing";
import { WEBLINE_TARGET_DAYS } from "@/config/webline-delivery";

export type ProductId = "webline";

export type ProductMeta = {
  id: ProductId;
  name: string;
  /** Public sales page. */
  path: string;
  /** One line for admin lists, portal headers, and the Stripe product. */
  tagline: string;
  stripe: {
    name: string;
    description: string;
    /** Up to 22 characters; what the buyer sees on their statement. */
    statementDescriptor: string;
  };
  /** Cents. Seeds the `products` row; after that the DB is the source of truth. */
  defaultAmount: number;
  currency: "cad";
  /** One-time products carry no results guarantee. */
  guarantee: false;
  onboarding: {
    /** Whether the checklist includes a kickoff call the client must book. */
    kickoffCall: boolean;
    /** Internal go-live goal in days, for the admin tracker. Never shown to the client. */
    targetLiveDays: number;
  };
  checkout: {
    successPath: string;
    cancelPath: string;
    /** Shown under the pay button on the Stripe page. */
    submitMessage: string;
  };
  /**
   * The required monthly plan that comes with the product. Its amount and
   * start delay live in the DB (`monthly_amount`, `monthly_trial_days`).
   */
  care?: {
    name: string;
    /** Shown on the Stripe page and in the Stripe customer portal. */
    description: string;
    statementDescriptor: string;
    /** What the plan covers, in the order the sales page lists it. */
    includes: readonly string[];
    /** Cents. Seeds `monthly_amount`; after that the DB is the source of truth. */
    defaultMonthlyAmount: number;
    defaultTrialDays: number;
    /** Onboarding task completed when the plan is set up. */
    taskKey: string;
    /**
     * Appended to the one-time checkout's submit message, so the recurring
     * charge is disclosed on the payment page itself. {monthly} and {days}
     * are filled from the DB.
     */
    checkoutNote: string;
  };
};

export const productMeta: ProductMeta[] = [
  {
    id: "webline",
    name: "Webline",
    path: "/webline",
    tagline: "Custom website launched on your domain, with SEO, GEO, and AEO built in.",
    stripe: {
      name: "Webline",
      // Reaches Stripe only when the owner saves the product in Admin, Pricing (lib/product-sync.ts).
      description:
        "Custom-designed website with the SEO, GEO, and AEO foundation built in. Up to 5 pages, copy written for you, launched on your domain. You own the site, its design and its copy.",
      statementDescriptor: "TEKMADEV WEBLINE",
    },
    // Only shown if the products table cannot be read. Keep it equal to the live price (Admin, Pricing).
    defaultAmount: 99700,
    currency: "cad",
    guarantee: false,
    onboarding: { kickoffCall: false, targetLiveDays: WEBLINE_TARGET_DAYS },
    checkout: {
      successPath: "/webline?checkout=success",
      cancelPath: "/webline?checkout=cancelled",
      submitMessage:
        "Your client portal invite lands in your inbox right after payment. Your site is live as soon as your onboarding is finished.",
    },
    care: {
      name: "Webline Care",
      // Written to Stripe only when the care product is first created; the live
      // Stripe copy is edited by hand until the product sync covers it (owner checklist).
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
        "Includes Webline Care, hosting and maintenance at {monthly} a month, starting {days} days from today. You add a card for it in your portal; nothing more is charged today. Webline Care is required while we host your site and is month to month.",
    },
  },
];

export function getProductMeta(id: string | null | undefined): ProductMeta | undefined {
  if (!id) return undefined;
  return productMeta.find((p) => p.id === id);
}

export function isProductPlan(id: string | null | undefined): boolean {
  return Boolean(getProductMeta(id));
}

/** Display name for any plan id: subscription tier or one-time product. */
export function offerName(id: string | null | undefined): string | null {
  if (!id) return null;
  return tierMeta.find((t) => t.id === id)?.name ?? getProductMeta(id)?.name ?? null;
}
