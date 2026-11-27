/**
 * Single source of truth for Tekmadev brand, business info, content data, and theme colors.
 *
 * Change a value here and it propagates everywhere: nav, footer, every section,
 * SEO/JSON-LD schemas, OG image, Cal embed, viewport metadata, manifest, and llms.txt.
 *
 * If you change colors, also update the matching @theme block in app/globals.css
 * (Tailwind reads CSS variables; this TS mirror is only for non-CSS contexts).
 */

// Module-local helpers so the same string is reused inside objects below.
const _email = "hi@tekmadev.com";
const _legalEmail = "info@tekmadev.com";
const _phoneTel = "+18669661988";
const _phoneDisplay = "1-866-966-1988";
const _phonePretty = "+1 (866) 966-1988";
const _phoneSchema = "+1-866-966-1988";
const _calLink = "tekmadev/start";
const _calNamespace = "startbooking";
const _calUrl = `https://cal.com/${_calLink}`;
// www, not the bare domain. tekmadev.com answers with a redirect to www, so a
// canonical, sitemap entry or schema @id on the bare domain points search
// engines at a URL that is never the final one. `business.domain` below stays
// "tekmadev.com": that is how the name is written, not where pages live.
const _siteUrl = "https://www.tekmadev.com";
const _portalHost = "account.tekmadev.com";

/**
 * Client portal. Served by this same app on a dedicated subdomain: the proxy
 * rewrites `account.tekmadev.com/<path>` to the internal `/portal/<path>`
 * routes. Locally the portal runs at `account.localhost:3000` (browsers
 * resolve *.localhost to the loopback address without any hosts-file edit).
 */
export const portal = {
  host: _portalHost,
  url: `https://${_portalHost}`,
  devHost: "account.localhost",
  /** Internal route prefix the proxy rewrites to. Never appears in client URLs. */
  internalPrefix: "/portal",
  /** Booking link for the onboarding kickoff call. */
  kickoffCalUrl: _calUrl,
  /**
   * Identifiers clients add when granting delegated access. Fill these in as
   * our business accounts exist; the portal shows them in the access steps.
   * (The key name is historical. Tekmadev is never called an agency in copy.)
   */
  agencyAccess: {
    email: _email,
    metaBusinessId: "",
    googleAdsManagerId: "",
  },
};

/** The founder's own public profiles. Shown as icons beside the photo, and as sameAs in the Person schema. */
export type FounderProfile = {
  network: "linkedin" | "instagram";
  label: string;
  url: string;
};
const _founderProfiles: FounderProfile[] = [
  {
    network: "linkedin",
    label: "LinkedIn",
    url: "https://www.linkedin.com/in/sajistreo3/",
  },
  // Clean profile URL only: a link copied from the app carries share tokens that identify the sharer.
  {
    network: "instagram",
    label: "Instagram",
    url: "https://www.instagram.com/its.shajeed/",
  },
];

const _office = {
  line1: "40 Courtland Ave",
  city: "Hamilton",
  province: "Ontario",
  country: "Canada",
  postalCode: "L9B 1X6",
};

