/**
 * Copy for the Webline sales page (/webline): the page, its FAQPage and
 * Product JSON-LD, and its share card. The copy sheet is docs/3.5/PHASE4_PLAN.md
 * section 3.1. Prices are never written here: they come from the `products`
 * table (edited in the admin), formatted with formatMoney(cents, currency,
 * { code: true }), so a filled value already reads "$997 CAD" and copy never
 * writes CAD after a placeholder.
 *
 * Placeholders, filled at render:
 * - {price} the one-time build fee, {monthly} Webline Care per month, {days}
 *   the days after purchase before the first monthly charge, {plusMonthly} and
 *   {plusSetup} Webline Plus (only while it is on sale): fillWebline().
 * - {goLive} the go-live sentence, weblineGoLiveBullet(goLive) from
 *   config/home.ts, so owner decisions D1 and D2 change it here with the
 *   homepage. The page fills it (fill() from config/home.ts, or the resolvers
 *   below); fillWebline() never does.
 * - {priceCell} the Webline price in the two comparison tables, and
 *   {plusSetupClause} the Plus setup in the FAQ: the resolvers below.
 * A missing price never prints a number from code: its sentence has a
 * no-price or no-care variant, and the phrase "a monthly fee a month" never
 * appears.
 *
 * Voice: plain operator voice, full sentences. No em dashes, no emoji, no
 * exclamation marks. Every price says CAD. No payment plan of any kind:
 * Webline is one payment, in full (Tekmadev 3.5 reverses the earlier owner
 * rule, 2026-09-12, that made a payment plan the Webline closer). No results
 * guarantee; the one refund promise is the design approval, on the real terms
 * in the Terms (Section 5A).
 *
 * Delivery time: never a number of days. Until owner decisions D1 and D2, the
 * only go-live line is "Live as soon as your onboarding is finished" (see
 * config/webline-delivery.ts), and it always comes from config/home.ts.
 *
 * Webline Care, one true statement everywhere: "Webline Care is required for as
 * long as we host your site. It is month to month. If you cancel, we move the
 * site to hosting in your name when you ask." Never "No contract" or a bare
 * "Cancel anytime".
 *
 * Unsourced numbers stay out (3.5 plan, 4.16): no dollar ranges for the other
 * options, no "bought separately" value per item, no struck-through total.
 *
 * Other readers: the portal Plans page reads `stack.items[].title` and
 * `guarantee.headline`, and app/grow/welcome reads WEBLINE_ID. Keep those,
 * fillWebline() and WeblineMoney stable (PHASE4_PLAN section 5).
 */

export const WEBLINE_ID = "webline" as const;

/** One FAQ entry. Every entry whose q or a holds {monthly} carries qNoCare / aNoCare for when no care price is printed. */
export type WeblineFaq = {
  q: string;
  a: string;
  qNoCare?: string;
  aNoCare?: string;
  /** Shown only while Webline Plus is on sale (the care levels list it). */
  onlyWithPlus?: true;
};

