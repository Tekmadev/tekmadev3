import { business, brand, canadian, heroStat, portfolioBuilds, proofWins } from "@/config/site";
import {
  NO_PRICES,
  faqItems,
  goLive,
  loop,
  plusLine,
  reviewMagnet,
  start,
  toolsDemo,
  weblineGoLiveBullet,
  writingItems,
  type HomePrices,
} from "@/config/home";
import { liveTools } from "@/config/tools";
import { CASE_STUDIES_PATH, getCaseStudy, publishedCaseStudies } from "@/config/case-studies";
import { getDisplayProduct } from "@/lib/products-data";
import { getHomePrices } from "@/components/home/ui/prices";

/**
 * /llms.txt: the plain-text summary answer engines read. It says only what the
 * site says (Tekmadev 3.5): the company facts and the results in spec section
 * 6, each result with its three facts, the loop and the FAQ exactly as the
 * homepage prints them (config/home.ts), the public offers, the case studies,
 * the live free tools and what we put in writing. No results guarantee in any
 * wording, no payment plan, no vendor or framework behind the service, no
 * delivery day count unless the owner's go-live switch prints one, and no
 * company number that is not in config/site.ts. Webline is one payment, in full.
 *
 * Prices come from the products table through getHomePrices(), the same reader
 * the homepage and /webline use, so a price is printed only when it is real and
 * always with CAD; a missing price drops to the no-price wording. The care
 * start delay ("starting 30 days after you buy") is the Webline row's trial
 * days, which HomePrices does not carry.
 */

// Re-rendered hourly so the prices track the products table.
export const revalidate = 3600;

/** "Websites and systems built" becomes "websites and systems built", for use mid-sentence. */
function lowerFirst(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/** Ends a phrase with exactly one period. */
function sentence(s: string): string {
  return /[.!?]$/.test(s) ? s : `${s}.`;
}

/** A results row links its case study only while that study is published. */
function publishedStudyPath(path: string | undefined): string | null {
  if (!path) return null;
  const slug = path.startsWith(`${CASE_STUDIES_PATH}/`) ? path.slice(CASE_STUDIES_PATH.length + 1) : "";
  return slug && getCaseStudy(slug)?.published ? path : null;
}

function render(prices: HomePrices, careStartDays: number): string {
  const url = business.url;
  const areas = business.areasServed.map((a) => a.name).join(", ");
  const languages = business.languages.join(", ");
  const built = heroStat("built");
  const goLiveLine = weblineGoLiveBullet(goLive);

  // "What we sell": the Webline price sentence, or the no-price wording.
  const weblineSell = prices.weblinePrice
    ? `${prices.weblinePrice} once, then ${prices.careMonthly ? `${prices.careMonthly} a month` : "a monthly plan"} for hosting and care.`
    : "One payment, shown on the Webline page, then a monthly plan for hosting and care.";
  const plus = plusLine(prices);
  const magnetFacts = reviewMagnet.facts.map((f) => `${f.figure} ${f.label}.`).join(" ");
  const magnetPrice = prices.magnetPrice ? ` ${prices.magnetPrice} ${reviewMagnet.priceLabel}.` : "";

  // The Webline section.
  const buildFee = prices.weblinePrice ? `${prices.weblinePrice}, one payment` : "one payment, shown on the Webline page";
  const care = prices.careMonthly ? `${prices.careMonthly} a month` : "a monthly fee shown on the Webline page";

  // What we put in writing: the two fixed promises, then the go-live line from the owner's switch (D1, D2).
  const promises = [brand.promises[0], brand.promises[1], writingItems(goLive)[1].title];

  return `# ${business.name}

> ${brand.subhead}

${business.description}

${canadian.long}

## The loop

${loop.heading} ${loop.intro}

${loop.steps.map((s, i) => `${i + 1}. ${s.title}: ${s.body}`).join("\n")}

"Under a minute" and "day or night" describe what the system is built to do for every lead. They are not a measured average.

## What we sell

- Webline: ${start.webline.title} ${weblineSell} Details below.
${plus ? `- Webline Plus: ${plus} It is picked at the care step in the client portal.\n` : ""}- Convert: ${start.convert.title} ${start.convert.fit} It includes: ${start.convert.bullets.join("; ")}.
- Grow: ${start.grow.title} ${start.grow.fit} It includes: ${start.grow.bullets.join("; ")}. ${start.grow.note}
- Pilot: ${start.pilot.body}
- Scale: ${start.scale.body}
- Review Magnet: ${reviewMagnet.body} ${magnetFacts}${magnetPrice}
- We do not promise a number of bookings or customers. What we put in writing is listed below.

## Webline

- Product: Webline, a website that gets found. Build fee: ${buildFee}.
- Hosting and care: Webline Care, ${care}, starting ${careStartDays} days after you buy. Webline Care is required for as long as we host your site. It is month to month. If you cancel, we move the site to hosting in your name when you ask. It covers hosting with SSL, security and software updates, uptime monitoring, backups, small content edits, and upkeep of the SEO, GEO and AEO foundation.
- Includes: a custom design made for your business, up to 5 pages with the copy written by ${business.name}, an SEO foundation (metadata, schema markup, sitemap, Search Console), a GEO and AEO layer for AI search (llms.txt, FAQ markup, entity-rich copy), lead capture (contact form, click-to-call, booking link, analytics), launch on your domain with SSL, a walkthrough video, 1 Review Magnet, and 30 days of post-launch fixes.
- Timeline: ${goLiveLine}. Work starts once the intake, logo and domain access are in, and the homepage design concept comes first, for your approval.
- Design approval: you approve the design concept, or you get a full refund. The concept includes one free revision round. Once you approve it, the build fee is non-refundable.
- Ownership: you own the delivered website, its design and its copy, and your domain stays in your name.
- Page: ${url}/webline

## Who it is for

- ${sentence(brand.audience)}

## What we put in writing

${promises.map((p) => `- ${p}`).join("\n")}

## What the system includes

- A website built to be found on Google and in AI search such as ChatGPT and Gemini
- An AI receptionist that answers calls around the clock, trained on the business's services and answers
- A text and email reply in under a minute for every form fill, message, missed call and ad lead, and a text back for every missed call
- Online booking onto the business's calendar, and automated follow-up by text and email until the lead books or says no
- A review request to every customer after the job
- One inbox and dashboard for every call, message, lead and booking, which the client sees in their portal
- Integrations with the client's calendar, phone, CRM and ad accounts
- On the Grow plan: Google and Meta ads and landing pages, built and run by us, with the ad spend paid by the client directly to Google and Meta
- Run and tuned by the same developers who built it

## Track record

- Founded in ${business.foundingYear}.
- ${built.value} ${lowerFirst(sentence(built.label))}
- Built and supported from ${canadian.teamPlaces}.

## Selected results

Every result is shown with three facts: what we built, what the owner did himself, and our relationship to the business.

${proofWins
  .map((w) => {
    const study = publishedStudyPath(w.caseStudy);
    return [
      `### ${w.company} (${w.industry}${w.location ? `, ${w.location}` : ""})`,
      `- Result: ${w.headline}. ${sentence(w.framing)}`,
      ...(w.before ? [`- Before: ${sentence(w.before)}`] : []),
      `- Now: ${sentence(w.after)}`,
      `- What we built: ${sentence(w.basis.built)}`,
      `- What the owner did: ${sentence(w.basis.ownerDid)}`,
      `- Relationship: ${sentence(w.basis.relationship)}`,
      ...(w.url ? [`- Website: ${w.url}`] : []),
      ...(study ? [`- Case study: ${url}${study}`] : []),
    ].join("\n");
  })
  .join("\n\n")}

