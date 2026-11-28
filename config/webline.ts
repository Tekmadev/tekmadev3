/**
 * Copy for the Webline sales page (/webline) and the Webline block on the home
 * page. Prices are never written here: they come from the `products` table
 * (edited in the admin). Strings use {price} (the one-time build fee),
 * {monthly} (Webline Care per month) and {days} (days after purchase before
 * the first monthly charge); `fillWebline` fills them in. Callers format
 * {price} and {monthly} with formatMoney(cents, currency, { code: true }), so
 * the filled value already reads "$997 CAD": copy never writes CAD after a
 * placeholder. Everything that IS a fact about the offer (scope, design
 * approval, care) is written once here and read by the page, the JSON-LD, the
 * OG image, and llms.txt.
 *
 * Voice: plain operator voice, full sentences. No em dashes, no emoji, no
 * exclamation marks. Every price says CAD. No payment plan of any kind:
 * Webline is one payment, in full. Tekmadev 3.5 reverses the earlier owner
 * rule (2026-09-12) that made a payment plan the Webline closer. No results
 * guarantee; the one promise in writing here is the design approval or a full
 * refund, on the real terms in the Terms (Section 5A).
 *
 * Delivery time: never a number of days. Until owner decisions D1 and D2, the
 * only go-live line is "Live as soon as your onboarding is finished." This
 * replaces the earlier rule (2026-09-29) that described speed in words of its
 * own (see config/webline-delivery.ts).
 *
 * Webline Care, one true statement everywhere: "Webline Care is required for as
 * long as we host your site. It is month to month. If you cancel, we move the
 * site to hosting in your name when you ask." Never "No contract" or a bare
 * "Cancel anytime".
 *
 * Unsourced numbers stay out (3.5 plan, 4.16): no dollar ranges for the other
 * options, no "bought separately" value per item, no struck-through total.
 *
 * Layout code splits some headlines: Process on ". ", Guarantee and FinalCta
 * on ", ". Keep exactly one such separator in those headlines.
 */

export const WEBLINE_ID = "webline" as const;

