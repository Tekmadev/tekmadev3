/**
 * The homepage as data (Tekmadev 3.5, Phase 3). Every visible string on `/`
 * and `/for/*` lives here or in config/site.ts, so a copy change never touches
 * a component. The copy sheet is docs/3.5/PHASE3_DESIGN.md section 2; the shape
 * is its section 3.
 *
 * Pure data and pure functions only. Client components import this file, so it
 * imports nothing server-only: no lib/products-data, no Supabase. Live prices
 * reach the page as a HomePrices object built on the server
 * (components/home/ui/prices.ts) and passed down as props.
 *
 * Every string follows the 3.5 rules (master prompt sections 3 and 6): only the
 * section 6 claims, each with the words that must appear with it; no delivery
 * day count and no "first month free" until the owner turns the goLive
 * switches on; prices only from the products table, always with CAD; the
 * primary button is "Book a call"; a customer result is a booking.
 */
import { business, canadian } from "@/config/site";
import type { IndustrySlug } from "@/config/industries";
import type { ToolId } from "@/config/tools";

// The free tools and the industry routes live in small modules of their own (the
// nav needs them without the rest of this file); they are re-exported here so
// the homepage reads everything from one place.
export { tools, liveTools, toolById, toolsIntro, type HomeTool, type ToolId } from "@/config/tools";
export type { IndustrySlug } from "@/config/industries";

/* ---------- switches (owner decisions D1, D2) ---------- */

export type GoLive = {
  /** D1. Days from the end of onboarding to a live Webline site. null prints no number. */
  dayCount: number | null;
  /** D2. Print "Live on the date we agree, or your first month is free". */
  firstMonthFree: boolean;
};

/**
 * Both off until the owner decides D1 and D2 (docs/3.5/OWNER_CHECKLIST.md).
 * Turning one on restores the reference sentences in the Webline card, "What
 * we put in writing" and the FAQ, with no other code change. Re-read those
 * sentences before flipping a switch: they become a written promise.
 */
export const goLive: GoLive = { dayCount: null, firstMonthFree: false };

/* ---------- industry variants ---------- */

export type VariantId = "any" | "home" | "auto" | "clinic" | "office";

export type ThreadCopy = {
  /** The customer's first message. */
  ask: string;
  /** The reply that offers two times. */
  offer: string;
  /** The customer's pick. */
  pick: string;
  /** The confirmation. */
  done: string;
  /** Booked card title, "Booked · Thu 9:30 AM" (U+00B7 middle dot). */
  slot: string;
};

export type HeroImage = {
  /** /images/hero/{id}.jpg, one swappable file per industry. */
  src: string;
  width: number;
  height: number;
  alt: string;
  /** The same scene after hours, shown in dark mode. Without it, dark mode shows the day photo slightly dimmed. */
  nightSrc?: string;
};

export type IndustryVariant = {
  id: VariantId;
  /** Route under /for. null for "any", which is the homepage itself. */
  slug: IndustrySlug | null;
  /** Chip text. */
  label: string;
  /** Line 2 of the h1. */
  noun: string;
  thread: ThreadCopy;
  image: HeroImage;
};

/**
 * Each industry has a day photo and the same scene after hours for dark mode
 * (`{id}-night.jpg`, edge-aligned to the day photo). To show the day photo,
 * dimmed, in dark mode instead, drop `nightSrc`.
 */
function heroImage(id: VariantId, alt: string): HeroImage {
  return { src: `/images/hero/${id}.jpg`, width: 1280, height: 1600, alt, nightSrc: `/images/hero/${id}-night.jpg` };
}

/**
 * Order is chip order. Adding a sixth industry is one entry here plus one
 * image (and its slug in INDUSTRY_SLUGS, config/industries.ts). The phone is
 * as tall as the tallest thread at every width (all five are laid out in one
 * cell), so thread copy can change freely.
 */
