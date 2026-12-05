import { brand, business, canadian, heroStat } from "@/config/site";
import { goLive, writingItems, type LedgerId } from "@/config/home";
import { REVENUE_LEAK_SLUG, TOOLS_PATH } from "@/config/lead-magnets";

/**
 * The About page (Tekmadev 3.5, Phase 4: the /about page in
 * docs/3.5/PHASE4_PLAN.md). Two readers at once: a business owner checking
 * who is behind the offer, and a search or AI engine working out what
 * Tekmadev is.
 *
 * So it is written answer-first under question-shaped headings (the form AI
 * engines quote), it states the entity facts plainly and identically to the
 * rest of the site, and it shows only proof we can document.
 *
 * Rules that hold here:
 * - Developers first. This is the only page that may say "marketing
 *   technology" (spec section 3, Voice). Not in the meta title or description
 *   either: those travel to share cards and search results.
 * - Only the claims in spec section 6 appear as facts, each with the words that
 *   must go with it. The company numbers are the founding year and "20+
 *   websites and systems built since 2019", read from config/site.ts by key.
 *   The aggregate stats this file once printed were never documented and are
 *   gone for good. No ratings and no review markup: an invented 4.9 rating was
 *   removed on 2026-09-19 and nothing like it comes back.
 * - Fixible is our own repair shop (3.5 reverses the 2026-09-29 rule that
 *   hid it). The results rows read their titles, bodies and facts from
 *   config/home.ts `results`, so they never drift from the homepage.
 * - No results guarantee in any wording. "What we put in writing" is
 *   brand.promises plus the go-live line from writingItems(goLive), so it
 *   follows the owner's D1 and D2 switches with the homepage.
 * - The founder's public name is "Shajeed I."; the co-founder is "Rafi". The
 *   founders card and its captions come from config/home.ts `founders`.
 */

export const ABOUT_PATH = "/about";

const built = heroStat("built");
const office = business.registeredOffice;

type ResultKey = "keyfoby" | "fixible" | "stoneworks";