export const business = {
  name: "Tekmadev",
  legalName: "Tekmadev Innovations Inc.",
  domain: "tekmadev.com",
  url: _siteUrl,
  /**
   * The long company description (JSON-LD and llms.txt). The short line for a
   * meta description is `brand.subhead`; keep the two jobs apart (3.5 plan, 4.1).
   */
  description:
    "Tekmadev is a team of developers in Hamilton and Ottawa, Ontario. We build websites that get found on Google and AI search, and the system that answers every call and message, books the job and asks for the review. We build it, we run it, and we answer for the result.",
  foundingYear: 2019,
  email: _email,
  legalEmail: _legalEmail,
  registeredOffice: _office,
  jurisdictions: {
    primary: "Ontario, Canada",
  },
  privacyOfficer: {
    // Owner's choice (2026-09-20): the public name is "Shajeed I.", never the full legal name.
    name: "Shajeed I.",
    photo: "/images/assets/kazi.webp",
    profiles: _founderProfiles,
    title: "Founder and Privacy Officer",
    email: _legalEmail,
  },
  legalDates: {
    effective: "2026-05-16",
    /**
     * Privacy Policy (and the consent records stamped with its version). Production
     * has "2026-10-06" for the text without Section 12 (the app and team members),
     * so this text needs a later version: move it to the day it goes live.
     */
    lastUpdated: "2026-10-08",
    /**
     * Terms of Service, Cookie Policy and the client agreements (config/agreements.ts
     * uses it as the agreement version, so moving it asks clients to accept again).
     * Move it only when one of those documents changes.
     *
     * PENDING, owner decision D7 (Tekmadev 3.5): config/legal.ts and
     * config/agreements.ts now carry the 3.5 text (the performance guarantee closed
     * to new engagements, payment plans removed), but this value still names the
     * previous version, because the go-live day is not decided yet. Before that text
     * goes live, move this value to the go-live day and set `guaranteeClosedOn` in
     * config/legal.ts to the same day in long form, in the same commit. Until
     * both are set, a release guard in config/legal.ts stops every production
     * build (VERCEL_ENV=production), so the new text cannot go live under this
     * date or with "[RETIREMENT DATE]" on /terms. The
     * previous version, 2026-10-06, carried the guarantee; its text is the one at
     * git 9c610c9 and is archived at docs/3.5/archive/legal-2026-10-06.ts.txt.
     * Moving it asks a client to accept again only when provisioning runs for that
     * client.
     */
    termsLastUpdated: "2026-10-06",
    /** The /account-deletion page's first publish date (move it to the day it goes live); the older documents keep `effective`. */
    accountDeletionEffective: "2026-10-08",
  },
  phone: {
    tel: _phoneTel,
    display: _phoneDisplay,
    pretty: _phonePretty,
    schemaOrg: _phoneSchema,
  },
  booking: {
    link: _calLink,
    namespace: _calNamespace,
    url: _calUrl,
  },
  areasServed: [
    { type: "Country" as const, name: "Canada", code: "CA" },
    { type: "Country" as const, name: "United States", code: "US" },
    { type: "Place" as const, name: "Europe", code: "EU" },
  ],
  languages: ["English", "French"],
  social: { twitter: "@tekmadev" },
};

/**
 * Canadian ownership, written once and read by the badge component, the
 * footer, llms.txt, and the JSON-LD. Incorporated in Ontario, founder and
 * team in Canada, work done in Canada: the claim is about who builds it, not
 * only where the invoice is issued, so keep it accurate if that ever changes.
 *
 * Owner's rule (2026-09-20): never present the business as running from one
 * city. Hamilton is the head office; the co-founders work from Hamilton and
 * Ottawa. The badge names no city at all, only Canada.
 */
export const canadian = {
  short: "Proudly Canadian",
  label: "100% Canadian owned and operated",
  tagline: "Designed, built and supported in Canada",
  /** Where the people are, for the few sentences that say it. The head office stays `registeredOffice`. */
  teamPlaces: `${_office.city} and Ottawa, ${_office.province}`,
  long: `${business.legalName} is a Canadian company, 100% Canadian owned and operated. Incorporated in ${_office.province}, with its head office in ${_office.city} and its co-founders working from ${_office.city} and Ottawa. Every system we build is designed, built, and supported in Canada.`,
};

/**
 * Positioning, written once (Tekmadev 3.5). The slogan, share-image line and
 * default page title are `slogan`; the short meta description is `subhead`;
 * the long company description is `business.description`.
 *
 * The bookings guarantee and its slogan were retired in 3.5 (2026-11-27). The
 * earlier owner rule that the public slogan stays the guarantee line is
 * reversed: no results guarantee goes back in here in any wording.
 */