export const variants: readonly IndustryVariant[] = [
  {
    id: "any",
    slug: null,
    label: "Any service business",
    noun: "customers",
    thread: {
      ask: "Hi, do you have anything open this week?",
      offer: "We do. Thursday 9:30 AM or Friday 1:00 PM. Which works better?",
      pick: "Thursday 9:30",
      done: "Booked for Thursday at 9:30 AM. You will get a reminder the day before.",
      slot: "Booked · Thu 9:30 AM",
    },
    image: heroImage("any", "A tidy front counter with an appointment book and a brass bell"),
  },
  {
    id: "home",
    slug: "home-services",
    label: "Home services",
    noun: "homeowners",
    thread: {
      ask: "Need a quote for a backyard patio, about 400 sq ft.",
      offer: "Happy to help. We can come measure Thursday 9:30 AM or Saturday 11:00 AM. Which works?",
      pick: "Saturday 11",
      done: "Booked for Saturday at 11:00 AM. Send photos here anytime.",
      slot: "Booked · Sat 11:00 AM",
    },
    image: heroImage("home", "A contractor's tool belt and plans on a truck tailgate beside new pavers"),
  },
  {
    id: "auto",
    slug: "auto-services",
    label: "Auto services",
    noun: "drivers",
    thread: {
      ask: "Lost my only key for a 2019 Civic. Can you make one today?",
      offer: "Yes. A tech can be there at 3:15 PM or 5:00 PM. Which works?",
      pick: "3:15",
      done: "Booked for 3:15 PM today. You will get a text when the tech is on the way.",
      slot: "Booked · Today 3:15 PM",
    },
    image: heroImage("auto", "Car keys and fobs laid out on a workshop bench"),
  },
  {
    id: "clinic",
    slug: "clinics",
    label: "Clinics",
    noun: "patients",
    thread: {
      ask: "Looking to book a cleaning. I am a new patient.",
      offer: "Welcome. We have Tuesday 10:00 AM or Wednesday 4:30 PM. Which works?",
      pick: "Wednesday 4:30",
      done: "Booked for Wednesday at 4:30 PM. A new patient form is on its way.",
      slot: "Booked · Wed 4:30 PM",
    },
    image: heroImage("clinic", "A quiet clinic reception desk with two waiting chairs"),
  },
  {
    id: "office",
    slug: "professional-offices",
    label: "Professional offices",
    noun: "clients",
    thread: {
      ask: "I need to talk to someone about a lease dispute.",
      offer: "We can help. A 30-minute consultation is open Monday 2:00 PM or Tuesday 11:00 AM. Which works?",
      pick: "Monday 2",
      done: "Booked for Monday at 2:00 PM. A confirmation email is on its way.",
      slot: "Booked · Mon 2:00 PM",
    },
    image: heroImage("office", "A professional office desk with a leather portfolio and brass lamp"),
  },
];

/** The variant with this id. Throws on an unknown id, so a renamed id fails loudly instead of rendering nothing. */
export function variantById(id: VariantId): IndustryVariant {
  const v = variants.find((x) => x.id === id);
  if (!v) throw new Error(`config/home: no industry variant with id "${id}"`);
  return v;
}

export function variantBySlug(slug: string): IndustryVariant | undefined {
  return variants.find((x) => x.slug !== null && x.slug === slug);
}

/** A ?for= value: an id ("home") or a slug ("home-services"). Anything else: undefined. */
export function variantFromParam(value: string | null | undefined): IndustryVariant | undefined {
  if (!value) return undefined;
  const v = value.trim().toLowerCase();
  if (!v) return undefined;
  return variants.find((x) => x.id === v) ?? variantBySlug(v);
}

/** The four routes under /for, for generateStaticParams. */
export const industrySlugs: readonly IndustrySlug[] = variants.flatMap((v) => (v.slug ? [v.slug] : []));

/* ---------- hero and demo ---------- */

export const hero: {
  headline: { line1: string; line3: string; accent3: string; accent4: string };
  legend: string;
  lede: string;
  primaryCta: { label: string; href: "#book" };
  demoCta: string;
  /** The number between the two halves comes from business.phone, always as a tel: link. */
  phoneLine: { before: string; after: string };
} = {
  // Line 2 is the active variant's noun. Accent words are gold (large text only).
  headline: { line1: "We bring you", line3: "who are", accent3: "ready", accent4: "to book." },
  legend: "Show me this for",
  lede: "We build the website that gets you found on Google and in AI answers, the system that replies to every lead in under a minute, and the booking flow that puts them on your calendar. One team builds it, runs it and answers for the result.",
  primaryCta: { label: "Book a 30-minute call", href: "#book" },
  demoCta: "Watch it answer a lead",
  // Owner input 2026-11-28: the company number answers with an AI receptionist.
  // It never asks a visitor for a number to text.
  phoneLine: { before: "Want to hear it on your own phone? Call", after: "and our AI receptionist answers." },
};

export const demo: {
  business: string;
  avatar: string;
  answeredBy: string;
  missedCall: string;
  greeting: string;
  bookedNote: string;
  caption: string;
  /** Screen readers only: the conversation is read once, from a visually hidden list. */
  sr: { business: string; customer: string; missedCall: string };
} = {
  business: "Your business",
  avatar: "YB",
  answeredBy: "Answered by Tekmadev",
  missedCall: "Missed call · 2:14 PM",
  greeting: "Hi, thanks for calling. Sorry we missed you. What can we help with?",
  bookedNote: "Added to your calendar",
  // A sample, never a measured result: no timestamps and no "replied in N seconds".
  caption: "Sample conversation. Yours is written around your services, prices and hours.",
  sr: { business: "Your business", customer: "Customer", missedCall: "Missed call, 2:14 PM" },
};

