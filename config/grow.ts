/**
 * The /grow lead page and its welcome page.
 *
 * /grow is the link for ads, the bio and DMs: a short form that asks what the
 * business needs and roughly what it makes, saves a qualified lead, and sends
 * the person to /grow/welcome, which leads with the offer that fits their
 * answers (Grow, Webline, or custom work) and asks them to book the call
 * while they are warm.
 *
 * This file is pure data and pure functions: the admin, the API, the CRM
 * outbox and the mail read the codes and labels below, and the form (a client
 * component) reads it too, so it imports nothing.
 *
 * The answer codes below are stored as-is in public.leads (need, revenue_band;
 * CHECK constraints in supabase/migrations/20260928000001_grow_lead_form.sql)
 * and sent to the CRM. Add options freely; never rename or remove a code, or
 * old rows stop matching. The labels are what the CRM receives in tmd_need and
 * tmd_revenue_band (lib/crm/outbox.ts), and the speed-to-lead workflow there
 * branches on that exact text (docs/crm-setup.md): change a label and update
 * those If/Else branches in the CRM at the same time.
 */

export const GROW_PATH = "/grow";
export const GROW_WELCOME_PATH = "/grow/welcome";
/**
 * Length of the call, in the copy on /grow, the welcome page and the
 * reply email. Must match the Cal event at business.booking
 * (cal.com/tekmadev/start), which prints its own length right beside this copy.
 */
export const CALL_MINUTES = 30;

/** leads.source for this form. Lowercase: the CRM sends it as the contact's source. */
export const GROW_LEAD_SOURCE = "grow";

export const growNeeds = [
  { value: "customers", label: "More customers and booked jobs" },
  { value: "website", label: "A new or better website" },
  { value: "custom", label: "A custom build: AI, app or software" },
  { value: "content", label: "Content and motion graphics" },
  { value: "unsure", label: "Not sure yet, I want to talk it through" },
] as const;

export type GrowNeed = (typeof growNeeds)[number]["value"];

export const revenueBands = [
  { value: "pre", label: "Just starting, no revenue yet" },
  { value: "under_10k", label: "Under $10K a month" },
  { value: "10k_20k", label: "$10K to $20K a month" },
  { value: "20k_50k", label: "$20K to $50K a month" },
  { value: "50k_100k", label: "$50K to $100K a month" },
  { value: "100k_plus", label: "$100K+ a month" },
] as const;

export type RevenueBand = (typeof revenueBands)[number]["value"];

/**
 * Query parameter that preselects an answer on /grow, so a link from an email
 * or an ad about one offer lands with that offer already picked:
 * /grow?need=website. The person can still change it. Only real need codes
 * count; anything else is ignored.
 */
export const GROW_NEED_PARAM = "need";

/** Which offer the welcome page leads with. */
export type GrowPath = "growth" | "webline" | "custom";

export const GROW_PATHS: readonly GrowPath[] = ["growth", "webline", "custom"];

export function isGrowNeed(v: unknown): v is GrowNeed {
  return growNeeds.some((n) => n.value === v);
}

export function isRevenueBand(v: unknown): v is RevenueBand {
  return revenueBands.some((b) => b.value === v);
}

export function isGrowPath(v: unknown): v is GrowPath {
  return GROW_PATHS.includes(v as GrowPath);
}

export function needLabel(v: string | null | undefined): string | null {
  return growNeeds.find((n) => n.value === v)?.label ?? null;
}

export function revenueBandLabel(v: string | null | undefined): string | null {
  return revenueBands.find((b) => b.value === v)?.label ?? null;
}

/**
 * The offer that fits. What they asked for decides it; revenue only breaks the
 * tie for "more customers" and "not sure": a business with no revenue yet
 * needs to exist online before a growth system has anything to multiply.
 */
export function pathFor(need: GrowNeed, band: RevenueBand): GrowPath {
  if (need === "website") return "webline";
  if (need === "custom" || need === "content") return "custom";
  if (band === "pre") return "webline";
  return "growth";
}

