import { portfolioBuilds, proofWins, type PortfolioBuild, type ProofWin } from "@/config/site";

/**
 * Businesses we have built for, shown on the client rail under the homepage
 * hero (components/ClientRail.tsx).
 *
 * A name on this rail says we built for them, so list a business only when it
 * is real, we may name it publicly, and its line is one of the facts in spec
 * section 6. A big brand we never had a contract with, or a tool we build on
 * (Firebase, Stripe), never goes here. Fixible is our own repair shop, so the
 * rail is never titled "Our clients".
 *
 * Rule since Tekmadev 3.5: the result lines are written by hand, not derived
 * from numbers. No number appears on the rail except the section 6 facts, and
 * every result line carries what we built, what the owner did and the
 * relationship, written out every time ("Family business.", "Our own repair
 * shop.", "Client."): the rail is titled as builds, not clients, so it implies
 * no relationship by itself. Each fact is its own sentence. A build with no result
 * (Down2Detail) says only that we built it. Name, industry and website come
 * from proofWins and portfolioBuilds by id, and a missing id fails the build.
 *
 * Logo files live in /public/images/trust-logos and must have a transparent
 * background: the rail draws every mark as a one-colour silhouette until it
 * reaches the viewfinder, and a file with a solid background turns into a
 * solid block.
 */

export type ClientMark = {
  src: string;
  /** A version drawn for dark backgrounds, when the brand has one. */
  darkSrc?: string;
  /** Width divided by height of the artwork, so the rail holds the space before the file loads. */
  aspect: number;
  /**
   * "brand": real colours in the viewfinder, a silhouette everywhere else.
   * "ink": a silhouette everywhere, for black-only wordmarks that would vanish on dark.
   */
  tint: "brand" | "ink";
};

export type Client = {
  id: string;
  name: string;
  /** Plain words, the way a customer would say it. */
  industry: string;
  /**
   * One plain line, written by hand. Where there is a result it carries the
   * three facts: what we built, what the owner did, and the relationship.
   */
  result: string;
  /** Their live website, so anyone can check they exist. */
  url?: string;
  /** Our write-up, when there is one. Linked instead of the website. */
  caseStudy?: string;
  mark?: ClientMark;
};

/** The rail stays off the page until it has at least this many businesses to show. */
export const CLIENT_RAIL_MIN = 4;

function win(id: string): ProofWin {
  const found = proofWins.find((w) => w.id === id);
  // Fail the build rather than show a business whose facts went missing.
  if (!found) throw new Error(`config/clients: no proofWins entry with id "${id}"`);
  return found;
}

function build(id: string): PortfolioBuild {
  const found = portfolioBuilds.find((b) => b.id === id);
  if (!found) throw new Error(`config/clients: no portfolioBuilds entry with id "${id}"`);
  return found;
}

const keyfoby = win("keyfoby");
const fixible = win("fixible");
const stoneworks = win("stoneworks");
const down2detail = build("down2detail");

export const clients: Client[] = [
  {
    id: keyfoby.id,
    name: keyfoby.company,
    industry: keyfoby.industry,
    result:
      "2 or 3 leads a week to more than 50. We built the site and its rankings. He ran his own ads. Family business.",
    url: keyfoby.url,
    mark: { src: "/images/trust-logos/keyfoby.svg", aspect: 2916.96 / 2952.49, tint: "brand" },
  },
  {
    id: fixible.id,
    name: fixible.company,
    industry: fixible.industry,
    result: "Our own repair shop. We built the site and its search work. Calls every day with $0 spent on ads.",
    url: fixible.url,
    caseStudy: fixible.caseStudy,
  },
  {
    id: stoneworks.id,
    name: stoneworks.company,
    industry: stoneworks.industry,
    result: "$8K to $31K a month in 5 months. We built the site. The owner ran his own ads. Client.",
    url: stoneworks.url,
  },
  {
    id: down2detail.id,
    name: down2detail.name,
    industry: down2detail.industry,
    result: "A website we built.",
    url: down2detail.url,
    mark: { src: "/images/trust-logos/d2d.png", aspect: 529 / 472, tint: "brand" },
  },
];