/** The missed-call demo as a section of its own on /tools (Phase 4). Also llms.txt. */
export const toolsDemo = {
  id: "missed-call-demo",
  /** Its name in lists (the /tools ItemList JSON-LD, llms.txt). */
  name: "Missed-call demo",
  heading: "Watch a missed call turn into a booking.",
  body: "Pick your kind of business and press play. When you miss a call, the system texts the caller back, answers the question, offers two times and books the one they pick. Every call, form and message gets a reply in under a minute, day or night.",
  book: "Book a call",
  /** One sentence for llms.txt. */
  summary:
    "A sample conversation on the free tools page: pick a kind of business and watch a missed call get a text back, two times offered and a booking made. A client's own conversation is written around their services, prices and hours.",
} as const;

/* ---------- prices (filled on the server, components/home/ui/prices.ts) ---------- */

export type HomePrices = {
  /** "$997 CAD". null when the webline row is missing. */
  weblinePrice: string | null;
  /** Webline Care monthly. null when the row is missing or has no monthly amount. */
  careMonthly: string | null;
  /** Webline Plus monthly. Only while Plus is on sale at the care step. */
  plusMonthly: string | null;
  /** Webline Plus one-time setup. Only when Plus is on sale and the setup is above 0. */
  plusSetup: string | null;
  /** Review Magnet unit price. Only while the magnet is on sale (row exists, active, live price). */
  magnetPrice: string | null;
  /** The same values in cents for JSON-LD; null wherever the string is null. */
  cents: {
    webline: number | null;
    care: number | null;
    plusMonthly: number | null;
    plusSetup: number | null;
    magnet: number | null;
  };
  /** "CAD". */
  currency: string;
};

/** No prices at all: every price clause drops. The fallback when the products table cannot be read. */
export const NO_PRICES: HomePrices = {
  weblinePrice: null,
  careMonthly: null,
  plusMonthly: null,
  plusSetup: null,
  magnetPrice: null,
  cents: { webline: null, care: null, plusMonthly: null, plusSetup: null, magnet: null },
  currency: "CAD",
};

/* ---------- proof ledger ---------- */

/** Stable ids, so other pages pick ledger items by id (ledgerItems()), never by position or label. */
export type LedgerId = "keyfoby-leads" | "keyfoby-reviews" | "fixible" | "built";

export type LedgerItem = { id: LedgerId; figure: string; label: string; note: string };

/**
 * Four numbers, each with its source line. Every one is a spec section 6
 * claim with the words that must appear with it ("about 18 months", "our own
 * repair shop", and KeyFoby's two halves: what we built, including help
 * building his ads, and that he ran the ads himself). The relationship is
 * labelled the same way the result cards label it. Owner decisions of
 * 2026-11-29 override spec section 6 for KeyFoby (docs/3.5/PLAN.md section
 * 4): he is a client, shown as one wherever a relationship is shown, and his
 * line is "We built the website and its search rankings, and helped build his
 * ads. He ran the ads himself." A short form keeps both halves and never says
 * or implies that we ran his ads. The two review numbers need the owner's
 * dated screenshot: see keyfobyReviewNumbersOnFile below.
 */
const proofItems: readonly LedgerItem[] = [
  {
    id: "keyfoby-leads",
    figure: "50+",
    label: "leads a week, up from 2 or 3",
    note: "KeyFoby, mobile locksmith. Our website and rankings, and help building his ads. He ran them. Relationship: client.",
  },
  {
    id: "keyfoby-reviews",
    figure: "50",
    label: "Google reviews in 2 weeks",
    note: "KeyFoby again, after one Review Magnet. His first 200 took about 18 months. Relationship: client.",
  },
  {
    id: "fixible",
    figure: "$0",
    label: "in ads, with calls every day",
    // "Our own repair shop" holds whichever way owner decision D6 (company or founder) goes.
    note: "Fixible, our own repair shop. Google and AI search only.",
  },
  {
    id: "built",
    figure: "20+",
    label: "websites and systems built",
    note: `Shipped by our own developers since ${business.foundingYear}, from ${canadian.teamPlaces}.`,
  },
];