/** The welcome page's order: the fitting offer first, the other two after it. */
export function pathOrder(first: GrowPath): GrowPath[] {
  return [first, ...GROW_PATHS.filter((p) => p !== first)];
}

/* ---------- page copy (Tekmadev 3.5, Phase 4: docs/3.5/PHASE4_PLAN.md 3.5) ----------
 *
 * Every visible string on /grow and /grow/welcome lives below, so a copy
 * change never touches a component. The rules (master prompt sections 3 to
 * 6): no price on either page (Grow is priced on a call; the Webline price on
 * the welcome page comes from the products table), no promised result, the
 * ad spend said plainly wherever Grow is described, a customer's result is a
 * booking, "Book a call" is the call to action, and only the section 6 proof,
 * each claim with the words that must appear with it.
 *
 * Tokens: {minutes} is CALL_MINUTES, {phone} is business.phone.display,
 * {first} is the first word of the name typed into the form, {price},
 * {monthly} and {days} are the live Webline price, care price and care start
 * delay. The results, the Grow and Convert lists, the month-to-month terms and
 * three of the FAQ answers are read from config/home.ts, so /grow and the
 * homepage never say the same thing two ways.
 */

export const growPage: {
  meta: { title: string; description: string };
  header: { homeLabel: string; callShort: string };
  h1: string;
  lede: string;
  fit: { heading: string; items: readonly string[] };
  /** body may hold {minutes}. */
  steps: { heading: string; items: readonly { title: string; body: string }[] };
  form: { heading: string; sub: string };
  /** Under the results: {built} and {label} from heroStat("built"), {places} from canadian.teamPlaces. */
  company: string;
  /**
   * convertBullet is the line of config/home.ts start.grow.bullets that the
   * "Everything in Convert:" list replaces, so it is left out of "Then Grow
   * adds:". Keep it equal to that bullet.
   */
  includes: { heading: string; convertLead: string; growLead: string; convertBullet: string; price: string };
  /** The homepage FAQ items to show, in this order, then the Grow-only ones. */
  faq: { heading: string; ids: readonly ("ads" | "own" | "live")[]; extra: readonly { q: string; a: string }[] };
  close: { heading: string; cta: string; phoneLead: string };
  footer: { legalLabel: string; privacy: string; terms: string; cookies: string; accountDeletion: string };
} = {
  meta: {
    title: "More qualified leads, every one of them booked",
    // Spec section 5: say plainly, wherever Grow is described, that the client pays the ad spend.
    description:
      "Grow is the full system: website and search work, Google and Meta ads built and run for you, and every lead answered and booked. You pay the ad spend directly to Google and Meta.",
  },
  header: { homeLabel: "Tekmadev home", callShort: "Call" },
  h1: "More qualified leads, every one of them booked.",
  lede: "Grow is our full system. We build your website and the search work, run your Google and Meta ads, write the landing pages, and answer and book every lead. You pay the ad spend directly to Google and Meta.",
  fit: {
    heading: "Who Grow is for",
    // Spec 7, /grow: a business that books jobs, can take on more work and will fund its own ad spend.
    items: [
      "Customers book a job, a visit or a consultation with you.",
      "You have room to take on more work.",
      "You will fund your own ad spend, paid straight to Google and Meta.",
    ],
  },
  steps: {
    heading: "What happens next",
    items: [
      { title: "Tell us about the business", body: "Two questions, then where to reach you. It takes about a minute." },
      {
        title: "See what fits",
        body: "The next page lays out what we would do: Grow, a new website, or something custom.",
      },
      {
        title: "Book a call with the builders",
        body: "{minutes} minutes. We look at what is holding the business back and what we would build. If we are not the right fit, we will say so on the call.",
      },
    ],
  },
  form: {
    heading: "Tell us about the business",
    sub: "Two questions and where to reach you. Then you can book your call.",
  },
  company: "{built} {label}, from {places}.",
  includes: {
    heading: "What Grow includes",
    convertLead: "Everything in Convert:",
    growLead: "Then Grow adds:",
    convertBullet: "Everything in Convert",
    // Spec section 5: a smaller budget buys a smaller scope; Grow outcomes are never offered for less.
    price: "Grow is priced on a call. A smaller budget buys a smaller scope, and we tell you on the call which one fits.",
  },
  faq: {
    heading: "Straight answers.",
    ids: ["ads", "own", "live"],
    extra: [
      {
        q: "How much does Grow cost?",
        a: "Grow is priced on a call, because the scope depends on your market and your goals. The ad spend is separate: it is yours and goes straight to Google and Meta. Our fee covers building and running the system.",
      },
    ],
  },
  close: {
    heading: "Find out what Grow would look like for your business.",
    cta: "Tell us about the business",
    phoneLead: "or call",
  },
  footer: {
    legalLabel: "Legal",
    privacy: "Privacy",
    terms: "Terms",
    cookies: "Cookies",
    accountDeletion: "Account deletion",
  },
};