export const brand = {
  slogan: "More customers who are ready to book.",
  subhead:
    "Tekmadev builds websites that get found on Google and AI search, and the system that answers and books every lead. Built and run by developers since 2019.",
  audience:
    "Any business where a customer books a job, a visit or a consultation: home services, auto services, clinics, professional offices and others",
  keywords: [
    "website design for local businesses",
    "local SEO",
    "AI search optimization",
    "AI receptionist",
    "missed call text back",
    "online booking system",
    "lead follow-up automation",
    "Google review requests",
    "Google Ads management",
    "Meta Ads management",
    "web development",
    "AI development",
    "custom software development",
    "Tekmadev",
  ],
  knowsAbout: [
    "Web development",
    "Local SEO",
    "AI search optimization (GEO and AEO)",
    "AI receptionists",
    "Lead response automation",
    "Online booking",
    "Review generation",
    "Google Ads",
    "Meta Ads",
    "Custom software and AI integrations",
    "Mobile app development",
  ],
  /**
   * What we put in writing: exactly three, rendered as the "What we put in
   * writing" list. They replace the retired guarantee and stay limited to what
   * Tekmadev controls. The real Webline terms behind the first line (one free
   * revision round, the build fee is non-refundable once the concept is
   * approved) live in the Terms. The third line is the fallback until the owner
   * decides a go-live wording: no day count, no "first month free".
   *
   * The 30 days' notice in the second line is the growth plan term (Terms,
   * "Term and termination"). Webline Care can be cancelled at any time with no
   * minimum, so the line names growth plans and never reads as a Webline term.
   */
  promises: [
    "Webline: you approve the design concept, or you get a full refund.",
    "Growth plans are month to month, and either side can end one with 30 days' written notice. You keep your domain, your website content, your ad accounts and your customer data.",
    "Live as soon as your onboarding is finished.",
  ],
};

/**
 * Mirror of the @theme block in app/globals.css (light) and the `html.dark`
 * block (dark). Tailwind utilities still read the CSS vars; these objects are
 * only for places that cannot read CSS vars: Cal embed cssVarsPerTheme, OG
 * image, viewport.themeColor, and manifest theme_color.
 *
 * If you change a color, update BOTH this file and the matching block in
 * app/globals.css so the two stay in sync.
 */
export const theme = {
  bg: "#f5f2eb",
  bg2: "#fbf9f4",
  bg3: "#ede9de",
  surface: "#ffffff",

  ink: "#0d0c0a",
  ink2: "#2a2722",
  ink3: "#5a564d",
  ink4: "#8a857a",
  ink5: "#b0aca2",

  line: "rgba(13,12,10,0.08)",
  lineStrong: "rgba(13,12,10,0.14)",
  lineSoft: "rgba(13,12,10,0.05)",

  gold: "#a17a4f",
  goldDeep: "#7a5b3a",
  goldMid: "#b79368",
  goldSoft: "#dcc399",
  goldTint: "#f4ebd6",

  signal: "#b8392c",
};

export const themeDark: typeof theme = {
  bg: "#0e0d0b",
  bg2: "#16140f",
  bg3: "#080706",
  surface: "#1a1712",

  ink: "#f4f0e8",
  ink2: "#d6d0c4",
  ink3: "#a39d8f",
  ink4: "#78736a",
  ink5: "#56524b",

  line: "rgba(244,240,232,0.1)",
  lineStrong: "rgba(244,240,232,0.16)",
  lineSoft: "rgba(244,240,232,0.06)",

  gold: "#c89c65",
  goldDeep: "#a8814f",
  goldMid: "#d7b07a",
  goldSoft: "#e8d1a6",
  goldTint: "#221b10",

  signal: "#d8503f",
};

/**
 * Company facts shown as stats (hero, client rail, /grow). Only facts from
 * spec section 6 belong here, and each must be one the owner can defend with a
 * document or a named person.
 *
 * - "built" is the only company number allowed: 20+ websites and systems built
 *   since 2019.
 * - "reply" is a capability (what the system does for every new lead), never a
 *   measured average. Do not relabel it "Avg" anything.
 * - "founded" is the founding year, with where the team works.
 *
 * Look a stat up by `key` with heroStat(), never by its label: labels are copy
 * and change, and a label lookup that misses drops the figure without an error.
 *
 * The old aggregate stats (and the earlier note that they were confirmed as
 * real) were removed in 3.5 because they cannot be documented. Never add one
 * back that is not in spec section 6.
 */
export type HeroStatKey = "built" | "reply" | "founded";
export type HeroStat = { key: HeroStatKey; value: string; label: string };

export const heroStats: HeroStat[] = [
  { key: "built", value: "20+", label: "Websites and systems built since 2019" },
  { key: "reply", value: "<1 min", label: "Reply to every new lead, day or night" },
  { key: "founded", value: "2019", label: "Founded, with a team in Hamilton and Ottawa" },
];