/**
 * KeyFoby's two review numbers (his first 200 Google reviews in about 18
 * months, then 50 in 2 weeks after he got a Review Magnet) may print only
 * while the owner keeps a dated screenshot of his review count on file (spec
 * section 6). It was not on file at the 3.5 go-live on 2026-12-03, so they
 * are off. Set this to true once the screenshot is saved, and the homepage
 * ledger cell, the Review Magnet heading, and the reviews part and third FAQ
 * of the KeyFoby case study come back as they were.
 */
export const keyfobyReviewNumbersOnFile: boolean = false;

export const proof: { srHeading: string; items: readonly LedgerItem[] } = {
  srHeading: "Proof",
  items: proofItems.filter((item) => keyfobyReviewNumbersOnFile || item.id !== "keyfoby-reviews"),
};

/**
 * Ledger items by id, in the order asked. Throws on an unknown id, so a
 * renamed item fails the build; an item switched off (keyfobyReviewNumbersOnFile)
 * is left out.
 */
export function ledgerItems(ids: readonly LedgerId[]): LedgerItem[] {
  return ids.flatMap((id) => {
    if (!proofItems.some((x) => x.id === id)) throw new Error(`config/home: no proof item with id "${id}"`);
    const item = proof.items.find((x) => x.id === id);
    return item ? [item] : [];
  });
}

/* ---------- the loop ---------- */

export type LoopStep = {
  n: "01" | "02" | "03" | "04";
  title: string;
  body: string;
  note: string;
  /** caseStudy: link the note to /case-studies/{slug} while published. demo: link to #demo and replay it. */
  noteLink?: { kind: "caseStudy"; slug: string } | { kind: "demo" };
};

/** Also the HowTo JSON-LD (lib/seo.ts homeLoopJsonLd), so the markup always matches the visible loop. */
export const loop: { heading: string; intro: string; steps: readonly LoopStep[] } = {
  heading: "Four things happen before a customer pays you. We run all four.",
  intro:
    "Each step feeds the next. Reviews lift your ranking, and a higher ranking brings the next call. Most businesses drop one of the four and never see which.",
  steps: [
    {
      n: "01",
      title: "Found",
      body: "A fast, hand-coded website built to rank on Google and to be the answer ChatGPT and Gemini give when someone asks who to call.",
      note: "Customers tell Fixible they found the shop through ChatGPT and Gemini.",
      noteLink: { kind: "caseStudy", slug: "fixible" },
    },
    {
      n: "02",
      title: "Answered",
      // "Under a minute" and "day or night" are capabilities, never a measured average.
      body: "Every call, form and message gets a reply in under a minute, day or night. An AI receptionist picks up when you are on a job.",
      note: "The conversation at the top of this page is this step.",
      noteLink: { kind: "demo" },
    },
    {
      n: "03",
      title: "Booked",
      body: "The lead picks a time and lands on your calendar. Anyone who goes quiet gets followed up until they book or say no.",
      note: "You see where every booking came from.",
    },
    {
      n: "04",
      title: "Reviewed",
      body: "After the job, the customer taps your Review Magnet and lands on your Google review page. More reviews push you up the results.",
      note: "Which sends the next customer back to step 01.",
    },
  ],
};

/* ---------- results ---------- */

/** What we built, what the owner did himself, the relationship. Every result shows all three (spec section 6). */
export type ResultFacts = { built: string; ownerDid: string; relationship: string };

/** The owner supplies all four, title included; it is never written for him. */
export type ResultVideo = { src: string; poster: string; captions: string; title: string };

export type ResultCopy = {
  id: "keyfoby" | "fixible" | "stoneworks";
  title: string;
  body: string;
  /** Must agree with proofWins[].basis in config/site.ts. */
  facts: ResultFacts;
  /** Link the title to /case-studies/{slug} while that study is published. */
  caseStudySlug?: string;
  /** Rendered through <Placeholder>, after the body. */
  quotePlaceholder?: string;
};