const faqItems: readonly WeblineFaq[] = [
  {
    q: "What exactly is included in Webline?",
    a: "A custom-designed website of up to 5 pages with the copy written for you, the SEO foundation (metadata, schema markup, sitemap, Search Console), the GEO and AEO layer for AI search (llms.txt, FAQ markup, entity-rich copy), lead capture (contact form, click-to-call, booking link, analytics), launch on your domain with SSL, a walkthrough video, 30 days of post-launch fixes and 1 Review Magnet. After launch, Webline Care hosts and maintains it for {monthly} a month, starting {days} days after you buy.",
    aNoCare:
      "A custom-designed website of up to 5 pages with the copy written for you, the SEO foundation (metadata, schema markup, sitemap, Search Console), the GEO and AEO layer for AI search (llms.txt, FAQ markup, entity-rich copy), lead capture (contact form, click-to-call, booking link, analytics), launch on your domain with SSL, a walkthrough video, 30 days of post-launch fixes and 1 Review Magnet. After launch, Webline Care hosts and maintains it for a monthly fee, starting {days} days after you buy.",
  },
  {
    // The product a Webline buyer gets (config/products.ts review_magnet). Never a claim about KeyFoby's own disc.
    q: "What is the Review Magnet?",
    a: "A custom-branded stand for your counter or van, with a tap chip and a QR code. A customer taps it with their phone, or scans it, and lands on your Google review page. One comes with Webline, made with your business name.",
  },
  {
    q: "Why not just build it on WordPress or Wix?",
    a: "You can, and both work well if you want to build and look after the site yourself. On WordPress you keep the core, the theme and the plugins updated, or pay someone to. A Wix site stays on Wix, because Wix does not let you move a site to another host. With Webline we design the site, write the copy, set it up for Google and AI search, and look after it for {monthly} a month. If you ever leave, we move it to hosting in your name when you ask.",
    aNoCare:
      "You can, and both work well if you want to build and look after the site yourself. On WordPress you keep the core, the theme and the plugins updated, or pay someone to. A Wix site stays on Wix, because Wix does not let you move a site to another host. With Webline we design the site, write the copy, set it up for Google and AI search, and look after it on a monthly plan. If you ever leave, we move it to hosting in your name when you ask.",
  },
  {
    q: "What do SEO, GEO, and AEO mean?",
    a: "SEO is Search Engine Optimization: getting ranked on Google and Bing. GEO is Generative Engine Optimization: getting cited by AI tools like ChatGPT, Perplexity, and Google AI Overviews. AEO is Answer Engine Optimization: structuring your pages so they are the answer when someone asks a question. Webline sets up all three from day one.",
  },
  {
    q: "When will my site be live?",
    a: "{goLive}. We start as soon as we have your intake form, your logo and access to your domain, and how long onboarding takes depends on your business. You follow every step in your portal, and nothing goes live until you have approved the design.",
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
    qNoCare: "What is the monthly fee for, and can I cancel?",
    a: "Webline Care: secure hosting with SSL, security and software updates, uptime monitoring, backups, small text and image edits when you ask, and your SEO, GEO, and AEO foundation kept current. It starts {days} days after you buy. Webline Care is required for as long as we host your site. It is month to month. If you cancel, we move the site to hosting in your name when you ask.",
  },
  {
    q: "What is Webline Plus?",
    a: "A care plan you can pick instead of Webline Care, at the care step in your client portal. It includes everything in Webline Care, a text back for missed calls, a review request after every job and monthly search upkeep for Google and AI search, for {plusMonthly} a month{plusSetupClause}.",
    onlyWithPlus: true,
  },
  {
    q: "What if I need more pages, a blog, or a booking system later?",
    a: "Webline is built on the same foundation as our Convert and Grow systems, so you can add the AI receptionist, booking, follow-up automation or a blog later on the site you already have. Extra pages are quoted flat before any work starts.",
  },
  {
    q: "What is the refund policy?",
    // Must never say more than the Terms (config/legal.ts, Section 5A, "Design approval and refunds").
    a: "You approve the homepage design concept before we build the rest. If you do not wish to go ahead after one free revision round, tell us in writing: we refund the build fee in full within 10 business days and cancel Webline Care before it ever charges. Once you approve the concept, or once the build goes ahead with your knowledge, the build fee is non-refundable, because the work is done and it is yours. Webline Care is month to month, and a month that has already started is not refunded.",
  },
  {
    q: "Can I pay in US dollars?",
    a: "Checkout is in Canadian dollars, and Webline is paid in full by card. If your card is in another currency, your card provider converts at their rate.",
  },
];

