import { brand, business, canadian, heroStat } from "@/config/site";

/**
 * The About page. Two readers at once: a business owner deciding whether to
 * trust us, and a search or AI engine working out what Tekmadev is.
 *
 * So it is written answer-first under question-shaped headings (the form AI
 * engines quote), it states the entity facts plainly and identically to the
 * rest of the site, and it makes the case plainly: name the real problem, say
 * who answers for the result, and show only proof we can document.
 *
 * One hard rule: nothing here that we cannot stand behind. Only the claims in
 * section 6 of the 3.5 spec appear as facts. No review ratings: an invented
 * 4.9 star rating was removed from the site on 2026-09-19 and nothing like it
 * comes back.
 *
 * Tekmadev 3.5 (2026-11-27) reverses two earlier notes that lived here:
 * - The aggregate stats this file once printed were never confirmed with a
 *   document, so the note that recorded them as confirmed (2026-09-20) was
 *   wrong. They are removed. The only company numbers are the founding year
 *   2019 and "20+ websites and systems built since 2019", read from
 *   config/site.ts by key.
 * - The owner rule of 2026-09-29 that the site never says Fixible is ours is
 *   reversed. Fixible is named plainly as our own repair shop.
 * The bookings guarantee is retired, so nothing here promises a number.
 * Phase 4 rewrites this page in full; Phase 1 only removed what was false.
 */

export const ABOUT_PATH = "/about";

const built = heroStat("built");

export const about = {
  metaTitle: "About Tekmadev: developers who answer for the result",
  metaDescription: brand.subhead,

  eyebrow: "About Tekmadev",
  h1: "We build the system that brings you clients. Then we run it.",

  // The quotable definition. It is business.description itself, so it stays
  // identical to llms.txt and the schema.
  definition: business.description,

  why: {
    heading: "Why does Tekmadev exist?",
    answer:
      "Because most service businesses lose leads they already have. The follow-up is split across five vendors, and each one owns a single piece of it.",
    body: [
      "The web designer blames the ads. The ads person blames the phones. The phones go to voicemail at 6 pm, and the lead books with whoever answered first. Everyone did their job, and nobody owned the result.",
      "We built Tekmadev to own it. One team, one system, and one number that matters: bookings on your calendar.",
    ],
  },

  what: {
    heading: "What does Tekmadev actually do?",
    answer:
      "Everything between a stranger searching for what you sell and that person sitting on your calendar. We build it, connect it, and keep it running.",
    groups: [
      {
        title: "Get found",
        text: "Websites built to rank on Google and to be recommended by AI search like ChatGPT and Gemini (SEO, AEO and GEO), with online booking and a blog that answers what your buyers ask.",
      },
      {
        title: "Get leads",
        text: "Google and Meta ads, and the landing pages and funnels that turn a click into an inquiry. You pay the ad spend directly to Google and Meta.",
      },
      {
        title: "Never miss one",
        text: "An AI receptionist that answers every call around the clock, an instant text back on missed calls, and email and SMS follow-up that keeps going until they book.",
      },
      {
        title: "Close and keep them",
        text: "A CRM and pipeline so nothing is forgotten, a review request to every customer after the job, payments and invoicing, and campaigns that wake up old leads.",
      },
      {
        title: "Build what is missing",
        text: "Web apps, mobile apps, e-commerce, custom AI integrations and design, for when the growth plan needs something that does not exist yet.",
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
        text: brand.promises.join(" "),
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
    answer: `Since ${business.foundingYear}, Tekmadev has built ${built.value} websites and systems. KeyFoby, a mobile car locksmith in Hamilton, went from 2 or 3 leads a week, from Facebook Marketplace, to more than 50 a week. We built the website and its search rankings. He ran his own ads. Family business.`,
    // Company facts only, looked up by key. No averages, no lift, no response time.
    stats: [heroStat("built"), heroStat("founded")].map(({ value, label }) => ({ value, label })),
    body: "Every result we print names what we built, what the owner did himself, and our relationship to the business. Your numbers depend on your market, your offer and your close rate.",
    link: { href: "/case-studies", label: "See the case studies" },
  },

  proof: {
    heading: "Can you show it working for a local business?",
    answer:
      "Yes. Fixible is our own repair shop in Hamilton, and it runs on the same system we sell. It gets calls every day with $0 in ads, through Google and AI search.",
    body: "We built its website and the Google and AI search work behind it. The shop runs no ads, ever. Customers say ChatGPT and Gemini sent them.",
    link: {
      href: "/case-studies/fixible",
      label: "Read the Fixible case study",
    },
  },

  who: {
    heading: "Who runs Tekmadev?",
    answer: `Tekmadev was founded in ${business.foundingYear} by ${business.privacyOfficer.name}, and is run today by its two co-founders from ${canadian.teamPlaces}.`,
    body: canadian.long,
  },

  factsHeading: "Tekmadev at a glance",

  faq: {
    heading: "Questions people ask about Tekmadev",
    items: [
      {
        q: "What is Tekmadev?",
        a: business.description,
      },
      {
        q: "Where is Tekmadev located?",
        a: `Tekmadev Innovations Inc. has its head office at ${business.registeredOffice.line1}, ${business.registeredOffice.city}, ${business.registeredOffice.province}, Canada, and its co-founders work from ${canadian.teamPlaces}. It is 100% Canadian owned and operated, and works with clients remotely.`,
      },
      {
        q: "Who owns Tekmadev?",
        a: `Tekmadev Innovations Inc. is a privately held Canadian company. It was founded by ${business.privacyOfficer.name} and is run by its two co-founders.`,
      },
      {
        q: "When was Tekmadev founded?",
        a: `Tekmadev was founded in ${business.foundingYear} by ${business.privacyOfficer.name}. It has built ${built.value} websites and systems since then.`,
      },
      {
        q: "Is Tekmadev an agency?",
        a: "No. We are a team of developers. We build the website and the system behind it, run it, and answer for the result.",
      },
      {
        // Same answer as the homepage FAQ ("Do you guarantee results?" in config/site.ts).
        q: "Does Tekmadev guarantee results?",
        a: "We do not promise a number of customers, because your market, your offer and your prices decide that as much as we do. What we put in writing: Webline comes with a design approval or a full refund, every plan is month to month, and you keep your domain, your website content, your ad accounts and your customer data.",
      },
      {
        q: "What kinds of businesses does Tekmadev work with?",
        a: `${brand.audience}. It also builds websites on their own through its Webline product.`,
      },
    ],
  },

  cta: {
    heading: "Want to see where your leads are leaking?",
    body: "Book a call and we will map it with you, or run the numbers yourself first. Either way you leave knowing what it is costing you.",
    primary: { href: "/#book", label: "Book a call" },
    secondary: {
      href: "/tools/revenue-leak-calculator",
      label: "Run the free Revenue Leak Calculator",
    },
  },
} as const;