/** The stat with this key. Throws when it is missing, so a renamed or deleted key fails the build instead of dropping a figure. */
export function heroStat(key: HeroStatKey): HeroStat {
  const stat = heroStats.find((s) => s.key === key);
  if (!stat) throw new Error(`config/site: no heroStats entry with key "${key}"`);
  return stat;
}

/**
 * The three small facts every result must show (spec section 6). They are
 * what makes a result honest: hiding them would make the claim misleading.
 */
export type ProofBasis = {
  /** What we built, e.g. "The website and its search rankings". */
  built: string;
  /** What the owner did himself, e.g. "Ran his own ads". */
  ownerDid: string;
  /** How we know the business, e.g. "Client", "Family business", "Our own repair shop". */
  relationship: string;
};

/**
 * One result from spec section 6, written in words. There is no numeric
 * metric and no computed percentage: a result is shown the way it was told,
 * never animated or derived. No field carries a delivery time or a day count.
 */
export type ProofWin = {
  /** Stable id for lookups (config/clients.ts, case studies). Never a label. */
  id: string;
  /** Plain words, the way a customer would say it. */
  industry: string;
  /** Only when section 6 gives it. */
  location?: string;
  company: string;
  /** Their live website; when set, the company name links out. */
  url?: string;
  /** Our write-up at /case-studies, when there is one. */
  caseStudy?: string;
  /** The short big line on a card, in words, e.g. "50+ a week". Never a computed percentage. */
  headline: string;
  /** The small line under the headline that says what it counts, e.g. "Leads a week, up from 2 or 3". */
  framing: string;
  /** Where it started, when section 6 gives a starting point. */
  before?: string;
  /** Where it is now, as a full phrase. */
  after: string;
  /** What we built, what the owner did, and the relationship. Always shown with the result. */
  basis: ProofBasis;
};

/**
 * The only results the site may show (spec section 6), in this order. No other
 * client is named. Fixible is our own repair shop, and the site says so
 * plainly: this reverses the earlier owner rule (2026-09-29) that hid the
 * ownership.
 */
export const proofWins: ProofWin[] = [
  {
    id: "keyfoby",
    industry: "Mobile car locksmith",
    location: "Hamilton, Ontario",
    company: "KeyFoby",
    url: "https://keyfoby.com",
    headline: "50+ a week",
    framing: "Leads a week, up from 2 or 3",
    before: "2 or 3 leads a week, from Facebook Marketplace",
    after: "More than 50 leads a week",
    basis: {
      built: "The website and its search rankings",
      ownerDid: "Ran his own ads",
      relationship: "Family business",
    },
  },
  {
    id: "fixible",
    industry: "Phone and device repair",
    location: "Hamilton, Ontario",
    company: "Fixible",
    url: "https://fixible.ca",
    // Literal on purpose: config/case-studies.ts exports CASE_STUDIES_PATH, but
    // importing it here would pull the whole case study config into every page.
    caseStudy: "/case-studies/fixible",
    headline: "Every day",
    framing: "Calls, with $0 spent on ads",
    after: "Calls every day through Google and AI search. Customers say ChatGPT and Gemini sent them.",
    basis: {
      built: "The website and the Google and AI search work",
      ownerDid: "No ads, ever",
      relationship: "Our own repair shop",
    },
  },
  {
    id: "stoneworks",
    industry: "Interlock and hardscaping",
    company: "Stoneworks Interlock",
    url: "https://stoneworksinterlock.com",
    headline: "$31K a month",
    framing: "Revenue, up from $8K in 5 months",
    before: "$8K a month",
    after: "$31K a month, 5 months later",
    basis: {
      built: "The website",
      ownerDid: "Ran his own ads to it",
      relationship: "Client",
    },
  },
];

/**
 * A result as one sentence, from its words: "From {before} to {after}." when
 * there is a starting point, otherwise the `after` phrase alone. A comma goes
 * before "to" when `before` already has one, so the sentence still reads
 * ("From 2 or 3 leads a week, from Facebook Marketplace, to more than 50 leads
 * a week."). The first letter of `after` is lowered to sit mid-sentence, so
 * keep `after` from starting with a proper noun when it has a `before`. Every
 * page that prints a result as a sentence uses this, so one result is never
 * worded two ways.
 */