export const results: {
  heading: string;
  intro: string;
  factLabels: ResultFacts;
  /**
   * The KeyFoby video testimonial. null hides the player and the card is
   * complete without media. To show it, set one object here, for example
   * { src: "/videos/keyfoby.mp4", poster: "/videos/keyfoby.jpg",
   *   captions: "/videos/keyfoby.vtt", title: "KeyFoby's owner on what changed" }.
   * A file hosted off-site also needs its host in the CSP media-src (next.config.ts).
   */
  keyfoby: ResultCopy & { video: ResultVideo | null };
  fixible: ResultCopy;
  stoneworks: ResultCopy;
  /** The builds themselves are portfolioBuilds in config/site.ts. */
  moreBuilds: { label: string; placeholders: readonly string[] };
} = {
  heading: "Results, with the fine print left in.",
  intro: "Every number below says what we built, what the owner did himself, and how we know him.",
  factLabels: { built: "We built", ownerDid: "He ran", relationship: "Relationship" },
  keyfoby: {
    id: "keyfoby",
    title: "KeyFoby went from 2 or 3 leads a week to more than 50.",
    // Owner decisions 2026-11-29: a client, and we helped build his ads while he ran them himself.
    body: "A mobile car locksmith in Hamilton who was getting by on Facebook Marketplace. We built the website and its search rankings, and helped build his ads. He ran the ads himself.",
    facts: { built: "Website, search rankings and help building his ads", ownerDid: "The ads himself", relationship: "Client" },
    caseStudySlug: "keyfoby",
    video: null,
  },
  fixible: {
    id: "fixible",
    title: "Fixible gets calls every day on $0 of ads.",
    body: "Fixible is our own repair shop in Hamilton. It runs on the same system we sell.",
    // The relationship matches proofWins in config/site.ts, and holds whichever way D6 goes.
    facts: { built: "Website, Google and AI search", ownerDid: "No ads, ever", relationship: "Our own repair shop" },
    caseStudySlug: "fixible",
  },
  stoneworks: {
    id: "stoneworks",
    title: "Stoneworks Interlock grew revenue from $8K to $31K a month in 5 months.",
    body: "We built the site. The owner ran his own ads to it.",
    facts: { built: "Website", ownerDid: "His own ads", relationship: "Client" },
    caseStudySlug: "stoneworks",
    quotePlaceholder: "[OWNER QUOTE, in his words]",
  },
  moreBuilds: { label: "More builds", placeholders: ["[BEST BUILD 3]", "[BEST BUILD 4]", "[BEST BUILD 5]"] },
};

/* ---------- where to start ---------- */

export const start: {
  heading: string;
  intro: string;
  webline: {
    label: string;
    title: string;
    /** After the price: "once, then {careMonthly} a month for care". */
    once: string;
    /** After the price when careMonthly is null. */
    onceNoCare: string;
    /** The three fixed bullets; the go-live bullet comes from weblineGoLiveBullet(). */
    bullets: readonly string[];
    goLive: { fallback: string; withDays: string };
    /** line ends without a period; setup is appended only when plusSetup is set. */
    plus: { line: string; setup: string };
    cta: { label: string; href: "/webline" };
  };
  convert: { label: string; title: string; fit: string; bullets: readonly string[]; cta: { label: string; href: "#book" } };
  grow: {
    label: string;
    title: string;
    fit: string;
    bullets: readonly string[];
    note: string;
    cta: { label: string; href: "#book" };
  };
  pilot: { lead: string; body: string };
  scale: { lead: string; body: string };
} = {
  heading: "Start where your business is today.",
  intro: "Three ways in. Each one is built and run by us, and each one grows into the next.",
  webline: {
    label: "Webline",
    title: "A website that gets found.",
    once: "once, then {careMonthly} a month for care",
    onceNoCare: "once, then a monthly plan for care",
    // "Up to 5 pages" is the scope the Terms and /webline state. "1 Review Magnet"
    // must equal includedReviewMagnets on webline in config/products.ts.
    bullets: ["Custom site of up to 5 pages, copy written for you", "Set up for Google and AI search", "1 Review Magnet included"],
    goLive: {
      fallback: "Live as soon as your onboarding is finished",
      withDays: "Live within {days} of finishing onboarding",
    },
    plus: {
      // Plus is picked instead of Webline Care (its monthly includes care), never on top of
      // it, so the sentence says it replaces the care plan priced just above it.
      line: "Webline Plus replaces the care plan at {plusMonthly} a month and adds missed-call text-back and review requests",
      // The fixed setup sits next to the monthly price, so the full cost is stated at once.
      setup: ", plus a one-time {plusSetup} setup",
    },
    // Always the sales page, never a checkout from the homepage.
    cta: { label: "Get Webline", href: "/webline" },
  },
  convert: {
    label: "Convert",
    title: "Never lose a lead you already get.",
    fit: "For businesses with steady calls and enquiries. Priced on a call.",
    // "2 Review Magnets" must equal includedReviewMagnets on convert in config/pricing.ts.
    bullets: [
      "AI receptionist, answering around the clock",
      "Replies to calls, forms and messages in under a minute",
      "Follow-up that keeps going until they book",
      "Website and 2 Review Magnets included",
    ],
    cta: { label: "Book a call", href: "#book" },
  },
  grow: {
    label: "Grow · the full system",
    title: "More qualified leads, every one of them booked.",
    fit: "For businesses ready to take on more work. Priced on a call.",
    bullets: [
      "Everything in Convert",
      "Google and AI search work every month",
      "Google and Meta ads built and run for you",
      "Landing pages for each offer",
    ],
    note: "Ad spend is yours and goes straight to Google and Meta.",
    cta: { label: "Book a call", href: "#book" },
  },
  // No price on the homepage for Pilot or Scale, and no link to /start (private, noindexed).
  pilot: {
    lead: "Not ready to commit?",
    body: "Start with a 21-day Pilot on the leads you already have. The fee is credited toward your setup.",
  },
  scale: {
    lead: "Need something custom?",
    body: "Software, integrations and AI agents built around how you work. That is Scale, and it is scoped on a call.",
  },
};