export type GrowOffer = {
  /** A mono label; the Grow card's is gold-deep (PHASE3_DESIGN.md 1.3, job 4). */
  label: string;
  title: string;
  lead: string;
  points: readonly string[];
  /** Fine print after the points. */
  note?: string;
  /** A section 6 result, with the words that must appear with it. */
  proof?: string;
  /** Webline only, and only with a printed price: {price}, {monthly}, {days}. */
  priceLine?: string;
  /** Webline only, when the care price is missing: {price}. */
  priceLineNoCare?: string;
  cta: { label: string; href: string };
  secondary?: { label: string; href: string };
};

export const growWelcome: {
  meta: { title: string };
  /** named holds {first}. */
  greeting: { named: string; plain: string };
  h1: string;
  lede: string;
  /** call holds {phone}. */
  actions: { book: string; call: string };
  offersHeading: string;
  bestFit: string;
  offers: Record<GrowPath, GrowOffer>;
  /** body holds {minutes}, phone holds {phone}. */
  book: { heading: string; body: string; points: readonly string[]; phone: string };
} = {
  meta: { title: "Here is how we would grow it" },
  greeting: { named: "You're in, {first}.", plain: "You're in." },
  h1: "Here is how we would bring you customers who are ready to book.",
  lede: "Below is what fits your answers, and the one step that matters now: pick a time for your call.",
  actions: { book: "Book a call", call: "Call {phone}" },
  offersHeading: "One team builds it, runs it and answers for the result.",
  bestFit: "Best fit for you",
  offers: {
    growth: {
      label: "Grow · the full system",
      title: "More qualified leads, every one of them booked.",
      lead: "For established businesses that book jobs, visits or consultations and can take on more work.",
      // Spec 5: Grow is Convert plus monthly search work, ads built and run, and landing pages.
      // Five points, as the Webline card has, so the cards stay level.
      points: [
        "Google and AI search work every month",
        "Google and Meta ads built and run for you",
        "Landing pages for each offer",
        "An AI receptionist answers every call, around the clock",
        "Follow-up until the lead books or says no",
      ],
      note: "The ad spend is yours and goes straight to Google and Meta. Month to month, with 30 days' written notice.",
      // KeyFoby's numbers always carry what we built and what he did (owner decisions of
      // 2026-11-29, which override spec section 6: a client, and we helped build his ads while he ran them).
      proof:
        "KeyFoby, a mobile car locksmith in Hamilton, went from 2 or 3 leads a week, from Facebook Marketplace, to more than 50 a week. We built the website and its search rankings, and helped build his ads. He ran the ads himself. KeyFoby is a client.",
      cta: { label: "Book a call", href: "#book" },
      secondary: { label: "See how the system works", href: "/#loop" },
    },
    webline: {
      label: "Webline",
      title: "A website that gets you found.",
      lead: "New business, or a website that is not bringing in work? A custom site built to be found on Google and in AI search.",
      points: [
        "Designed and written for your business from scratch",
        "Set up for Google and AI search",
        "Contact form, click-to-call and booking, so visits turn into conversations",
        "Launched on your domain and looked after once it is live",
        // Must equal includedReviewMagnets on webline in config/products.ts.
        "1 Review Magnet included",
      ],
      // Spec section 6: Fixible always carries "our own repair shop".
      proof:
        "Fixible is our own repair shop in Hamilton. We built its website, and it gets calls every day with $0 in ads, through Google and AI search.",
      // PLAN 3.6. One payment, in full: no payment plan is named or hinted at.
      priceLine: "{price}, one payment. Then {monthly} a month for hosting and care, starting {days} days after you buy.",
      priceLineNoCare: "{price}, one payment.",
      cta: { label: "See Webline", href: "/webline" },
      secondary: { label: "Or talk it through on a call", href: "#book" },
    },
    custom: {
      label: "Custom work",
      title: "Something else in mind? We build it.",
      lead: "If it helps the business make money, we can probably build it. The call is where we scope it.",
      points: [
        "AI tools, agents and automations",
        "Apps and custom software",
        "Content and motion graphics videos",
        "Strategy and consulting, if you just want to think it through",
      ],
      cta: { label: "Tell us on the call", href: "#book" },
    },
  },
  book: {
    heading: "Pick a time for your call.",
    body: "{minutes} minutes with the people who would build it. We look at what is holding the business back and show you what we would do about it.",
    points: ["We look at your business before the call", "You leave with a plan either way", "A Canadian team, real people"],
    phone: "Rather call? {phone}",
  },
};