export function proofResultSentence(w: ProofWin): string {
  const after = w.after.replace(/\.$/, "");
  if (!w.before) return `${after}.`;
  const joiner = w.before.includes(",") ? ", to " : " to ";
  return `From ${w.before}${joiner}${after.charAt(0).toLowerCase()}${after.slice(1)}.`;
}

/** A website we built, named with no result attached. */
export type PortfolioBuild = {
  id: string;
  name: string;
  industry: string;
  url?: string;
};

/**
 * Builds only (spec section 6): a name, an industry and the live site. Never a
 * number or a result claim here. Dessert Shot joins in Phase 3.
 */
export const portfolioBuilds: PortfolioBuild[] = [
  { id: "down2detail", name: "Down2Detail", industry: "Auto detailing", url: "https://down2detail.ca" },
];

export type SystemStep = {
  n: string;
  label: string;
  title: string;
  body: string;
  spec: string;
};

/**
 * The loop: Found, Answered, Booked, Reviewed. More reviews lift the ranking,
 * which feeds step one. Read by the homepage system section, the HowTo JSON-LD
 * and llms.txt. "Under a minute" and "day or night" are capabilities, never
 * written as a measured average.
 */
export const systemSteps: SystemStep[] = [
  {
    n: "01",
    label: "Found",
    title: "Customers find you on Google and in AI search.",
    body: "We build your website and keep it ranking on Google and in AI search like ChatGPT and Gemini, so people who need you find you first.",
    spec: "Website and search",
  },
  {
    n: "02",
    label: "Answered",
    title: "Every call and message gets a reply.",
    body: "New leads get a reply in under a minute, day or night. An AI receptionist answers when you can't, and a missed call gets a text back.",
    spec: "Under a minute",
  },
  {
    n: "03",
    label: "Booked",
    title: "The job lands on your calendar.",
    body: "The customer picks a time that works. Follow-up keeps going until they book or say no, so nobody falls through.",
    spec: "Calendar and follow-up",
  },
  {
    n: "04",
    label: "Reviewed",
    title: "Every customer is asked for a review.",
    body: "After the job, every customer gets a review request. More reviews lift your ranking, which brings in the next customer.",
    spec: "Review requests",
  },
];

export type FAQ = { q: string; a: string };

/**
 * The homepage FAQ, also the FAQPage JSON-LD and llms.txt. The ownership
 * answer must match the Terms: the client owns the domain, website content,
 * ad accounts and customer data; the automation and AI setup is ours.
 */
export const faqs: FAQ[] = [
  {
    q: "What does Tekmadev do?",
    a: "We bring you customers who are ready to book. We build your website so it gets found on Google and in AI search, answer every call and message in under a minute, put the job on your calendar, and ask every customer for a review after the job. Developers build it, run it and answer for the result.",
  },
  {
    q: "Who is it for?",
    a: "Any business where a customer books a job, a visit or a consultation: home services, auto services, clinics, professional offices and others. If your customers book time with you, the system fits.",
  },
  {
    q: "Do you guarantee results?",
    a: "We do not promise a number of customers, because your market, your offer and your prices decide that as much as we do. What we put in writing: Webline comes with a design approval or a full refund, every plan is month to month, and you keep your domain, your website content, your ad accounts and your customer data.",
  },
  {
    q: "How long until it is live?",
    a: "Live as soon as your onboarding is finished. How long onboarding takes depends on your business and the tools you already use, and you can follow every step in your client portal.",
  },
  {
    q: "Who runs the system after it is built?",
    a: "We do. The same developers who build it keep it running, tune it and answer for the result. You see every lead and every booking in your portal.",
  },
  {
    q: "Do I own what you build?",
    a: "You own your domain, your website content, your ad accounts and all of your customer data. The automation and AI setup is ours, and it runs for as long as you are a client. If you leave, we export your data to you on request.",
  },
  {
    q: "What if I don’t get enough leads yet?",
    a: "Then we start with getting found: a website that ranks on Google and shows up in AI search. Our Grow plan adds Google and Meta ads, built and run by us, with the ad spend paid by you directly to Google and Meta.",
  },
];

export type TrustSignal = {
  iconName: "Clock" | "ShieldCheck" | "Zap";
  text: string;
};