/** The Webline go-live bullet: the fallback today, a day count once goLive.dayCount is set. */
export function weblineGoLiveBullet(g: GoLive): string {
  return g.dayCount === null ? start.webline.goLive.fallback : fill(start.webline.goLive.withDays, { days: days(g.dayCount) });
}

/** "once, then $77 CAD a month for care", or the no-care wording. Only shown under a printed Webline price. */
export function weblineOnceLine(p: Pick<HomePrices, "careMonthly">): string {
  return p.careMonthly ? fill(start.webline.once, { careMonthly: p.careMonthly }) : start.webline.onceNoCare;
}

/** The Plus sentence, or null when plusMonthly is null (Plus not on sale). */
export function plusLine(p: Pick<HomePrices, "plusMonthly" | "plusSetup">): string | null {
  if (!p.plusMonthly) return null;
  const setup = p.plusSetup ? fill(start.webline.plus.setup, { plusSetup: p.plusSetup }) : "";
  return `${fill(start.webline.plus.line, { plusMonthly: p.plusMonthly })}${setup}.`;
}

/* ---------- the Review Magnet ---------- */

export const reviewMagnet: {
  label: string;
  heading: string;
  /** What the product is. Also the Review Magnet description in the homepage JSON-LD. */
  body: string;
  /** Where the heading's numbers come from, after the body. Kept apart so the JSON-LD never quotes it out of context. */
  source: string;
  /**
   * The real product shown exactly as it is, with nothing laid over it. Today:
   * the scene the owner asked for on 2026-11-27, a hand holding KeyFoby's disc
   * in front of a locksmith's van. His photo (docs/3.5/grm-keyfoby.jpg) was the
   * reference only: the disc is matched to it detail by detail (arc, stars, G,
   * TAP, the K mark) and everything around it is generated. Replacing it is
   * one file at this path (4:5, portrait); any new version must keep the disc
   * exactly as it is.
   */
  image: { src: "/images/review-magnet/review-magnet.jpg"; width: 1440; height: 1800; alt: string };
  /** The included counts; keep equal to includedReviewMagnets in config/products.ts and config/pricing.ts. */
  facts: readonly { figure: string; label: string }[];
  /** Under {magnetPrice}, shown only while the magnet is on sale. */
  priceLabel: string;
  /** Shown only while that tool is live, so it never links to a page that does not exist. */
  freeLink: { label: string; toolId: ToolId };
} = {
  label: "The Review Magnet",
  // The numbers print only with KeyFoby's dated screenshot on file (keyfobyReviewNumbersOnFile).
  heading: keyfobyReviewNumbersOnFile
    ? "200 reviews took about 18 months. The next 50 took 2 weeks."
    : "Ask every customer for a Google review with one tap.",
  body: "A custom-branded stand we print for your counter or van, with a tap chip and a QR code inside. The customer taps their phone and lands on your Google review page.",
  // Whose numbers these are, and the relationship, labelled as one. KeyFoby is a client (owner
  // decision of 2026-11-29, docs/3.5/PLAN.md section 4). Without the numbers, it says whose disc
  // the picture shows, as the image's alt text does. Never "photo": it is a generated scene
  // around his real disc (owner request of 2026-11-27).
  source: keyfobyReviewNumbersOnFile
    ? "Those numbers are KeyFoby's. Relationship: client."
    : "The disc pictured is the one we made for KeyFoby, a client.",
  image: {
    src: "/images/review-magnet/review-magnet.jpg",
    width: 1440,
    height: 1800,
    // Update with the final photo if it shows something else.
    alt: "The Review Magnet we made for KeyFoby: a round tap disc with a Google G and five stars, held in a hand.",
  },
  facts: [
    { figure: "2", label: "included with Convert and Grow" },
    { figure: "1", label: "included with Webline" },
  ],
  priceLabel: "each on its own",
  freeLink: { label: "Free: get your Google review link and QR code", toolId: "review-link" },
};

