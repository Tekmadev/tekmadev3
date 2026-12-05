import type { ProofBasis } from "@/config/site";
import { keyfobyReviewNumbersOnFile, results, reviewMagnet, type ResultVideo } from "@/config/home";

/**
 * Case studies: the long-form proof pages at /case-studies (Tekmadev 3.5,
 * Phase 4; docs/3.5/PHASE4_PLAN.md 3.3 and 3.4).
 *
 * The homepage keeps short result cards (`results` in config/home.ts). A case
 * study is the whole story behind one of them: where the business started,
 * what we built, what the owner did himself, what happened and what it means
 * for the reader. Everything on a study page comes from its entry here, so
 * adding one is a config entry; the page, the index, the homepage title links,
 * the sitemap, llms.txt and the share image all pick it up.
 *
 * Only the claims in spec 3.5 section 6 may appear as facts, each with the
 * words that must appear with it: KeyFoby with "We built the website and its
 * search rankings, and helped build his ads. He ran the ads himself." and
 * "Client" (owner decisions of 2026-11-29, which override spec section 6 for
 * KeyFoby: he is a client, and no line may say or imply that we ran his ads;
 * docs/3.5/PLAN.md section 4), Fixible with "our own repair shop", Stoneworks
 * with "We built the site. The owner ran his own ads to it." and "Client".
 * Every other figure is something we can show (the live site, a cited survey).
 * No projected numbers, ever.
 *
 * Every study carries `basis`, the three small facts (what we built, what the
 * owner did himself, and the relationship). They are required, and they are on
 * the first screen of the study and on its index row, never in a footnote.
 *
 * A fact only the owner can give is bracket text in `placeholder` or
 * `quotePlaceholder`. It reaches the page only through <Placeholder>, which
 * shows it in development and on previews and renders nothing in production
 * (docs/3.5/OWNER_CHECKLIST.md tracks each one).
 */

export const CASE_STUDIES_PATH = "/case-studies";

/** The three facts in the order they are shown, with their labels, on the study page and the index. */
export const PROOF_BASIS_FIELDS: { key: keyof ProofBasis; label: string }[] = [
  { key: "built", label: "What we built" },
  { key: "ownerDid", label: "What the owner did" },
  { key: "relationship", label: "Relationship" },
];

function basisLabel(key: keyof ProofBasis): string {
  const field = PROOF_BASIS_FIELDS.find((f) => f.key === key);
  if (!field) throw new Error(`config/case-studies: no PROOF_BASIS_FIELDS entry for "${key}"`);
  return field.label;
}

/** The same three labels by key, for the shared Facts component (components/home/a/ResultCards.tsx). */
export const PROOF_BASIS_LABELS: ProofBasis = {
  built: basisLabel("built"),
  ownerDid: basisLabel("ownerDid"),
  relationship: basisLabel("relationship"),
};

export type CaseStudyFact = { label: string; value: string; href?: string };
export type CaseStudyImage = { src: string; width: number; height: number; alt: string };
export type CaseStudySection = {
  /** Anchor id, kebab case, unique in the study (it is also the part's <section> id). */
  id: string;
  heading: string;
  /** The part's answer in one or two sentences, set bold under the heading. */
  answer: string;
  body: string[];
  bullets?: string[];
  image?: CaseStudyImage;
  /** Bracket text for a fact only the owner can give; rendered only through <Placeholder>. */
  placeholder?: string;
};
/** A third-party figure the story quotes, with its source. Listed under "Sources" at the end of the story. */
export type CaseStudyStat = { text: string; source: string; sourceUrl: string };
export type CaseStudyFaq = { q: string; a: string };