export const webline = {
  meta: {
    title: "Webline: a website that gets your business found",
    description:
      "A custom website for your business with SEO, GEO and AEO built in: up to 5 pages, copy written for you, launched on your domain, 1 Review Magnet included.",
    keywords: [
      "website for small business",
      "local business website",
      "website design Canada",
      "SEO website",
      "AI search optimized website",
      "GEO AEO website",
      "Webline",
      "Tekmadev",
    ],
  },

  hero: {
    /** The page's h1. */
    title: "A website that gets your business found.",
    /** The share card sets the h1 on these three lines; joined with spaces they must equal `title` (the card throws if not). */
    ogLines: ["A website that", "gets your", "business found."],
    lede: "We design and write a custom website for your business, set it up so Google and AI search can find it and cite it, and launch it on your domain. After launch, Webline Care keeps it fast, secure and up to date.",
    /** The secondary button, to #included. */
    included: "See what's included",
    /** The buy card's offer label. */
    cardLabel: "Webline",
    /** Under the price, as its continuation. */
    once: "once, then {monthly} a month for hosting and care, starting {days} days after you buy",
    onceNoCare: "once, then a monthly plan for hosting and care",
    /** The card's fixed bullets; the go-live bullet, weblineGoLiveBullet(goLive), follows them. "1 Review Magnet" must equal includedReviewMagnets on webline in config/products.ts. */
    bullets: [
      "Custom site of up to 5 pages, copy written for you",
      "Set up for Google and AI search",
      "Launched on your domain, with SSL",
      "1 Review Magnet included",
    ],
    cta: "Get Webline",
    ctaWithPrice: "Get Webline for {price}",
    /** Two fine-print lines under the buy button. */
    fine: ["Paid in full by card at checkout.", "Approve the design concept, or get a full refund."],
  },

  /** The share card (app/webline/opengraph-image.tsx), also the image Stripe shows at checkout. The note prints only when the products row exists. */
  og: {
    label: "Webline",
    note: "{price}, one payment. Then {monthly} a month for hosting and care.",
    noteNoCare: "{price}, one payment.",
    footerRight: "Up to 5 pages · copy written for you · 1 Review Magnet",
  },

  /** After Stripe sends the buyer back (?checkout=). {goLive} is filled on the server. */
  checkoutNotice: {
    success:
      "Payment received. Your client portal invite is on its way to your inbox, so give it a few minutes. Set your password and fill in the 15-minute intake. {goLive}.",
    cancelled: "Checkout cancelled, and no charge was made. Webline is here whenever you are ready.",
  },

  proof: {
    /** The ledger band's visually hidden h2. */
    srHeading: "Proof",
    buildsLabel: "More builds",
    caseStudiesLink: "See the case studies",
    /** Ledger items from config/home.ts, by id, in this order, printed verbatim. */
    ledger: ["fixible", "keyfoby-leads", "built"],
  },

  stack: {
    heading: "Everything your website needs to get found, built and launched for you.",
    intro:
      "One price covers the design, the writing, the search setup and the launch. You fill in a 15-minute form about your business, and we do the rest.",
    /** Titles are also the Product JSON-LD features and the portal Plans list. */
    items: [
      {
        title: "Custom modern design",
        body: "Designed around your brand from a blank page, with dark mode, motion and type that looks the part.",
      },
      {
        title: "Up to 5 pages, copy written for you",
        body: "Home, about, services, contact and one more. Headlines and pages that say what you do and why it matters. You answer a short form, and we write.",
      },
      {
        title: "SEO foundation",
        body: "Keyword-mapped pages, titles and descriptions, schema markup, a sitemap and Search Console: the groundwork Google needs to index and rank you.",
      },
      {
        title: "GEO and AEO layer",
        body: "Generative engine optimization and answer engine optimization: llms.txt, FAQ markup and entity-rich copy, so ChatGPT, Perplexity and Google AI can find you and cite you when someone asks.",
      },
      {
        title: "Fast and mobile-first",
        body: "Made with a modern web framework, served from a fast global network and built to pass Core Web Vitals, so pages load quickly on any phone.",
      },
      {
        title: "Lead capture built in",
        body: "A contact form to your inbox, click-to-call, a booking link and analytics, so visits turn into conversations.",
      },
      {
        title: "Launched on your domain",
        body: "DNS, SSL and redirects from your old site if you have one, plus a walkthrough video so you can edit anything.",
      },
      {
        // The product a Webline buyer gets (config/products.ts review_magnet `includes`), not KeyFoby's own disc.
        title: "1 Review Magnet included",
        body: "A custom-branded stand with a tap chip and a QR code that opens your Google review page. We make it with your business name and ship it to you in Canada or the United States.",
      },
      {
        title: "30 days of post-launch fixes",
        body: "Send us a typo, a broken link or a photo to swap, and we fix it at no charge for 30 days after launch.",
      },
      {
        title: "Google Business Profile setup guide",
        body: "The step-by-step we use with every local client, so your map listing and your website work together.",
      },
    ],
  },

  process: {
    heading: "What happens after you pay.",
    steps: [
      {
        when: "Today",
        title: "Pay and brief",
        body: "Checkout takes two minutes, and your portal invite lands in your inbox. You set up hosting and care (nothing more is charged that day), fill in a 15-minute form about your business and upload your logo.",
      },
      {
        when: "Next",
        title: "We write and design",
        body: "We map your keywords, write your pages and design your homepage. You get on with running your business.",
      },
      {
        when: "Your call",
        title: "You approve the concept",
        body: "The homepage design lands in your portal. Approve it, or tell us exactly what to change, and we revise it once, free.",
      },
      {
        when: "After onboarding",
        title: "You are live",
        body: "Pages built, search set up, submitted to Google and Bing and launched on your domain, with a walkthrough video so you can edit anything.",
      },
    ],
  },

  care: {
    heading: "Once it is live, Webline Care looks after it.",
    body: "Software goes out of date. A security patch gets missed. A contact form quietly stops sending, and nobody notices for three months while leads hit a dead end. That is what happens to a website with no one looking after it. Webline Care is the fix: we host it, keep it secure and backed up, watch it around the clock, and make your small edits when you ask.",
    label: "Webline Care",
    /** Under the monthly price, as its continuation. */
    priceNote: "a month, starting {days} days after you buy.",
    /** The one true statement about Webline Care (3.5 plan, 3.6), one sentence per point. */
    points: [
      "Webline Care is required for as long as we host your site.",
      "It is month to month.",
      "If you cancel, we move the site to hosting in your name when you ask.",
    ],
    /** Shown only while Webline Plus is on sale (the live care levels list it). */
    plus: {
      label: "Webline Plus",
      lead: "Pick Webline Plus instead of Webline Care when you want missed calls and reviews handled too.",
      /** Under the monthly price; the setup clause follows it only when the setup is above 0. */
      priceNote: "a month",
      setup: "plus a one-time {plusSetup} setup",
      note: "You choose your care plan at the care step in your client portal, after you buy Webline.",
    },
  },

  compare: {
    heading: "How Webline compares.",
    intro:
      "A template builder, a freelancer or an agency can each build you a website. Here is how the four usually compare.",
    firstHeader: "What you get",
    // "Agency" names other firms, never Tekmadev.
    columns: ["Template builder", "Freelancer", "Agency", "Webline"],
    rows: [
      { label: "Price", values: ["A monthly fee, for as long as you use it", "A quote per project", "A large project budget", "{priceCell}"] },
      { label: "Time to live", values: ["Your weekends", "Their schedule", "After a discovery phase", "{goLive}"] },
      { label: "Custom design", values: [false, "Sometimes", true, true] },
      { label: "Copy written for you", values: [false, "Extra", true, true] },
      // The template builder's two search cells match the Wix column of `platforms` below.
      { label: "SEO foundation", values: ["Up to you", "Extra", true, true] },
      { label: "AI search (GEO, AEO)", values: ["Up to you", false, "Rarely", true] },
      { label: "Hosting and upkeep", values: ["You, on weekends", "Extra, quoted separately", "A monthly retainer", "Done for you, month to month"] },
      { label: "You own the site", values: ["Locked to platform", "Usually", true, true] },
    ],
    /** {priceCell}, the Webline price in both tables: with a care price, without one, and with no price at all. */
    price: {
      withCare: "{price} once, then {monthly} a month",
      noCare: "{price} once, then a monthly plan",
      noPrice: "One payment, then a monthly plan",
    },
    /** Screen-reader words for a tick and a cross. */
    yes: "Yes",
    no: "No",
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
      { label: "Price", values: ["Hosting, a theme and plugins, plus your time", "A monthly plan, for as long as you use it", "{priceCell}"] },
    ],
  },

  /**
   * The promises in writing. 01 must never say more than the Terms
   * (config/legal.ts, Section 5A): concept first in the portal, one revision
   * round, a full refund of the build fee if the client does not wish to go
   * ahead after it, and non-refundable once the concept is approved.
   */
  writing: {
    heading: "What we put in writing.",
    items: [
      {
        n: "01",
        title: "Approve the design concept, or get a full refund.",
        body: "You see your homepage design before we build anything else. If you do not love it, we revise it once at no charge. If you still do not want to go ahead, we refund the build fee in full. Once you approve it, we build the rest, and from then on the build fee is non-refundable.",
      },
      {
        n: "02",
        title: "Webline Care is month to month.",
        body: "It is required for as long as we host your site. If you cancel, we move the site to hosting in your name when you ask.",
      },
      {
        n: "03",
        title: "The site is yours.",
        body: "Once it is paid for, the website, its design and its copy are yours, and your domain stays in your name.",
      },
    ],
  },

  /** Kept for the portal Plans page, which prints it. The same words as writing 01. */
  guarantee: {
    headline: "Approve the design concept, or get a full refund.",
  },

  fit: {
    heading: "Is Webline right for you?",
    yes: {
      title: "Webline is for",
      items: [
        "A business that needs to be found by people searching for what it does",
        "A new business that needs a real website before its first customers",
        "Anyone with a template site that has never brought in a lead",
        "Owners who want to show up on Google and in AI answers",
      ],
    },
    no: {
      title: "Webline is not for",
      items: [
        "Online stores with hundreds of products",
        "Web apps, portals or anything with logins",
        "Sites of 20 pages or more, which we scope on a call",
        "Anyone who wants to skip the 15-minute intake form",
      ],
    },
  },

  /** The visible FAQ and the FAQPage JSON-LD both come from weblineFaqItems(), so they never differ. */
  faqs: {
    heading: "Straight answers.",
    items: faqItems,
  },

  finalCta: {
    heading: "Get your business found on Google and in AI search.",
    body: "Two minutes at checkout and fifteen minutes on the intake form. Then a website built to rank, get cited and capture leads, with a team keeping it that way for {monthly} a month.",
    bodyNoCare:
      "Two minutes at checkout and fifteen minutes on the intake form. Then a website built to rank, get cited and capture leads, with a team keeping it that way, month to month.",
    cta: "Get Webline",
    ctaWithPrice: "Get Webline for {price}",
    /** Under the button, only under a printed price. `payLineNoCare` when no care price is printed. */
    payLine: "One payment, then {monthly} a month for hosting and care.",
    payLineNoCare: "One payment.",
    reassurance: ["Approve the design or get a full refund", "Paid in full by card at checkout", "Hosting and care, month to month"],
    phoneLead: "or call",
    book: "Book a call",
  },

  /**
   * The phone buy bar. Each line must fit one line at 360px wide beside the
   * button (measured in Geist: "Then $77 CAD a month" is 148px of the 164px
   * left; "... for care" was 201px and did not fit).
   */
  sticky: {
    label: "Webline",
    cta: "Get Webline",
    line: "Then {monthly} a month",
    lineNoCare: "One payment",
  },
} as const;