export const about: {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  actions: { book: string; cases: string };
  /** The ledger band under the header: the founding year, then two homepage proof items by id. */
  ledger: { srHeading: string; founded: { figure: string; label: string; note: string }; fromHome: readonly LedgerId[] };
  who: { heading: string; answer: string };
  why: { heading: string; answer: string; body: readonly string[] };
  what: { heading: string; answer: string; groups: readonly { title: string; text: string }[] };
  different: {
    heading: string;
    answer: string;
    points: readonly { title: string; text: string; link?: { href: string; label: string } }[];
  };
  results: {
    heading: string;
    answer: string;
    readLink: string;
    /** Screen readers only, after readLink, so a list of links still says which study each one opens. */
    readLinkContext: string;
    note: string;
    order: readonly ResultKey[];
  };
  factsHeading: string;
  /** Entity facts, stated once and identically to the footer and the schema. `track: "phone"` reports phone_click. */
  facts: readonly { label: string; value: string; href?: string; track?: "phone" }[];
  faq: { heading: string; items: readonly { q: string; a: string }[] };
  cta: {
    heading: string;
    body: string;
    /** The body while the calculator is not live, so the band never points at a tool that is not there. */
    bodyNoTool: string;
    /** Shown only while the calculator is live (config/tools.ts `toolById("revenue-leak")?.live`). */
    secondary: { label: string; href: string };
  };
} = {
  metaTitle: "About Tekmadev: the developers who build it and run it",
  metaDescription:
    "A team of developers in Hamilton and Ottawa, Ontario. Since 2019 we have built and run websites that get found and the systems that answer and book every lead.",

  h1: "We are developers who build marketing technology, and we run what we build.",

  actions: { book: "Book a call", cases: "See the case studies" },

  ledger: {
    srHeading: "Company facts",
    founded: {
      figure: String(business.foundingYear),
      label: "Founded",
      note: `${business.legalName}, an ${office.province} company.`,
    },
    fromHome: ["built", "fixible"],
  },

  who: {
    heading: "Who runs Tekmadev?",
    answer: `Tekmadev was founded in ${business.foundingYear} by ${business.privacyOfficer.name}, and is run today by its two co-founders from ${canadian.teamPlaces}.`,
  },

  why: {
    heading: "Why does Tekmadev exist?",
    // No unsourced "most businesses" claim (spec section 3): the answer states the mechanism, not a measured rate.
    answer:
      "Because a lead is easy to lose when the follow-up is split across five vendors and each one owns a single piece of it.",
    body: [
      "The web designer blames the ads. The ads person blames the phones. The phones go to voicemail at 6 pm, and the lead books with whoever answered first. Everyone did their job, and nobody owned the result.",
      "We built Tekmadev to own it: one team runs one system, and the number that matters is bookings on your calendar.",
    ],
  },

  what: {
    heading: "What does Tekmadev build?",
    answer:
      "We are an engineering team, and what we build is marketing technology: the website, the search work, the ads, and the system that answers, books and follows up with every lead. We build it, connect it and keep it running.",
    groups: [
      {
        title: "Get found",
        text: "Websites built to rank on Google and to be recommended by AI search such as ChatGPT and Gemini (SEO, AEO and GEO), with online booking and a blog that answers what your buyers ask.",
      },
      {
        title: "Get leads",
        text: "Google and Meta ads, and the landing pages that turn a click into an inquiry. You pay the ad spend directly to Google and Meta.",
      },
      {
        title: "Never miss one",
        text: "An AI receptionist that answers every call around the clock, a text back on missed calls, and email and SMS follow-up that keeps going until they book or say no.",
      },
      {
        title: "Close and keep them",
        text: "A CRM and pipeline so nothing is forgotten, a review request to every customer after the job, payments and invoicing, and campaigns that wake up old leads.",
      },
      {
        title: "Build what is missing",
        text: "Web apps, mobile apps, e-commerce, custom AI integrations and design, for when the business needs something that does not exist yet.",
      },
    ],
  },

  different: {
    heading: "How is Tekmadev different from hiring five separate vendors?",
    answer:
      "Most providers sell one piece: the ads, the website or the phones. We are developers who build the whole system, run it, and answer for the result: more customers who are ready to book.",
    points: [
      {
        title: "One team answers for the whole system",
        text: "One team runs the website, the ads, the phones and the follow-up, so there is nobody left to point at. If bookings are down, that is our problem to fix.",
      },
      {
        title: "We put in writing only what we control",
        // The first two promises, then the go-live line from the homepage switch (D1, D2).
        text: [brand.promises[0], brand.promises[1], writingItems(goLive)[1].title].join(" "),
        link: { href: "/terms", label: "Read our Terms" },
      },
      {
        title: "We tell you when it is not a fit",
        text: "If we cannot see a clear path to more bookings for your business, we say so on the first call, before you spend anything.",
      },
    ],
  },

  results: {
    heading: "What results has Tekmadev produced?",
    // Company level on purpose: each result, with the words that must go with it, is in the rows right below
    // (config/home.ts `results`), so the answer never repeats a row or prints a number without its line.
    answer: `Since ${business.foundingYear}, Tekmadev has built ${built.value} websites and systems. Three of them are below, with their numbers.`,
    readLink: "Read the case study",
    readLinkContext: "about {name}",
    note: "Every result we print names what we built, what the owner did himself, and our relationship to the business. Your numbers depend on your market, your offer and your close rate.",
    order: ["keyfoby", "fixible", "stoneworks"],
  },

  factsHeading: "Tekmadev at a glance",
  facts: [
    { label: "Legal name", value: business.legalName },
    { label: "Founder", value: business.privacyOfficer.name },
    // The same name as founders.people[1] in config/home.ts: change both together.
    { label: "Co-founder", value: "Rafi" },
    { label: "Founded", value: String(business.foundingYear) },
    { label: "Head office", value: `${office.city}, ${office.province}, ${office.country}` },
    { label: "Address", value: `${office.line1}, ${office.city}, ${office.province} ${office.postalCode}` },
    { label: "Team", value: canadian.teamPlaces },
    { label: "Phone", value: business.phone.display, href: `tel:${business.phone.tel}`, track: "phone" },
    { label: "Email", value: business.email, href: `mailto:${business.email}` },
    { label: "Ownership", value: canadian.label },
    { label: "Serves", value: business.areasServed.map((a) => a.name).join(", ") },
  ],

  // Also the FAQPage JSON-LD, character for character: the page renders these strings as they are.
  faq: {
    heading: "Questions people ask about Tekmadev",
    items: [
      {
        q: "What is Tekmadev?",
        a: business.description,
      },
      {
        q: "Where is Tekmadev located?",
        a: `${business.legalName} has its head office at ${office.line1}, ${office.city}, ${office.province}, ${office.country}, and its co-founders work from ${canadian.teamPlaces}. It is 100% Canadian owned and operated, and works with clients remotely.`,
      },
      {
        q: "Who owns Tekmadev?",
        a: `${business.legalName} is a privately held Canadian company. It was founded by ${business.privacyOfficer.name} and is run by its two co-founders.`,
      },
      {
        q: "When was Tekmadev founded?",
        // ", and" rather than a full stop: the name ends in a period ("Shajeed I."), so a stop would print two in a row.
        a: `Tekmadev was founded in ${business.foundingYear} by ${business.privacyOfficer.name}, and it has built ${built.value} websites and systems since then.`,
      },
      {
        // Asks the question people type and answers it. Tekmadev is never called one (PHASE4_PLAN 1.4 #13).
        q: "Is Tekmadev an agency?",
        a: "No. We are a team of developers. We build the website and the system behind it, run it, and answer for the result.",
      },
      {
        // The same promises as "What we put in writing" on the homepage, in one answer.
        q: "Does Tekmadev guarantee results?",
        a: "We do not promise a number of customers, because your market, your offer and your prices decide that as much as we do. What we put in writing: Webline comes with a design approval or a full refund, every plan is month to month, and you keep your domain, your website content, your ad accounts and your customer data.",
      },
      {
        q: "What kinds of businesses does Tekmadev work with?",
        a: `${brand.audience}. It also builds websites on their own through its Webline product.`,
      },
      {
        // Spec section 6, Fixible, with "our own repair shop". It replaces the separate proof block the page used to have.
        q: "Can you show it working for a local business?",
        a: "Yes. Fixible is our own repair shop in Hamilton, and it runs on the same system we sell. It gets calls every day with $0 in ads, through Google and AI search, and customers say ChatGPT and Gemini sent them.",
      },
    ],
  },

  cta: {
    heading: "Want to see where your leads are leaking?",
    body: "Book a call and we will map it with you. Or run the numbers yourself first with the free calculator.",
    bodyNoTool: "Book a call and we will map it with you.",
    secondary: { label: "Run the Revenue Leak Calculator", href: `${TOOLS_PATH}/${REVENUE_LEAK_SLUG}` },
  },
};