export type CaseStudy = {
  slug: string;
  /** The business's name. Not always a client: Fixible is our own repair shop. */
  client: string;
  /** The business's live site. Linked from the facts as a plain link, no nofollow. */
  url: string;
  industry: string;
  /** "Hamilton, Ontario". null when the owner has not confirmed where the business is. */
  location: string | null;
  /** What we did, as short labels. */
  services: string[];
  published: boolean;
  datePublished: string;
  dateModified: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  /** A second sentence of the h1, set in the same ink. "" for none. Also the Article headline. */
  h1Accent: string;
  intro: string;
  /**
   * The three small facts (spec section 6): what we built, what the owner did
   * himself, and the relationship. Rendered first in the facts beside the h1
   * and on the index row.
   */
  basis: ProofBasis;
  /** More facts, shown after `basis` in the same list. */
  facts: CaseStudyFact[];
  /** The whole study in one quotable paragraph, for llms.txt. Not printed on the page: the intro says it there. */
  summary: string;
  /** The owner's words, once supplied. Printed in the header under the byline. */
  quote: { text: string; attribution: string } | null;
  /** Shown in development and on previews only, while `quote` is null. */
  quotePlaceholder?: string;
  /** The owner's video (KeyFoby: results.keyfoby.video in config/home.ts, one source). null hides it. */
  video: ResultVideo | null;
  sections: CaseStudySection[];
  stats: CaseStudyStat[];
  faqs: CaseStudyFaq[];
  /** The closing band. "Book a call" is always its main action; `link` is the second one. */
  cta: { heading: string; body?: string; link?: { label: string; href: string } };
  /** The index row. */
  card: { title: string; blurb: string };
  /** Share image: one sentence on three lines (no line may wrap), and the must-appear words as its note. */
  og: { lines: [string, string, string]; footer: string };
  /**
   * The entity the article is about, for the Article schema. `address` only
   * where the owner has confirmed it (no invented address). `ownedByCompany`
   * links it to our Organization as its parent, so set it only when Tekmadev
   * Innovations Inc. itself owns the business. "Our own repair shop" in the copy
   * is true whether the company or the founder owns it; the schema is not.
   */
  about: {
    types: string[];
    name: string;
    url: string;
    address: { locality: string; region: string; country: string } | null;
    ownedByCompany: boolean;
  };
};