export const trustSignals: TrustSignal[] = [
  { iconName: "Clock", text: "A 30-minute call, no pressure" },
  { iconName: "ShieldCheck", text: "Month to month. You keep your domain, content and data." },
  { iconName: "Zap", text: "Built and run by developers" },
];

/**
 * The product line-up behind the nav dropdown. Every offer Tekmadev sells is
 * a "line" you switch on, hence Webline, Callline, GASline.
 *
 * An item with no `href` renders as coming soon: shown, dimmed, not clickable.
 * Add the href (and a blurb) the day it ships and it becomes a live link with
 * no other change.
 *
 * `hidden` keeps an item in this list but out of the menu, for products we are
 * not announcing yet. Callline and GASline are hidden until they are ready to
 * be talked about: drop the flag to bring one back as coming soon, or give it
 * an href to make it live.
 *
 * Note on the Growth System: it points at the public offer section, never at
 * /start. Prices stay private and are quoted on a call, so /start is noindex
 * and must not be linked from anywhere public.
 *
 * Blurbs follow the 3.5 rules: no results guarantee, no payment plan, no
 * delivery time. Webline is one payment, in full. The earlier owner rules that
 * made a payment plan the Webline closer (2026-09-12) and gave it a delivery
 * line (2026-09-29) are reversed: the go-live wording is "Live as soon as your
 * onboarding is finished".
 */
export type NavProduct = {
  name: string;
  /** Omit for coming soon. */
  href?: string;
  /** Not rendered at all. For products that are not announced yet. */
  hidden?: boolean;
  /** One line, benefit first. Optional while a product is unannounced. */
  blurb?: string;
  badge?: string;
};

export const productNav: { label: string; blurb: string; items: NavProduct[] } =
  {
    label: "What we build",
    blurb:
      "One system per problem. Buy the piece you need now, add the rest when you are ready.",
    items: [
      {
        name: "Growth System",
        href: "/#pricing",
        blurb:
          "Your website, every reply, every booking and every review, built and run for you.",
        badge: "Flagship",
      },
      {
        name: "Webline",
        href: "/webline",
        blurb: "A website that gets found on Google and in AI search.",
        badge: "New",
      },
      { name: "Callline", badge: "Coming soon", hidden: true },
      { name: "GASline", badge: "Coming soon", hidden: true },
    ],
  };

/**
 * Top-level page links, after the "What we build" dropdown. No "The System"
 * here: the dropdown's Growth System already takes people to that part of the
 * homepage, and two entries for one place read as a duplicate (owner,
 * 2026-09-30). The footer still lists both sections.
 */
export const navLinks = [
  { href: "/#proof", label: "Proof" },
  { href: "/tools", label: "Free tools" },
  { href: "/guides", label: "Guides" },
  { href: "/blog", label: "Blog" },
  { href: "/#faq", label: "FAQ" },
];

/**
 * Advertising measurement. The pixel id is public (it is in the page source of
 * any site that uses one); the Conversions API token is not, and lives only in
 * META_CAPI_ACCESS_TOKEN. Nothing here runs without the visitor's consent:
 * see lib/consent.ts.
 */
export const tracking = {
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "1636634394735845",
  /** The pixel fires on the live marketing site only, never the portal, a preview or localhost. */
  metaHosts: ["tekmadev.com", "www.tekmadev.com"],
  /** Set NEXT_PUBLIC_META_PIXEL_DEBUG=1 to let it run on localhost while testing. */
  metaDebug: process.env.NEXT_PUBLIC_META_PIXEL_DEBUG === "1",
};

/** The cookie banner. Accept and Decline carry equal weight by design. */
export const consentCopy = {
  title: "Cookies for our ads, if you are okay with it",
  body: "The site works the same either way. If you accept, we use a Meta cookie to measure our ads and show them to people like you. Nothing loads until you choose.",
  policyLabel: "Cookie Policy",
  accept: "Accept",
  decline: "Decline",
  settingsLabel: "Cookie settings",
};

/**
 * The client login entry in the nav. It sits apart from the page links because
 * it leaves the marketing site for the portal subdomain; the URL is computed
 * per environment by portalOrigin() so local dev lands on account.localhost.
 */
export const portalNav = {
  label: "Client login",
  hint: "Your onboarding, approvals, bookings and billing",
};