/* ---------- free tools: config/tools.ts (re-exported at the top of this file) ---------- */

/* ---------- what we put in writing, and the founders card ---------- */

export type WritingItem = { n: "01" | "02" | "03"; title: string; body: string };

/** Only promises Tekmadev controls (spec section 5, Guarantees). The Webline refund terms behind 01 live in the Terms. */
export const writing: {
  heading: string;
  design: WritingItem;
  live: { fallback: WritingItem; firstMonthFree: WritingItem };
  monthly: WritingItem;
} = {
  heading: "What we put in writing.",
  design: {
    n: "01",
    title: "Love the design or get your money back.",
    body: "You approve the Webline concept before we build the rest. If a revision still misses, you get a full refund.",
  },
  live: {
    fallback: {
      n: "02",
      title: "Live as soon as your onboarding is finished.",
      body: "How long onboarding takes depends on your business and the tools you already use, and you can follow every step in your client portal.",
    },
    // Shown only with goLive.firstMonthFree (owner decision D2).
    firstMonthFree: {
      n: "02",
      title: "Live on the date we agree, or your first month is free.",
      body: "The clock starts when you finish onboarding. The date goes in your agreement before you pay.",
    },
  },
  monthly: {
    n: "03",
    title: "Month to month.",
    // The 30 days' notice is the growth plan term in the Terms; Webline Care has no minimum, so this names growth plans.
    body: "Either side can end a growth plan with 30 days’ written notice. Your domain, website content, ad accounts and customer data stay yours.",
  },
};

export function writingItems(g: GoLive): WritingItem[] {
  return [writing.design, g.firstMonthFree ? writing.live.firstMonthFree : writing.live.fallback, writing.monthly];
}

export type Founder = {
  caption: string;
  photo: { src: string; width: number; height: number; alt: string } | null;
};

/**
 * people[0] has the founder's portrait (2271x2314, always served through
 * next/image, never the original). A photo on people[1] later shows two
 * captioned portraits side by side, with no other change.
 */
export const founders: {
  people: readonly Founder[];
  statement: string;
  /** Accessible name of a profile link beside the portrait (FoundersCard `profiles`); homeA11y.externalSuffix follows it. */
  profileLabel: string;
} = {
  profileLabel: "{name} on {network}",
  people: [
    {
      // The founder's public name is "Shajeed I." (owner rule, 2026-09-20).
      caption: "Shajeed I., founder, Hamilton",
      photo: { src: business.privacyOfficer.photo, width: 2271, height: 2314, alt: "Shajeed I., founder of Tekmadev" },
    },
    { caption: "Rafi, co-founder, Ottawa", photo: null },
  ],
  statement:
    "We are developers first. We write the code, we run the system, and we run our own repair shop on the same setup we sell. If something breaks, you talk to the people who built it.",
};

/* ---------- FAQ ---------- */

export type FaqItem = { id: "fit" | "live" | "ads" | "own" | "website"; q: string; a: string };

export const faq = {
  heading: "Straight answers.",
  fit: {
    q: "Do you work with my kind of business?",
    a: "If customers book a job, a visit or a consultation with you, yes. So far we have built for locksmiths, repair shops, contractors, detailers and food businesses.",
  },
  live: {
    q: "How fast can we be live?",
    /** The four answers by switch (PHASE3_DESIGN.md 2.11). {days} is days(goLive.dayCount). */
    a: {
      fallback:
        "Live as soon as your onboarding is finished. How long onboarding takes depends on your business and the tools you already use, and you can follow every step in your client portal.",
      withDays:
        "The clock starts when you finish onboarding: a short form, your logo and access to your domain. A Webline site is live within {days} of that. For the full system, how long onboarding takes depends on your business and the tools you already use, and you can follow every step in your client portal.",
      firstMonthFree:
        "Live as soon as your onboarding is finished, and you can follow every step in your client portal. For the full system, we agree the date in writing before you pay.",
      withDaysFirstMonthFree:
        "The clock starts when you finish onboarding: a short form, your logo and access to your domain. A Webline site is live within {days} of that. For the full system, we agree the date in writing before you pay.",
    },
  },
  ads: {
    q: "Who pays for the ads?",
    a: "You do, directly to Google and Meta, so you always see what was spent. Our fee covers building and running the campaigns.",
  },
  own: {
    q: "What do I own if I leave?",
    // PLAN 3.4 exactly. It must agree with the Terms.
    a: "You own your domain, your website content, your ad accounts and all of your customer data. The automation and AI setup is ours, and it runs for as long as you are a client. If you leave, we export your data to you on request.",
  },
  website: {
    q: "I only need a website. Is that fine?",
    a: {
      withPrices:
        "Yes. Webline is the whole purchase: {weblinePrice} once, then {careMonthly} a month for hosting and care. You can buy it without a call.",
      noPrices: "Yes. Webline is the whole purchase, with a monthly plan for hosting and care. You can buy it without a call.",
    },
  },
} as const;