/** Array order is the order everywhere: the index, "More case studies", llms.txt and the sitemap. */
export const caseStudies: CaseStudy[] = [
  {
    slug: "keyfoby",
    client: "KeyFoby",
    url: "https://keyfoby.com",
    industry: "Mobile car locksmith",
    location: "Hamilton, Ontario",
    services: ["Website", "SEO", "Help building his ads", "Review Magnet"],
    published: true,
    // The owner may move both dates to the go-live day (owner checklist).
    datePublished: "2026-11-29",
    dateModified: "2026-11-29",
    metaTitle: "KeyFoby, a Hamilton mobile locksmith: from 2 or 3 leads a week to more than 50",
    metaDescription:
      "KeyFoby, a mobile car locksmith in Hamilton and a Tekmadev client, went from 2 or 3 leads a week to more than 50. We built the website and its search rankings, and helped build his ads. He ran the ads himself.",
    h1: "KeyFoby went from 2 or 3 leads a week to more than 50.",
    h1Accent: "",
    intro:
      "KeyFoby is a mobile car locksmith in Hamilton, Ontario, and a Tekmadev client. Its leads came from Facebook Marketplace, 2 or 3 a week, and went to more than 50 a week. We built the website and its search rankings, and helped build his ads. He ran the ads himself.",
    basis: {
      built: "The website, its search rankings and help building his ads",
      ownerDid: "Ran the ads himself",
      relationship: "Client",
    },
    facts: [
      { label: "Business", value: "KeyFoby" },
      { label: "Where", value: "Hamilton, Ontario" },
      { label: "Live at", value: "keyfoby.com", href: "https://keyfoby.com" },
    ],
    summary:
      "KeyFoby is a mobile car locksmith in Hamilton, Ontario, and a Tekmadev client. It went from 2 or 3 leads a week, from Facebook Marketplace, to more than 50 a week. We built the website and its search rankings, and helped build his ads. He ran the ads himself.",
    // No quote and no placeholder: his video is the testimony, shown once it is set.
    quote: null,
    video: results.keyfoby.video,
    sections: [
      {
        id: "before",
        heading: "Where KeyFoby started",
        answer: "2 or 3 leads a week, and they came from Facebook Marketplace.",
        body: [
          "KeyFoby is a mobile car locksmith: the locksmith comes to the car. His leads came from Facebook Marketplace, 2 or 3 a week.",
        ],
      },
      {
        id: "what-we-built",
        heading: "What we built",
        answer: "The website and its search rankings, and help building his ads.",
        body: [
          "We built KeyFoby's website and did the search work that gets it found on Google. We also helped him build his ads.",
        ],
        placeholder: "[WHAT THE KEYFOBY SITE INCLUDES: pages, services and areas, owner to confirm]",
      },
      {
        id: "what-he-did",
        heading: "What the owner did",
        answer: "He ran the ads himself.",
        body: ["We helped build KeyFoby's ads, and he ran them himself. We did not run his ads."],
      },
      {
        id: "what-happened",
        heading: "What happened",
        answer: "Leads went from 2 or 3 a week to more than 50 a week.",
        body: [
          "We cannot split those leads between search and his ads, so we credit the result to both: the website and its rankings, which we built, and the ads, which we helped build and he ran himself.",
          "KeyFoby is a client. Wherever we print the number, we say what we built and what he did.",
        ],
      },
      {
        // The two review numbers rest on the owner's dated screenshot (keyfobyReviewNumbersOnFile
        // in config/home.ts). Without it this part keeps the disc and drops the numbers, and the
        // third FAQ below drops out. His disc is called a round tap disc, as its photo shows:
        // never a stand, never with a QR code, until the owner confirms otherwise (owner checklist).
        id: "reviews",
        ...(keyfobyReviewNumbersOnFile
          ? {
              heading: "200 reviews took about 18 months. The next 50 took 2 weeks.",
              answer:
                "His first 200 Google reviews took about 18 months. The next 50 came in 2 weeks after he got a Review Magnet.",
              body: [
                "His Review Magnet is a round tap disc we made for him. A customer taps it with their phone and lands on his Google review page, so asking for a review takes one tap at the end of the job.",
                reviewMagnet.source,
              ],
            }
          : {
              heading: "We also made his Review Magnet.",
              answer: "A round tap disc that takes his customers straight to his Google review page.",
              body: [
                "His Review Magnet is a round tap disc we made for him. A customer taps it with their phone and lands on his Google review page, so asking for a review takes one tap at the end of the job.",
              ],
            }),
        image: reviewMagnet.image,
      },
      {
        id: "for-you",
        heading: "What this means for your business",
        answer:
          "If customers search for what you do, the work is the same: a website built to rank, and a quick way to ask every customer for a review.",
        body: [
          "Webline is the website part: a site built to be found on Google and in AI search, with 1 Review Magnet included. Grow adds the rest: Google and Meta ads built and run for you, and a system that answers every lead and books the job. The ad spend is yours and goes straight to Google and Meta.",
        ],
      },
    ],
    stats: [],
    faqs: [
      {
        q: "How is KeyFoby related to Tekmadev?",
        a: "A client. We built his website and its search rankings, and we made his Review Magnet. We also helped build his ads, and he ran the ads himself.",
      },
      {
        q: "Did KeyFoby run ads?",
        a: "Yes. We helped build his ads, and he ran the ads himself. We built the website and its search rankings, so the result belongs to both, and we say so wherever we print it.",
      },
      // Only with KeyFoby's dated screenshot on file (keyfobyReviewNumbersOnFile in config/home.ts).
      ...(keyfobyReviewNumbersOnFile
        ? [
            {
              q: "How did KeyFoby get 50 Google reviews in 2 weeks?",
              a: "His first 200 Google reviews took about 18 months. After he got a Review Magnet, a round disc his customers tap with their phone to open his Google review page, the next 50 came in 2 weeks. KeyFoby is a client.",
            },
          ]
        : []),
      {
        q: "Can you do the same for my business?",
        a: "Every market is different, and nobody can promise a number of leads. What we can promise is the work: a website built to rank on Google and to be found in AI search, and a Review Magnet that makes asking for a review one tap.",
      },
    ],
    cta: {
      heading: "Find out what we would build for your business.",
      link: { label: "See Webline", href: "/webline" },
    },
    card: {
      title: "KeyFoby went from 2 or 3 leads a week to more than 50.",
      blurb:
        "A mobile car locksmith in Hamilton who was getting by on Facebook Marketplace. We built the website and its search rankings, and helped build his ads. He ran the ads himself. KeyFoby is a client.",
    },
    og: {
      lines: ["KeyFoby went from", "2 or 3 leads a week", "to more than 50."],
      footer: "We built the website and its search rankings, and helped build his ads. He ran the ads himself. Client.",
    },
    about: {
      types: ["LocalBusiness", "Locksmith"],
      name: "KeyFoby",
      url: "https://keyfoby.com",
      address: { locality: "Hamilton", region: "ON", country: "CA" },
      ownedByCompany: false,
    },
  },
  {
    slug: "fixible",
    client: "Fixible",
    url: "https://fixible.ca",
    industry: "Phone and device repair",
    location: "Hamilton, Ontario",
    services: ["Website", "SEO", "AEO", "GEO"],
    published: true,
    datePublished: "2026-09-17",
    dateModified: "2026-11-29",
    metaTitle: "Fixible, our own Hamilton repair shop: calls every day, $0 in ads",
    metaDescription:
      "Fixible is our own phone repair shop in Hamilton. It gets calls every day with $0 in ads, through Google and AI search. This is the website and search work behind it, and why customers say ChatGPT and Gemini sent them.",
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
    quote: null,
    video: null,
    sections: [
      {
        id: "up-against",
        heading: "What Fixible was up against",
        answer:
          "An independent shop in a category owned by chains, franchise pages and directories, with customers who need an answer today and no budget for ads.",
        body: [
          "Fixible is our own repair shop, in a Hamilton market where the first page of Google belongs to national chains, franchise locations and directory listings. Someone with a cracked screen searches once, calls the first place that looks real, and goes.",
          "There was no ad budget, and there was not going to be one. The site had to do the whole job: be found, answer the questions, and get the call.",
        ],
      },
      {
        id: "what-we-built",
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
        id: "what-happened",
        heading: "What happened",
        answer:
          "Calls every day with $0 in ads, through Google and AI search. Customers say ChatGPT and Gemini sent them.",
        body: [
          "Fixible has never run a paid ad. It gets repair calls in Hamilton every day through Google and AI search.",
          "Because Fixible is our own shop, we hear first-hand how customers found it. Some said Google search. Others said they had asked ChatGPT or Gemini for a phone repair place in Hamilton, and Fixible was the answer.",
          "BrightLocal's Local Consumer Review Survey 2026 found that 45% of US consumers now use AI tools to find local business recommendations, up from 6% a year earlier. The customers were already asking, and the assistants could describe Fixible with confidence.",
        ],
      },
      {
        id: "why",
        heading: "Why an assistant recommends one shop and not another",
        answer:
          "Assistants recommend businesses they can identify without guessing: what it is, where it works, what it offers, when it is open, and answers that do not contradict each other anywhere on the web.",
        body: [
          "An AI assistant draws on what it has read and what it can look up, and it recommends the businesses it can describe accurately. A shop whose site says it is an electronics repair business in Hamilton, lists the eight areas it serves, names every repair it does, states its hours and warranty, and answers the common questions in plain language is easy to recommend. A shop whose site is a photo carousel and a contact form is hard to recommend.",
          "The work that gets a page to rank on Google is the same work that makes it recommendable by an assistant. The difference is discipline: every fact stated explicitly, in the text and in the structured data, the same way everywhere.",
        ],
      },
      {
        id: "for-you",
        heading: "What this means for your business",
        answer:
          "If your website does not state the basics in a way a machine can read, you are hard to find in AI search, which more and more people now use to choose a local business.",
        body: [
          "Most local business sites were built to look good to a person and say almost nothing a machine can use. That was enough when the only path to you was a Google search and a scroll. Now 45% of US consumers also use AI tools to find local business recommendations.",
          // Wherever Grow is described, the ad spend sentence goes with it (spec section 5).
          "This is exactly what Webline is: a website for any business that needs to be found, with the SEO, AEO and GEO work built in. And once the calls come, Convert answers every one of them and books the job. Grow adds Google and Meta ads built and run for you, with the ad spend paid by you straight to Google and Meta.",
        ],
      },
    ],
    stats: [
      {
        text: "45% of US consumers now use AI tools such as ChatGPT and Gemini to find local business recommendations, up from 6% in 2025.",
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
      body: "Webline is the same build: a website with the SEO, AEO and GEO work done, for one fixed price in CAD. Or book a 30-minute call and we will show you what your current site is telling Google and ChatGPT about you.",
      link: { label: "See Webline", href: "/webline" },
    },
    card: {
      title: "Fixible, our own repair shop, gets calls every day with $0 in ads.",
      blurb:
        "Fixible is our own phone and device repair shop in Hamilton. We built the website and the search work behind it. It has never run an ad, and customers say ChatGPT and Gemini sent them.",
    },
    og: {
      lines: ["Fixible gets", "calls every day", "with $0 in ads."],
      footer: "Fixible · Our own repair shop · Hamilton, Ontario",
    },
    about: {
      // schema.org has no type for phone and device repair ("ElectronicsRepair" is not one, and
      // validators flag it), so LocalBusiness alone.
      types: ["LocalBusiness"],
      name: "Fixible",
      url: "https://fixible.ca",
      address: { locality: "Hamilton", region: "ON", country: "CA" },
      // Fixible is our own repair shop, and the site says so plainly on every
      // surface (spec 3.5 section 6). This reverses the earlier owner rule of
      // 2026-09-29 that the site never says Fixible is ours. The spec allows
      // "our own repair shop" or "owned by our founder", so it is not settled
      // that the company owns it: keep this false (no parentOrganization in the
      // schema) until the owner confirms company ownership (decision D6).
      ownedByCompany: false,
    },
  },
  {
    slug: "stoneworks",
    client: "Stoneworks Interlock",
    url: "https://stoneworksinterlock.com",
    industry: "Interlock and hardscaping",
    // Spec section 6 gives no city, so the study prints none and its schema has no
    // address until the owner says where the business is (owner checklist).
    location: null,
    services: ["Website"],
    published: true,
    datePublished: "2026-11-29",
    dateModified: "2026-11-29",
    metaTitle: "Stoneworks Interlock: revenue from $8K to $31K a month in 5 months",
    metaDescription:
      "Stoneworks Interlock grew revenue from $8K to $31K a month in 5 months. We built the site. The owner ran his own ads to it. Stoneworks is a client.",
    h1: "Stoneworks Interlock grew revenue from $8K to $31K a month in 5 months.",
    h1Accent: "",
    intro:
      "Stoneworks Interlock is an interlock and hardscaping business and a Tekmadev client. Its revenue went from $8K to $31K a month in 5 months. We built the site. The owner ran his own ads to it.",
    basis: {
      built: "The website",
      ownerDid: "Ran his own ads to it",
      relationship: "Client",
    },
    facts: [
      { label: "Business", value: "Stoneworks Interlock" },
      { label: "Live at", value: "stoneworksinterlock.com", href: "https://stoneworksinterlock.com" },
    ],
    summary:
      "Stoneworks Interlock, an interlock and hardscaping business, grew revenue from $8K to $31K a month in 5 months. We built the site. The owner ran his own ads to it. Stoneworks is a client.",
    // The same owner item as the homepage's Stoneworks quote (owner checklist, placeholders).
    quote: null,
    quotePlaceholder: "[OWNER QUOTE, in his words]",
    video: null,
    sections: [
      {
        id: "what-we-built",
        heading: "What we built",
        answer: "The website.",
        // No body until the owner confirms what the site includes: a body line could only repeat the answer.
        body: [],
        placeholder: "[WHAT THE STONEWORKS SITE INCLUDES, owner to confirm]",
      },
      {
        id: "what-he-did",
        heading: "What the owner did",
        answer: "He ran his own ads to the site.",
        body: [
          "The owner ran his own advertising and sent it to the site we built. We did not run his ads, so we do not count them as our work.",
        ],
      },
      {
        id: "what-happened",
        heading: "What happened",
        answer: "Revenue went from $8K to $31K a month in 5 months.",
        body: [
          "Revenue depends on more than a website: the offer, the ads and the work itself all play a part. So we print the number with what each side did: we built the site, and the owner ran his own ads to it.",
        ],
      },
      {
        id: "for-you",
        heading: "What this means for your business",
        answer:
          "If you already run ads, the site they land on is where each click turns into an inquiry or a lost visit.",
        body: [
          "Webline is a website built to be found and to turn visits into inquiries. If you would rather we run the ads too, Grow adds Google and Meta ads built and run for you, with the ad spend paid by you straight to Google and Meta.",
        ],
      },
    ],
    stats: [],
    faqs: [
      {
        q: "Is Stoneworks Interlock a Tekmadev client?",
        a: "Yes. Stoneworks Interlock is a client. We built the site, and the owner ran his own ads to it.",
      },
      {
        q: "Did Tekmadev run the ads?",
        a: "No. The owner ran his own ads to the site we built. We print the result with both facts, because both played a part.",
      },
      {
        q: "Can you do the same for my business?",
        a: "Every market is different, and nobody can promise a revenue number. What we can promise is the work: a website built to turn visits into inquiries and, if you want it, ads built and run by us with the spend paid by you straight to Google and Meta.",
      },
    ],
    cta: {
      heading: "Find out what we would build for your business.",
      link: { label: "See Webline", href: "/webline" },
    },
    card: {
      title: "Stoneworks Interlock grew revenue from $8K to $31K a month in 5 months.",
      blurb: "We built the site. The owner ran his own ads to it. Stoneworks is a client.",
    },
    og: {
      lines: ["Stoneworks grew revenue", "from $8K to $31K", "a month in 5 months."],
      footer: "We built the site. The owner ran his own ads to it. Client.",
    },
    about: {
      types: ["LocalBusiness", "HomeAndConstructionBusiness"],
      name: "Stoneworks Interlock",
      url: "https://stoneworksinterlock.com",
      address: null,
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

/** "Mobile car locksmith · Hamilton, Ontario", or the industry alone when the place is not confirmed. */
export function caseStudyPlaceLine(c: Pick<CaseStudy, "industry" | "location">): string {
  return c.location ? `${c.industry} · ${c.location}` : c.industry;
}

/** The index at /case-studies, and the strings every study page shares. */
export const caseStudiesHub = {
  metaTitle: "Case studies: what Tekmadev built and what happened",
  metaDescription:
    "What we built for KeyFoby, Fixible and Stoneworks Interlock, what each owner did himself, and what happened. Fixible is our own repair shop. We print no projections.",
  /** The index h1. */
  title: "What we built for real businesses, and what happened next.",
  lede: "Each study says what we built, what the owner did himself, how we know the business and what changed. We print no projections, and nothing we could not show you.",
  /** Visually hidden h2 over the list. */
  listHeading: "The case studies",
  readLink: "Read the case study",
  buildsLabel: "More builds",
  call: { heading: "Find out what we would build for your business." },
  /** The index ItemList JSON-LD name. */
  itemListName: "Tekmadev case studies",
  /** Under the h1 of every study, then " · {long date}". */
  byline: "By {name}, founder",
  breadcrumbLabel: "Breadcrumb",
  breadcrumbHome: "Home",
  breadcrumbIndex: "Case studies",
  sourcesHeading: "Sources",
  faqHeading: "Frequently asked questions",
  moreHeading: "More case studies",
  /** The share card's alt, one constant for every study (the card itself names the business). */
  shareAlt: "Case study by {name}",
  /** The share card's top-right label and bottom-right line. */
  shareLabel: "Case study",
  shareFooterRight: "No projections",
};
