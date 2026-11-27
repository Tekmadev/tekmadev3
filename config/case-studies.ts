import type { ProofBasis } from "@/config/site";

/**
 * Case studies: the long-form proof pages at /case-studies.
 *
 * The home page keeps short result cards (proofWins in config/site.ts) for
 * results that fit in one line. A case study is for the ones that need the
 * story: what the business was up against, what we built, what happened, and
 * why. Everything on a study page comes from its entry here, so adding one is a
 * config entry; the page, the hub, the home page feature, the sitemap,
 * llms.txt and the share image all pick it up.
 *
 * Only the claims in spec 3.5 section 6 may appear as facts. Every figure in a
 * study is either something we can show (the live site, a cited survey) or a
 * section 6 claim. No projected numbers, ever.
 *
 * Every study carries `basis`, the three small facts (what we built, what the
 * owner did himself, and the relationship). They are required, and they are
 * shown on the first screen of the study and on its hub card, never in a
 * footnote. When the business is ours, the relationship says so plainly.
 */

export const CASE_STUDIES_PATH = "/case-studies";

/** The three facts in the order they are shown, with their labels, on the study page and the hub. */
export const PROOF_BASIS_FIELDS: { key: keyof ProofBasis; label: string }[] = [
  { key: "built", label: "What we built" },
  { key: "ownerDid", label: "What the owner did" },
  { key: "relationship", label: "Relationship" },
];

export type CaseStudyFact = { label: string; value: string; href?: string };
export type CaseStudySection = { heading: string; answer: string; body: string[]; bullets?: string[] };
export type CaseStudyStat = { text: string; source: string; sourceUrl: string };
export type CaseStudyFaq = { q: string; a: string };

export type CaseStudy = {
  slug: string;
  /** The business's name. Not always a client: Fixible is our own repair shop. */
  client: string;
  /** The business's live site. Linked from the page as a plain link, no nofollow. */
  url: string;
  industry: string;
  location: string;
  /** What we did, as short labels. */
  services: string[];
  published: boolean;
  datePublished: string;
  dateModified: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  h1: string;
  h1Accent: string;
  intro: string;
  /**
   * The three small facts (spec section 6): what we built, what the owner did
   * himself, and the relationship. Required on every study, and rendered first
   * in the facts grid and on the hub card.
   */
  basis: ProofBasis;
  /** More facts, shown after `basis` in the same grid. */
  facts: CaseStudyFact[];
  /** Answer-first: the whole study in one quotable paragraph. */
  summary: string;
  sections: CaseStudySection[];
  stats: CaseStudyStat[];
  faqs: CaseStudyFaq[];
  cta: {
    heading: string;
    body: string;
    primary: { label: string; href: string };
    secondary: { label: string; href: string };
  };
  /** The hub row and the home page feature. */
  card: { title: string; blurb: string; highlights: string[] };
  /** Share image: one sentence over three short lines, the last one in gold. No percentages. */
  og: { lines: [string, string, string]; footer: string };
  /**
   * The entity the article is about, for the Article schema. `ownedByCompany`
   * links it to our Organization as its parent, so set it only when Tekmadev
   * Innovations Inc. itself owns the business. "Our own repair shop" in the copy
   * is true whether the company or the founder owns it; the schema is not.
   */
  about: { types: string[]; name: string; url: string; locality: string; region: string; country: string; ownedByCompany: boolean };
};