export type WeblineCompareValue = string | boolean;

/**
 * Formatted prices a page passes around; see the placeholders at the top of
 * this file. Every string is formatMoney(..., { code: true }), so it says CAD.
 * `price` is one payment, in full: Tekmadev 3.5 removed the split-payment field
 * and its placeholder.
 */
export type WeblineMoney = {
  price: string;
  currency: string;
  /** Webline Care per month, or null when no plan is configured. */
  monthly: string | null;
  trialDays: number;
  /** Webline Plus per month, only while Plus is on sale. */
  plusMonthly?: string | null;
  /** Webline Plus one-time setup, only when Plus is on sale and the setup is above 0. */
  plusSetup?: string | null;
};

/** Fills {price}, {monthly}, {days}, {plusMonthly} and {plusSetup}. Not {goLive}: the page passes the resolved sentence. */
export function fillWebline(text: string, m: WeblineMoney): string {
  return text
    .replaceAll("{price}", m.price)
    .replaceAll("{monthly}", m.monthly ?? "a monthly fee")
    .replaceAll("{days}", String(m.trialDays))
    .replaceAll("{plusMonthly}", m.plusMonthly ?? "")
    .replaceAll("{plusSetup}", m.plusSetup ?? "");
}

/** The prices the FAQ needs. Built even when no Webline price prints. */
export type WeblineFaqMoney = {
  monthly: string | null;
  trialDays: number;
  plusMonthly: string | null;
  plusSetup: string | null;
};