/**
 * The /grow form's words, unchanged from the form as it shipped (only moved
 * here). The need and revenue labels the CRM matches are growNeeds and
 * revenueBands above, not these.
 */
export const growForm: {
  needLegend: string;
  bandLegend: string;
  labels: { name: string; business: string; email: string; phone: string; site: string; message: string };
  hints: { business: string; site: string; message: string };
  sitePlaceholder: string;
  honeypot: string;
  messages: Record<"need" | "revenue_band" | "name" | "email" | "phone", string>;
  /** tooMany and generic hold {phone}. */
  errors: { tooMany: string; generic: string; network: string };
  consent: string;
  submit: string;
  sending: string;
  /** Names Meta as a disclosure (the privacy policy's wording), not as a vendor behind the service. */
  privacy: string;
  privacyLink: string;
} = {
  needLegend: "What do you need most right now?",
  bandLegend: "Roughly what does the business bring in?",
  labels: {
    name: "Your name",
    business: "Business name",
    email: "Email",
    phone: "Phone",
    site: "Your website",
    message: "Anything we should know?",
  },
  hints: {
    business: "Optional. A working name is fine.",
    site: "Optional. If you have one, we will look at it before the call.",
    message: "Optional.",
  },
  sitePlaceholder: "yourbusiness.com",
  honeypot: "Leave this empty",
  messages: {
    need: "Pick the one that fits best.",
    revenue_band: "Pick a rough range. It only helps us prepare.",
    name: "Tell us your name.",
    email: "Check your email address.",
    phone: "Enter a phone number with the area code.",
  },
  errors: {
    tooMany: "Too many tries from this connection. Give it a few minutes, or call us on {phone}.",
    generic: "Something went wrong on our side. Try again, or call us on {phone}.",
    network: "Network hiccup. Check your connection and try again.",
  },
  consent:
    "Send me the Growth Memo as well: one or two emails a month on the plays that fill calendars. Unsubscribe in one click.",
  submit: "Show me how you would grow it",
  sending: "Sending",
  privacy:
    "We use this to prepare for your call and contact you about it. No marketing emails unless you tick the box, and we never sell your details. If you accepted advertising cookies, we let Meta know a form was sent, as our privacy policy explains.",
  privacyLink: "Privacy policy",
};