export const webline = {
  meta: {
    title: "Webline: a startup website that gets found",
    description:
      "Custom-designed startup website with SEO, GEO, and AEO built in. Up to 5 pages, copy written for you, launched on your domain. The build is one payment, and Webline Care hosts and maintains it after launch.",
  },

  hero: {
    eyebrow: "Webline · for startups",
    lines: ["A startup website"],
    accent: "that gets found.",
    sub: "Modern design that does not look like a template, with SEO, GEO, and AEO built in from day one, so Google and AI search can find you and cite you. After launch, Webline Care keeps it fast, secure and up to date, month to month, so it never becomes the site nobody touches.",
    cta: "Get Webline",
    secondary: "See what's included",
    /** Shown under the buttons. */
    priceLine: "{price}, one payment. Then {monthly} a month for hosting and care, starting {days} days after you buy.",
    stats: [
      { value: "15 min", label: "One form from you, we write the rest" },
      { value: "5 pages", label: "Designed and written for you" },
      { value: "AI search", label: "SEO, GEO, and AEO built in" },
    ],
  },

  problem: {
    eyebrow: "The problem",
    headline: "You have three ways to get a website right now. All three are bad.",
    options: [
      {
        name: "The template builder",
        cost: "A monthly fee, plus your weekends",
        body: "You pick a theme, and so do plenty of other businesses. Google cannot tell you apart, and neither can your customers. Nothing is written for search, so nothing ranks.",
      },
      {
        name: "The freelancer",
        cost: "A one-off quote, if they show up",
        body: "The job often runs longer than planned. SEO is a separate quote, and AI search is rarely on the list. When they move on, your access can go with them.",
      },
      {
        name: "The agency",
        cost: "A large budget and a discovery phase",
        body: "You get a strategy deck, several rounds of revisions and a launch date months away. The work can be great, but it is priced for companies with a marketing department.",
      },
    ],
    resolve:
      "Webline is the fourth option: custom design and search setup at one fixed price, built by a team of developers that has built 20+ websites and systems since 2019.",
  },

  stack: {
    eyebrow: "What you get",
    headline: "Everything a startup website needs to get found, and nothing it doesn't.",
    intro: "Here is everything that comes with Webline, built and launched for you.",
    items: [
      {
        title: "Custom modern design",
        body: "Designed around your brand from a blank page, with dark mode, motion and typography that looks the part.",
      },
      {
        title: "Up to 5 pages, copy written for you",
        body: "Home, about, services or product, contact, and one more. Headlines and pages that say what you do and why it matters. You answer a short form, we write.",
      },
      {
        title: "SEO foundation",
        body: "Keyword-mapped pages, titles and descriptions, schema markup, sitemap, Search Console. The groundwork Google needs to index and rank you.",
      },
      {
        title: "GEO and AEO layer",
        body: "Generative Engine Optimization and Answer Engine Optimization: llms.txt, FAQ markup, entity-rich copy. So ChatGPT, Perplexity, and Google AI can find you and cite you when someone asks.",
      },
      {
        title: "Fast and mobile-first",
        body: "Made with a modern web framework, served from a fast global network and built to pass Core Web Vitals, so pages load quickly on any phone.",
      },
      {
        title: "Lead capture built in",
        body: "Contact form to your inbox, click-to-call, booking link, and analytics. So the traffic turns into conversations.",
      },
      {
        title: "Launched on your domain",
        body: "DNS, SSL, redirects from your old site if you have one. Live, secure, and yours.",
      },
    ],
    priceLabel: "Webline, all of it",
    /** Under the price in the stack card, so it reads as a continuation of "{price}". */
    priceNote: "to build, one payment, paid in full by card at checkout.",
    careNote:
      "Then {monthly} a month for hosting and care, starting {days} days after you buy. Webline Care is required while we host your site, and it is month to month.",
  },

  care: {
    eyebrow: "After launch",
    headline: "Most websites start dying the day they launch. Yours gets looked after.",
    body: "Software goes out of date. A security patch gets missed. A contact form quietly stops sending, and nobody notices for three months while leads hit a dead end. That is what happens to a website with no one looking after it. Webline Care is the fix: we host it, keep it secure and backed up, watch it around the clock, and make your small edits when you ask.",
    priceLabel: "Webline Care",
    /** Under the monthly figure on the care card. */
    priceNote: "a month, starting {days} days after you buy.",
    /** The one true statement about Webline Care (3.5 plan, 3.6), one sentence per point. */
    points: [
      "Webline Care is required for as long as we host your site.",
      "It is month to month.",
      "If you cancel, we move the site to hosting in your name when you ask.",
    ],
  },

  bonuses: {
    eyebrow: "Included, no extra charge",
    headline: "Three things included at no extra charge.",
    items: [
      {
        title: "Priority build slot",
        body: "We schedule your build as soon as your payment and intake form are in. Your site is live as soon as your onboarding is finished.",
      },
      {
        title: "30 days of post-launch fixes",
        body: "Send us a typo, a broken link or a photo you want swapped, and we fix it at no charge for 30 days after launch.",
      },
      {
        title: "Google Business Profile setup guide",
        body: "The step-by-step we use with every local client, so your map listing and your website work together.",
      },
    ],
  },

  process: {
    eyebrow: "How it works",
    headline: "Pay today. Live as soon as your onboarding is finished.",
    steps: [
      {
        when: "Today",
        title: "Pay and brief",
        body: "Checkout takes two minutes. Your portal invite lands in your inbox. You set up hosting and care (nothing is charged that day), fill in a 15-minute form about your business, and upload your logo.",
      },
      {
        when: "Right after",
        title: "We write and design",
        body: "We map your keywords, write your pages, and design your homepage. You get on with running your startup.",
      },
      {
        when: "Your call",
        title: "You approve the concept",
        body: "The homepage design lands in your portal. Love it, or tell us exactly what to change. We revise once, free.",
      },
      {
        when: "Once onboarding is finished",
        title: "You're live",
        body: "Pages built, SEO wired, submitted to Google and Bing, launched on your domain. Plus a walkthrough video so you can edit anything.",
      },
    ],
  },

  proof: {
    eyebrow: "Built by",
    headline: "The team behind 20+ websites and systems built since 2019.",
    body: "Webline is the website layer of the system we build and run for service businesses. It is built by the same developers with the same search playbook, packaged for a business that is just getting started.",
    /** Labels for the three facts every result shows (spec section 6). */
    basisLabels: { built: "We built", ownerDid: "The owner", relationship: "Relationship" },
    /** Shown for a portfolio build, which carries no result. */
    buildNote: "A website we built.",
  },

  compare: {
    eyebrow: "Side by side",
    headline: "How the four options compare.",
    columns: ["Template builder", "Freelancer", "Agency", "Webline"],
    rows: [
      {
        label: "Price",
        values: ["A monthly fee, for as long as you use it", "A quote per project", "A large project budget", "{price} once, then {monthly} a month"],
      },
      { label: "Time to live", values: ["Your weekends", "Their schedule", "After a discovery phase", "As soon as your onboarding is finished"] },
      { label: "Custom design", values: [false, "Sometimes", true, true] },
      { label: "Copy written for you", values: [false, "Extra", true, true] },
      { label: "SEO foundation", values: [false, "Extra", true, true] },
      { label: "AI search (GEO, AEO)", values: [false, false, "Rarely", true] },
      { label: "Hosting and upkeep", values: ["You, on weekends", "Extra, if they reply", "A monthly retainer", "Done for you, month to month"] },
      { label: "You own the site", values: ["Locked to platform", "Usually", true, true] },
    ],
  },

  /**
   * Webline against the two do-it-yourself platforms buyers ask about most.
   * Shown right under the table above. Every cell about WordPress or Wix must
   * stay true and checkable, because it names a real product:
   * - Wix: a site cannot be moved to another host, only its domain can
   *   (support.wix.com, "Exporting or Embedding Your Wix Site Elsewhere").
   * - WordPress: keeping core, themes and plugins updated is the main security
   *   job, and plugin and theme auto-updates are off by default
   *   (developer.wordpress.org/advanced-administration/security/ and
   *   wordpress.org/documentation/article/plugins-themes-auto-updates/).
   * No prices, speed or ranking claims about either: we cannot source them.
   * Re-check both sources before changing a cell.
   */
  platforms: {
    headline: "What about WordPress or Wix?",
    intro:
      "Both are good tools if you want to build and look after a website yourself. Webline is for a business that wants it built, found and looked after for them.",
    firstHeader: "What it takes",
    columns: ["WordPress", "Wix", "Webline"],
    rows: [
      { label: "Who builds it", values: ["You, or a developer you hire", "You, starting from a template", "We design and build it for you"] },
      { label: "Copy written for you", values: [false, false, true] },
      { label: "SEO setup", values: ["Plugins you install and set up", "Built-in settings you fill in", "Done for you, with schema and a sitemap"] },
      { label: "AI search (GEO, AEO)", values: ["Up to you", "Up to you", true] },
      { label: "Updates and security", values: ["You keep core, theme and plugins updated", "Handled by Wix", "Done for you, month to month"] },
      { label: "Small edits after launch", values: ["You, or your developer", "You", "Included in Webline Care"] },
      { label: "Moving it later", values: ["Yes, it is yours to move", "Only the domain can leave Wix", "Yes, we move it to hosting in your name"] },
      { label: "Price", values: ["Hosting, a theme and plugins, plus your time", "A monthly plan, for as long as you use it", "{price} once, then {monthly} a month"] },
    ],
  },

  /**
   * The design approval promise. It must never say more than the Terms
   * (config/legal.ts, Section 5A): concept first in the portal, one revision
   * round, a full refund of the build fee if the client does not wish to go
   * ahead after it, and non-refundable once the concept is approved.
   */
  guarantee: {
    eyebrow: "Design approval",
    /** Small label at the top of the card. */
    cardEyebrow: "In writing",
    headline: "Approve the design concept, or get a full refund.",
    body: "You see your homepage design before we build anything else. If you do not love it, we revise it once at no charge. If you still do not want to go ahead, we refund the build fee in full. Once you approve it, we build the rest, and from then on the build fee is non-refundable.",
    /** The big figure on the guarantee card. */
    display: { value: "Full refund", label: "of the build fee if you do not approve the design concept" },
    points: [
      "Homepage concept in your portal first",
      "One free revision round on the concept",
      "Full refund if you do not wish to go ahead after the revision",
      "Non-refundable once you approve the concept",
    ],
  },

  fit: {
    eyebrow: "Is this you?",
    yes: {
      title: "Webline is for",
      items: [
        "Startups at pre-seed or seed who need a real site before the next pitch",
        "Founders launching a service, a local business, or a consultancy",
        "Anyone with a template site that has never brought in a lead",
        "Teams that want to be found on Google and in AI answers from day one",
      ],
    },
    no: {
      title: "Webline is not for",
      items: [
        "Online stores with hundreds of products",
        "Web apps, portals, or anything with logins",
        "20-page corporate sites (talk to us about Grow instead)",
        "Anyone who wants to skip the 15-minute intake form",
      ],
    },
  },

  faqs: [
    {
      q: "What exactly is included in Webline?",
      a: "A custom-designed website of up to 5 pages with the copy written for you, the SEO foundation (metadata, schema markup, sitemap, Search Console), the GEO and AEO layer for AI search (llms.txt, FAQ markup, entity-rich copy), lead capture (contact form, click-to-call, booking link, analytics), launch on your domain with SSL, a walkthrough video, and 30 days of post-launch fixes. After launch, Webline Care hosts and maintains it for {monthly} a month, starting {days} days after you buy.",
    },
    {
      q: "Why not just build it on WordPress or Wix?",
      a: "You can, and both work well if you want to build and look after the site yourself. On WordPress you keep the core, the theme and the plugins updated, or pay someone to. A Wix site stays on Wix, because Wix does not let you move a site to another host. With Webline we design the site, write the copy, set it up for Google and AI search, and look after it for {monthly} a month. If you ever leave, we move it to hosting in your name when you ask.",
    },
    {
      q: "What do SEO, GEO, and AEO mean?",
      a: "SEO is Search Engine Optimization: getting ranked on Google and Bing. GEO is Generative Engine Optimization: getting cited by AI tools like ChatGPT, Perplexity, and Google AI Overviews. AEO is Answer Engine Optimization: structuring your pages so they are the answer when someone asks a question. Webline sets up all three from day one.",
    },
    {
      q: "When will my site be live?",
      a: "Live as soon as your onboarding is finished. We start as soon as we have your intake form, your logo and access to your domain, and how long onboarding takes depends on your business. You follow every step in your portal, and nothing goes live until you have approved the design.",
    },
    {
      q: "I don't have copy, photos, or a logo. Can you still build it?",
      a: "Copy, yes: we write it from your intake form. Photos: we use licensed stock or brand-appropriate visuals if you have none. Logo: you need one. If you do not have one yet, we can quote a simple wordmark separately.",
    },
    {
      q: "Do I own the website?",
      a: "Yes. Once it is paid for, the website, its design and its copy are yours, and your domain stays in your name. We host it for you on Webline Care. If you cancel, we move it to a hosting account in your name when you ask.",
    },
    {
      q: "What is the {monthly} a month for, and can I cancel?",
      a: "Webline Care: secure hosting with SSL, security and software updates, uptime monitoring, backups, small text and image edits when you ask, and your SEO, GEO, and AEO foundation kept current. It starts {days} days after you buy. Webline Care is required for as long as we host your site. It is month to month. If you cancel, we move the site to hosting in your name when you ask.",
    },
    {
      q: "What if I need more pages, a blog, or a booking system later?",
      a: "Webline is built on the same foundation as our Convert and Grow systems, so you can add the AI receptionist, booking, follow-up automation or a blog later on the site you already have. Extra pages are quoted flat before any work starts.",
    },
    {
      q: "What is the refund policy?",
      a: "You approve the homepage design concept before we build the rest. If you do not wish to go ahead after one free revision round, you get a full refund of the build fee and Webline Care is cancelled before it ever charges. Once you approve the concept and we build the rest, the build fee is non-refundable, because the work is done and it is yours. Webline Care is month to month, and a month that has already started is not refunded.",
    },
    {
      q: "Can I pay in US dollars?",
      a: "Checkout is in Canadian dollars, and Webline is paid in full by card. If your card is in another currency, your card provider converts at their rate.",
    },
  ],

  finalCta: {
    eyebrow: "Last step",
    headline: "Get your startup found, on Google and in AI search.",
    body: "Two minutes at checkout and fifteen minutes on the intake form. Then a website built to rank, get cited and capture leads, with a team keeping it that way for {monthly} a month.",
    cta: "Get Webline",
    /** Under the button. `payLine` when a care plan is configured, `payLineNoCare` when not. */
    payLine: "One payment, then {monthly} a month for hosting and care.",
    payLineNoCare: "One payment.",
    reassurance: ["Approve the design or get a full refund", "Paid in full by card at checkout", "Hosting and care, month to month"],
  },

  /**
   * The Webline block on the home page (/#webline). Written for a different
   * reader than the sales page: someone who landed here for the growth system
   * and turns out to be a founder who is not ready for a retainer. Its job is
   * to sell the click to /webline, not the purchase. {price}, {monthly} and
   * {days} are filled in at render from the products table.
   */
  home: {
    eyebrow: "New · Webline",
    headline: "A website that gets found, built and looked after for you.",
    accent: "{price}, one payment.",
    sub: "Webline is a custom startup website with SEO, GEO, and AEO built in, launched on your domain. The build fee is one payment, paid in full by card, and we start as soon as your intake form is in.",
    points: [
      {
        title: "A custom design",
        body: "Drawn around your brand from a blank page.",
      },
      {
        title: "Five pages, written for you",
        body: "You fill in one 15-minute form. We write every page and every headline.",
      },
      {
        title: "Found by Google and by AI",
        body: "SEO, GEO, and AEO wired in from day one, so Google and AI search can find you and cite you.",
      },
      {
        title: "Live once onboarding is finished",
        body: "Pay today, brief us today, and we launch as soon as your onboarding is finished. Then 30 days of fixes at no charge.",
      },
    ],
    guarantee:
      "You see the design first. If you do not love it, we revise it once at no charge. If you still do not want to go ahead, we refund the build fee in full.",
    card: {
      priceHead: "Build fee, one payment",
      careLine:
        "Then {monthly} a month for hosting and care, starting {days} days after you buy. Required while we host your site, month to month.",
      cta: "See everything you get",
      fine: "Paid in full by card at checkout.",
      badges: ["Approve the design or get a full refund", "You own the site", "Month to month care"],
    },
  },

  sticky: {
    label: "Webline",
    cta: "Get started",
  },
} as const;

export type WeblineCompareValue = string | boolean;

/**
 * Formatted prices a page passes around; see the placeholders at the top of
 * this file. Format `price` and `monthly` with formatMoney(..., { code: true })
 * so every printed price says CAD. `price` is one payment, in full: Tekmadev
 * 3.5 removed the split-payment field and its placeholder.
 */
export type WeblineMoney = {
  price: string;
  currency: string;
  /** Webline Care per month, or null when no plan is configured. */
  monthly: string | null;
  trialDays: number;
};

export function fillWebline(text: string, m: WeblineMoney): string {
  return text
    .replaceAll("{price}", m.price)
    .replaceAll("{monthly}", m.monthly ?? "a monthly fee")
    .replaceAll("{days}", String(m.trialDays));
}