/** In development a token left in resolved copy (a typo, a missing value) fails loudly instead of shipping. */
function assertResolved(text: string): string {
  if (process.env.NODE_ENV !== "production" && (/\{\w+\}/.test(text) || text.includes("a monthly fee a month"))) {
    throw new Error(`config/webline: unresolved copy "${text}"`);
  }
  return text;
}

/**
 * The resolved FAQ, used by the visible list and the FAQPage JSON-LD, so the
 * two match character for character. Drops the Plus item while Plus is not on
 * sale, uses the no-care wording when no care price is printed, and fills
 * every token.
 */
export function weblineFaqItems(m: WeblineFaqMoney, goLiveSentence: string): { q: string; a: string }[] {
  const plusSetupClause = m.plusSetup ? `, ${webline.care.plus.setup.replaceAll("{plusSetup}", m.plusSetup)}` : "";
  // With no care price every {monthly} must have been swapped for its no-care
  // variant already; one left over stays a token, so assertResolved catches it.
  const resolve = (text: string) =>
    assertResolved(
      text
        .replaceAll("{monthly}", m.monthly ?? "{monthly}")
        .replaceAll("{days}", String(m.trialDays))
        .replaceAll("{plusMonthly}", m.plusMonthly ?? "")
        .replaceAll("{plusSetupClause}", plusSetupClause)
        .replaceAll("{goLive}", goLiveSentence),
    );
  const noCare = m.monthly === null;
  return webline.faqs.items
    .filter((f) => !f.onlyWithPlus || m.plusMonthly !== null)
    .map((f) => ({
      q: resolve(noCare && f.qNoCare ? f.qNoCare : f.q),
      a: resolve(noCare && f.aNoCare ? f.aNoCare : f.a),
    }));
}

/** The Webline price as one table cell: with a care price, without one, or with no price printed at all. */
export function weblineComparePrice(money: WeblineMoney | null): string {
  const p = webline.compare.price;
  if (!money) return p.noPrice;
  return assertResolved(fillWebline(money.monthly ? p.withCare : p.noCare, money));
}

/** One comparison cell with {priceCell} and {goLive} filled. Ticks and crosses pass through. */
export function weblineCompareCell(value: WeblineCompareValue, money: WeblineMoney | null, goLiveSentence: string): WeblineCompareValue {
  if (typeof value !== "string") return value;
  return assertResolved(value.replaceAll("{priceCell}", weblineComparePrice(money)).replaceAll("{goLive}", goLiveSentence));
}