export const caseStudies: CaseStudy[] = [
  {
    slug: "fixible",
    client: "Fixible",
    url: "https://fixible.ca",
    industry: "Phone and device repair",
    location: "Hamilton, Ontario",
    services: ["Website", "SEO", "AEO", "GEO"],
    published: true,
    datePublished: "2026-09-17",
    dateModified: "2026-11-27",
    metaTitle: "Fixible, our own Hamilton repair shop: calls every day, $0 in ads",
    metaDescription:
      "Fixible is our own phone repair shop in Hamilton. It gets calls every day with $0 in ads, through Google and AI search. This is the website and search work behind it, and why customers say ChatGPT and Gemini sent them.",
    eyebrow: "Case study · Device repair · Hamilton, Ontario",
    h1: "Our own repair shop in Hamilton gets calls every day.",
    h1Accent: "It has spent $0 on ads.",
    intro:
      "Fixible is our own repair shop. It fixes phones, tablets and consoles in Hamilton, Ontario. We built the website and did the search work behind it: SEO for Google, AEO so its answers get quoted, GEO so AI assistants can recommend it. Fixible has never run an ad. Customers tell us at the counter that they found it on Google, or that ChatGPT or Gemini sent them.",
    basis: {
      built: "The website and the Google and AI search work",
      ownerDid: "No ads, ever",
      relationship: "Our own repair shop",
    },
    // "Work" and "Ad spend" were folded into `basis` above, so they are not repeated here.
    facts: [
      { label: "Business", value: "Fixible" },
      { label: "Where", value: "Hamilton, Ontario" },
      { label: "Live at", value: "fixible.ca", href: "https://fixible.ca" },
    ],
    summary:
      "Fixible is our own phone and device repair shop in Hamilton, Ontario. We built its website and did the search work for Google and AI assistants (SEO, AEO and GEO). With $0 in ads, Fixible gets calls every day through Google and AI search, and customers say ChatGPT and Gemini sent them.",
    sections: [
      {
        heading: "What Fixible was up against",
        answer:
          "An independent shop in a category owned by chains, franchise pages and directories, with customers who need an answer today and no budget for ads.",
        body: [
          "Fixible is our own repair shop, in a Hamilton market where the first page of Google belongs to national chains, franchise locations and directory listings. Someone with a cracked screen searches once, calls the first place that looks real, and goes.",
          "There was no ad budget, and there was not going to be one. The site had to do the whole job: be found, answer the questions, and get the call.",
        ],
      },
      {
        heading: "What we built",
        answer:
          "One page that answers a repair customer's four questions in order, and the structured data underneath it that tells search engines and AI assistants exactly what Fixible is, where it works, and what it fixes.",
        body: [
          "A repair customer asks the same four things: can you fix my device, how fast, what happens if it fails again, and where and when. The site answers them in that order. Services with repair times, a three-step how-it-works, a 90-day warranty stated plainly, hours, service areas, and a booking section. No portfolio, no stock photos, nothing between the visitor and the phone number.",
          "Then the part nobody sees, which is the part that gets it found:",
        ],
        bullets: [
          "SEO: a title and description written for the search Hamilton people actually type, every area Fixible serves named on the page (Hamilton, Ancaster, Dundas, Stoney Creek, Waterdown, Burlington, Flamborough and Glanbrook), and a clean sitemap and robots file so nothing is left to chance in the crawl.",
          "AEO: ten frequently asked questions written the way people ask them, from how long a screen repair takes to whether you need a booking, with FAQ schema so the answers can be lifted straight into a search result or a voice reply.",
          "GEO: a complete business entity in structured data, typed as an electronics repair shop, with its hours, service area, catalogue of repairs, location, contact details and social profiles. When an assistant is asked for a phone repair shop in Hamilton, there is nothing to guess about who Fixible is.",
        ],
      },
      {
        heading: "What happened",
        answer:
          "Calls every day with $0 in ads, through Google and AI search. Customers say ChatGPT and Gemini sent them.",
        body: [
          "Fixible has never run a paid ad. It gets repair calls in Hamilton every day through Google and AI search.",
          "Because Fixible is our own shop, we hear first-hand how customers found it. Some said Google search. Others said they had asked ChatGPT or Gemini for a phone repair place in Hamilton, and Fixible was the answer.",
          "BrightLocal's Local Consumer Review Survey 2026 found that 45% of consumers now use AI tools to find local business recommendations, up from 6% a year earlier. The customers were already asking, and the assistants could describe Fixible with confidence.",
        ],
      },
      {
        heading: "Why an assistant recommends one shop and not another",
        answer:
          "Assistants recommend businesses they can identify without guessing: what it is, where it works, what it offers, when it is open, and answers that do not contradict each other anywhere on the web.",
        body: [
          "An AI assistant draws on what it has read and what it can look up, and it recommends the businesses it can describe accurately. A shop whose site says it is an electronics repair business in Hamilton, lists the eight areas it serves, names every repair it does, states its hours and warranty, and answers the common questions in plain language is easy to recommend. A shop whose site is a photo carousel and a contact form is hard to recommend.",
          "The work that gets a page to rank on Google is the same work that makes it recommendable by an assistant. The difference is discipline: every fact stated explicitly, in the text and in the structured data, the same way everywhere.",
        ],
      },
      {
        heading: "What this means for your business",
        answer:
          "If your website does not state the basics in a way a machine can read, you are hard to find in AI search, which more and more people now use to choose a local business.",
        body: [
          "Most local business sites were built to look good to a person and say almost nothing a machine can use. That was enough when the only path to you was a Google search and a scroll. Now 45% of consumers also use AI tools to find local business recommendations.",
          "This is exactly what Webline is: a website for a small business or startup with the SEO, AEO and GEO work built in, live as soon as your onboarding is finished. And once the calls come, the Growth System makes sure every one of them is answered and booked.",
        ],
      },
    ],
    stats: [
      {
        text: "45% of consumers now use AI tools such as ChatGPT and Gemini to find local business recommendations, up from 6% in 2025.",
        source: "BrightLocal, Local Consumer Review Survey 2026 (1,002 US adults, March 2026)",
        sourceUrl: "https://www.brightlocal.com/research/lcrs-ai-trust/",
      },
    ],
    faqs: [
      {
        q: "Is Fixible a Tekmadev client?",
        a: "No. Fixible is our own repair shop. We built its website and its search work, and it runs on the same system we build for clients.",
      },
      {
        q: "Did Fixible run any ads?",
        a: "No. Fixible, our own repair shop, has never run a paid ad campaign. Every call and booking it gets is organic: Google search, AI assistant recommendations, and word of mouth from customers who found it those ways.",
      },
      {
        q: "How do ChatGPT and Gemini decide which local business to recommend?",
        a: "They recommend businesses they can identify and describe with confidence. That comes from a website that states plainly what the business is, where it works, what it offers and when it is open, backed by structured data that says the same thing, and answers to common questions written in plain language. Consistent facts across the site and the business's public profiles matter more than any single trick.",
      },
      {
        q: "Is this typical? Will my business get recommended by AI too?",
        a: "Every market and category is different, and nobody can promise a ranking or a recommendation from a system they do not control. What we can promise is the work: a site built so that search engines and AI assistants have no reason to overlook you. Fixible is our own shop, so we can show the whole picture. It shows what the work looks like in a competitive local category with no ad budget.",
      },
      {
        q: "What did Tekmadev do for Fixible?",
        a: "Fixible is our own repair shop. Tekmadev built the website and did the search work: SEO for Google, AEO (answer engine optimization, so its FAQ answers can be quoted directly) and GEO (generative engine optimization, so AI assistants can identify and recommend it). No ads were run at any point.",
      },
    ],
    cta: {
      heading: "Want to be the shop the assistant recommends?",
      body: "Webline is the same build: a website with the SEO, AEO and GEO work done, for one fixed price in CAD, live as soon as your onboarding is finished. Or book a 30-minute call and we will show you what your current site is telling Google and ChatGPT about you.",
      primary: { label: "See Webline", href: "/webline" },
      secondary: { label: "Book a call", href: "/#book" },
    },
    card: {
      title: "Fixible, our own repair shop, gets calls every day with $0 in ads.",
      blurb:
        "Fixible is our own phone and device repair shop in Hamilton. We built the website and the search work behind it. It has never run an ad, and customers say ChatGPT and Gemini sent them.",
      highlights: ["$0 in ads", "Google and AI search", "Our own shop"],
    },
    og: {
      lines: ["Fixible gets", "calls every day", "with $0 in ads."],
      footer: "Fixible · Our own repair shop · Hamilton, Ontario",
    },
    about: {
      types: ["LocalBusiness", "ElectronicsRepair"],
      name: "Fixible",
      url: "https://fixible.ca",
      locality: "Hamilton",
      region: "ON",
      country: "CA",
      // Fixible is our own repair shop, and the site says so plainly on every
      // surface (spec 3.5 section 6). This reverses the earlier owner rule of
      // 2026-09-29 that the site never says Fixible is ours. The spec allows
      // "our own repair shop" or "owned by our founder", so it is not settled
      // that the company owns it: keep this false (no parentOrganization in the
      // schema) until the owner confirms company ownership (decision D6).
      ownedByCompany: false,
    },
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((c) => c.slug === slug);
}

export function publishedCaseStudies(): CaseStudy[] {
  return caseStudies.filter((c) => c.published);
}

/** The hub at /case-studies. */
export const caseStudiesHub = {
  eyebrow: "Case studies",
  title: "What we built for real businesses, and what happened next.",
  sub: "Each story says what the business was up against, what we built, what changed and why. It also says what the owner did himself and how we are related to the business. No projections, and nothing we could not show you.",
  metaTitle: "Case studies: what Tekmadev built and what happened",
  metaDescription:
    "Case studies from businesses Tekmadev built websites and systems for, including our own repair shop: what we built, what the owner did himself, and what happened. No projections.",
  moreHeading: "More results",
  moreSub: "Results where one line tells the story. Each shows what we built, what the owner did and who they are to us.",
};