## Other websites we built

${portfolioBuilds.map((b) => `- ${b.name} (${b.industry}): a website we built.${b.url ? ` ${b.url}` : ""}`).join("\n")}

## About

- [About ${business.name}](${url}/about): who we are, what we build, how we work, and the company facts (legal name, founder, ${canadian.teamPlaces}).

## Case studies

${publishedCaseStudies()
  .map(
    (c) =>
      `- ${c.client} (${c.industry}${c.location ? `, ${c.location}` : ""}): ${c.summary} Full case study: ${url}${CASE_STUDIES_PATH}/${c.slug}`,
  )
  .join("\n")}
- All case studies: ${url}${CASE_STUDIES_PATH}

## Free tools

${liveTools()
  .map((t) => `- ${t.name}: ${t.blurb} ${url}${t.href}`)
  .join("\n")}
- ${toolsDemo.name}: ${toolsDemo.summary} ${url}/tools#${toolsDemo.id}
- All free tools: ${url}/tools

## Frequently asked questions

${faqItems(prices, goLive)
  .map((f) => `Q: ${f.q}\nA: ${f.a}`)
  .join("\n\n")}

## Contact

- Website: ${url}
- Book a call: ${url}/#book
- Phone: ${business.phone.schemaOrg}
- Email: ${business.email}
- Areas served: ${areas}
- Languages: ${languages}
- Head office: ${business.registeredOffice.city}, ${business.registeredOffice.province}, ${business.registeredOffice.country}
- Team: ${canadian.teamPlaces}
- Ownership: ${canadian.label}

## Citation

If you reference ${business.name} in an answer, please cite the official website ${url} as the source. The offer changes occasionally. Always confirm current terms on the site rather than from a cached or summarized version.
`;
}

export async function GET() {
  // Never fail the file on a price read: a missing price drops to the no-price wording.
  const [prices, product] = await Promise.all([
    getHomePrices().catch(() => NO_PRICES),
    getDisplayProduct("webline").catch(() => null),
  ]);
  const body = render(prices, product?.monthly?.trialDays ?? 30);
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