function liveAnswer(g: GoLive): string {
  const a = faq.live.a;
  if (g.dayCount === null) return g.firstMonthFree ? a.firstMonthFree : a.fallback;
  return fill(g.firstMonthFree ? a.withDaysFirstMonthFree : a.withDays, { days: days(g.dayCount) });
}

/** The five resolved Q&As. The visible FAQ and the FAQPage JSON-LD both use this output, so they never differ. */
export function faqItems(p: Pick<HomePrices, "weblinePrice" | "careMonthly">, g: GoLive): FaqItem[] {
  const website =
    p.weblinePrice && p.careMonthly
      ? fill(faq.website.a.withPrices, { weblinePrice: p.weblinePrice, careMonthly: p.careMonthly })
      : faq.website.a.noPrices;
  return [
    { id: "fit", q: faq.fit.q, a: faq.fit.a },
    { id: "live", q: faq.live.q, a: liveAnswer(g) },
    { id: "ads", q: faq.ads.q, a: faq.ads.a },
    { id: "own", q: faq.own.q, a: faq.own.a },
    { id: "website", q: faq.website.q, a: website },
  ];
}

/* ---------- booking band ---------- */

export const booking: {
  heading: string;
  body: string;
  cta: { label: string; href: "#calendar" };
  /** Before the phone number: "or call 1-866-966-1988". */
  phoneLead: string;
  /** aria-label of the calendar region. */
  calendarLabel: string;
  /** Over the calendar box until the calendar's own loader appears; same words as LazyBookingEmbed. */
  loading: string;
  /** Shown only when the calendar fails to load. "our booking page" links to business.booking.url; the tool is never named. */
  fallback: { before: string; link: string; after: string };
} = {
  heading: "Find out which of the four you are dropping.",
  body: "A 30-minute call. We look at how customers reach you today and tell you what we would build. If we are not the right fit, we will say so on the call.",
  cta: { label: "Book a call", href: "#calendar" },
  phoneLead: "or call",
  calendarLabel: "Booking calendar",
  loading: "Loading the calendar…",
  fallback: { before: "The calendar did not load. Book on", link: "our booking page", after: ", or call" },
};

/* ---------- sticky bar (phones) ---------- */

/** The phone number beside it comes from business.phone. */
export const stickyBar: { book: string } = {
  book: "Book a call",
};

/* ---------- small shared strings ---------- */

export const homeA11y = {
  /** After the text of a link that opens a new tab, screen readers only. */
  externalSuffix: "(opens in a new tab)",
} as const;

/* ---------- anchors (one list, so links and ids never drift) ---------- */

export const anchors = {
  top: "top",
  demo: "demo",
  heroCta: "hero-cta",
  proof: "proof",
  loop: "loop",
  results: "results",
  start: "start",
  reviewMagnet: "review-magnet",
  tools: "tools",
  writing: "writing",
  faq: "faq",
  book: "book",
  calendar: "calendar",
  main: "main",
} as const;

/**
 * Old links (emails, ads, bookmarks) keep working: a zero-height element with
 * the old id sits at the top of the section it now means (HomeSection's
 * aliasIds, fed by aliasesFor()). "webline" was the old homepage Webline block.
 */
export const legacyAnchors = { system: "loop", pricing: "start", webline: "start" } as const;

/** The old ids that should land on this section, for HomeSection aliasIds. */
export function aliasesFor(anchor: (typeof anchors)[keyof typeof anchors]): string[] {
  return Object.entries(legacyAnchors)
    .filter(([, target]) => target === anchor)
    .map(([alias]) => alias);
}

/* ---------- helpers ---------- */

/** Replaces {token} in a template. Throws in development when a token has no value, so a typo never ships. */
export function fill(template: string, tokens: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_match, key: string) => {
    const value = tokens[key];
    if (value === undefined) {
      if (process.env.NODE_ENV !== "production") {
        throw new Error(`config/home fill(): no value for {${key}} in "${template}"`);
      }
      return "";
    }
    return value;
  });
}

/** "1 day", "3 days". */
export function days(n: number): string {
  return `${n} ${n === 1 ? "day" : "days"}`;
}
