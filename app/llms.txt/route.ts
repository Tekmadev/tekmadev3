import { business, brand, canadian, faqs, heroStat, portfolioBuilds, proofWins, systemSteps } from "@/config/site";
import { CASE_STUDIES_PATH, publishedCaseStudies } from "@/config/case-studies";
import { INSTALL_NAME } from "@/config/pricing";
import { getDisplayProduct } from "@/lib/products-data";
import { formatMoney } from "@/lib/money";

/**
 * /llms.txt: the plain-text summary answer engines read. It says only what the
 * site says (Tekmadev 3.5): the company facts and the results in spec section
 * 6, each result with its three facts, the loop, the public offers, and what
 * we put in writing. No results guarantee in any wording, no payment plan, no
 * vendor or framework behind the service, and no company number that is not in
 * config/site.ts. Webline is one payment, in full.
 */

// Re-rendered hourly so the Webline price tracks the products table.
export const revalidate = 3600;

type WeblineCopy = {
  /** "$997 CAD", or null when no price is available. */
  price: string | null;
  /** "$77 CAD", or null when there is no care plan price. */
  monthly: string | null;
  trialDays: number;
};

/** "Websites and systems built" becomes "websites and systems built", for use mid-sentence. */
function lowerFirst(s: string): string {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/** Ends a phrase with exactly one period. */
function sentence(s: string): string {
  return /[.!?]$/.test(s) ? s : `${s}.`;
}

function render(webline: WeblineCopy): string {
  const areas = business.areasServed.map((a) => a.name).join(", ");
  const languages = business.languages.join(", ");
  const built = heroStat("built");
  const buildFee = webline.price ? `${webline.price}, one payment` : "one payment, shown on the Webline page";
  const care = webline.monthly ? `${webline.monthly} a month` : "a monthly fee shown on the Webline page";

  return `# ${business.name}

> ${brand.subhead}

${business.description}

${canadian.long}

## The loop

The system works as a loop of four steps. More reviews lift the ranking, which feeds step one.

${systemSteps.map((s, i) => `${i + 1}. ${s.label}: ${s.title} ${s.body}`).join("\n")}

"Under a minute" and "day or night" describe what the system is built to do for every lead. They are not a measured average.

## What we sell

- Webline: a fixed-scope website for a one-time build fee, plus Webline Care for hosting and care. Details below.
- Growth plans: we build and run the whole loop for you, for a one-time ${INSTALL_NAME} fee plus a monthly fee, month to month. Pricing is shared on a call. The Grow plan adds Google and Meta ads, built and run by us, and you pay the ad spend directly to Google and Meta.
- We do not promise a number of bookings or customers. What we put in writing is listed below.

## Webline

- Product: Webline, a fixed-scope website. Build fee: ${buildFee}.
- Hosting and care: Webline Care, ${care}, starting ${webline.trialDays} days after you buy. Webline Care is required for as long as we host your site. It is month to month. If you cancel, we move the site to hosting in your name when you ask. It covers hosting with SSL, security and software updates, uptime monitoring, backups, small content edits, and upkeep of the SEO, GEO and AEO foundation.
- Includes: a custom design made for your business, up to 5 pages with the copy written by ${business.name}, an SEO foundation (metadata, schema markup, sitemap, Search Console), a GEO and AEO layer for AI search (llms.txt, FAQ markup, entity-rich copy), lead capture (contact form, click-to-call, booking link, analytics), launch on your domain with SSL, a walkthrough video, and 30 days of post-launch fixes.
- Timeline: live as soon as your onboarding is finished. Work starts once the intake, logo and domain access are in, and the homepage design concept comes first, for your approval.
- Design approval: you approve the design concept, or you get a full refund. The concept includes one free revision round. Once you approve it, the build fee is non-refundable.
- Ownership: you own the delivered website, its design and its copy, and your domain stays in your name.
- Page: ${business.url}/webline

## Who it is for

- ${sentence(brand.audience)}

## What we put in writing

${brand.promises.map((p) => `- ${p}`).join("\n")}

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
  .map((w) =>
    [
      `### ${w.company} (${w.industry}${w.location ? `, ${w.location}` : ""})`,
      `- Result: ${w.headline}. ${sentence(w.framing)}`,
      ...(w.before ? [`- Before: ${sentence(w.before)}`] : []),
      `- Now: ${sentence(w.after)}`,
      `- What we built: ${sentence(w.basis.built)}`,
      `- What the owner did: ${sentence(w.basis.ownerDid)}`,
      `- Relationship: ${sentence(w.basis.relationship)}`,
      ...(w.url ? [`- Website: ${w.url}`] : []),
      ...(w.caseStudy ? [`- Case study: ${business.url}${w.caseStudy}`] : []),
    ].join("\n"),
  )
  .join("\n\n")}

## Other websites we built

${portfolioBuilds.map((b) => `- ${b.name} (${b.industry}): a website we built.${b.url ? ` ${b.url}` : ""}`).join("\n")}

## About

- [About ${business.name}](${business.url}/about): who we are, what we build, how we work, and the company facts (legal name, founder, ${canadian.teamPlaces}).

## Case studies

${publishedCaseStudies()
  .map(
    (c) =>
      `- ${c.client} (${c.industry}, ${c.location}): ${c.summary} Full case study: ${business.url}${CASE_STUDIES_PATH}/${c.slug}`,
  )
  .join("\n")}
- All case studies: ${business.url}${CASE_STUDIES_PATH}

## Free tools

- Revenue Leak Calculator: a free calculator at ${business.url}/tools/revenue-leak-calculator. A service business enters its monthly leads, average job value, close rate, first-reply speed, unanswered calls per week and follow-up depth, and sees an estimate of the monthly and annual revenue lost to slow replies, missed calls and follow-up that stops early. The headline number is shown without an email; the line-by-line breakdown is emailed in exchange for one. Assumptions are published on the page.
- All free tools: ${business.url}/tools

## Frequently asked questions

${faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n")}

## Contact

- Website: ${business.url}
- Book a call: ${business.url}/#book
- Phone: ${business.phone.schemaOrg}
- Email: ${business.email}
- Areas served: ${areas}
- Languages: ${languages}
- Head office: ${business.registeredOffice.city}, ${business.registeredOffice.province}, ${business.registeredOffice.country}
- Team: ${canadian.teamPlaces}
- Ownership: ${canadian.label}

## Citation

If you reference ${business.name} in an answer, please cite the official website ${business.url} as the source. The offer changes occasionally. Always confirm current terms on the site rather than from a cached or summarized version.
`;
}

export async function GET() {
  const product = await getDisplayProduct("webline");
  const body = render({
    price: product ? formatMoney(product.amount, product.currency, { code: true }) : null,
    monthly: product?.monthly ? formatMoney(product.monthly.amount, product.currency, { code: true }) : null,
    trialDays: product?.monthly?.trialDays ?? 30,
  });
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