export const footerColumns = [
  {
    label: "Tekmadev",
    items: [
      { label: "About", href: "/about" },
      { label: "The System", href: "/#system" },
      { label: "Proof", href: "/#proof" },
      { label: "Case studies", href: "/case-studies" },
      { label: "Pricing", href: "/#pricing" },
      { label: "Webline", href: "/webline" },
      { label: "Free tools", href: "/tools" },
      { label: "Guides", href: "/guides" },
      { label: "Blog", href: "/blog" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  {
    label: "Connect",
    items: [
      { label: "Book a call", href: "/#book" },
      { label: "Email us", href: `mailto:${_email}` },
      { label: "Call us", href: `tel:${_phoneTel}` },
      { label: "Client login", href: `https://${_portalHost}` },
      { label: "Create a free account", href: `https://${_portalHost}/signup` },
    ],
  },
  {
    label: "Legal",
    items: [
      { label: "Privacy", href: "/privacy" },
      { label: "Terms", href: "/terms" },
      { label: "Cookies", href: "/cookies" },
      { label: "Account deletion", href: "/account-deletion" },
    ],
  },
];

export const footerCopy = {
  /** What Tekmadev does, in three words, under the footer logo. */
  pillars: ["Technology", "Marketing", "Development"],
  tagline: "We bring you customers who are ready to book. Built and run by developers since 2019.",
  signoff: "We build it, we run it, and we answer for the result.",
};

export const newsletterCopy = {
  eyebrow: "The Growth Memo",
  title: "The plays that fill calendars, in your inbox.",
  blurb:
    "One or two emails a month on getting found, replying fast and booking more of the customers you already get. No fluff. Unsubscribe anytime.",
  cta: "Subscribe",
  placeholder: "you@company.com",
  disclaimer:
    "Join for the growth playbook. We never share your email, and you can unsubscribe in one click.",
};

/**
 * The unsubscribe page, reached from the link in a newsletter.
 *
 * The first screen is allowed to make the case for staying: it reminds people
 * what they get for free. It is never allowed to get in the way. Both buttons
 * are the same size, leaving takes one click, and nothing here shames the
 * person for going. CASL requires an unsubscribe that is "readily performed",
 * so keep it that way when editing. `{email}` is swapped for the masked address.
 */
export const unsubscribeCopy = {
  eyebrow: "The Growth Memo",
  confirm: {
    title: "You're about to switch off the free part.",
    lead: "Clients pay us to install these plays. You get them for nothing: what is working right now to win more leads, follow up faster, and grow a business like yours.",
    points: [
      "The same growth plays we build for paying clients",
      "Business knowledge you can put to work the same week",
      "One or two emails a month. Never spam.",
    ],
    nudge:
      "We put real work into every memo and never ask for a cent. If it still isn't for you, no hard feelings. One click below and you're out.",
    stay: "Keep my free growth plays",
    leave: "Unsubscribe me",
    address: "This will unsubscribe {email}",
  },
  stay: {
    title: "Good call.",
    body: "You're still on the list. The next Growth Memo comes straight to your inbox, free as always.",
  },
  done: {
    title: "You're unsubscribed.",
    body: "We took {email} off the Growth Memo. You won't get any more marketing emails from us.",
    reasonPrompt: "Mind telling us why? It's optional, and it helps.",
    reasonThanks: "Thanks. That helps us make the memo better.",
    mistake: "Unsubscribed by mistake?",
    resubscribe: "Put me back on the list",
  },
  back: {
    title: "Welcome back.",
    body: "You're on the Growth Memo again. Same deal as before: free, useful, and one click to leave.",
  },
  invalid: {
    title: "Link not recognized",
    body: "This unsubscribe link is invalid or has expired. If you keep getting emails, reply to any of them and we'll remove you.",
    cta: "Email us to unsubscribe",
  },
  error: {
    title: "Something went wrong",
    body: "We couldn't process that just now. Please try again in a moment.",
  },
  home: "Back to tekmadev.com",
  /** Keys are stored in subscribers.unsubscribe_reason. Add freely, never rename. */
  reasons: [
    { key: "too_many", label: "Too many emails" },
    { key: "not_relevant", label: "Not relevant to me" },
    { key: "never_signed_up", label: "I never signed up" },
    { key: "other", label: "Something else" },
  ],
} as const;
