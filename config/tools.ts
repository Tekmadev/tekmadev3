/**
 * The free tools as the homepage and the nav list them (Tekmadev 3.5, Phase 3).
 * A small module of its own: the nav only needs to know whether any tool is
 * live, and importing it from config/home.ts would put the whole homepage copy
 * in the bundle every page loads. config/home.ts re-exports everything here.
 *
 * Only live tools are shown, linked or counted ("One free tool" today). A tool
 * whose page has not shipped stays `live: false`, so nothing ever links to a
 * page that does not exist.
 */
import { REVENUE_LEAK_SLUG, TOOLS_PATH, getLeadMagnet } from "@/config/lead-magnets";

export type ToolId = "revenue-leak" | "review-link" | "ai-search";

export type HomeTool = {
  id: ToolId;
  label: string;
  /** "60 seconds" muted, "New" gold-deep. */
  labelTone: "muted" | "gold";
  name: string;
  blurb: string;
  href: string;
  /** false keeps the tool off the page, the nav and every link until its page ships. */
  live: boolean;
};

/**
 * revenue-leak is live while its lead magnet is published. review-link and
 * ai-search stay live: false until their pages ship (Phase 5); flip the flag in
 * the same commit that adds the page.
 */
export const tools: { heading: string; introTail: string; items: readonly HomeTool[] } = {
  heading: "Check your own numbers first.",
  introTail: "No email needed to see the answer.",
  items: [
    {
      id: "revenue-leak",
      label: "60 seconds",
      labelTone: "muted",
      name: "Revenue leak calculator",
      blurb: "Six questions, and you see what slow replies and missed calls cost you each month.",
      href: `${TOOLS_PATH}/${REVENUE_LEAK_SLUG}`,
      live: getLeadMagnet(REVENUE_LEAK_SLUG)?.published === true,
    },
    {
      id: "review-link",
      label: "New",
      labelTone: "gold",
      name: "Review link and QR generator",
      blurb: "Find your business, get the direct link to your Google review page and a QR code to print.",
      href: `${TOOLS_PATH}/review-link-generator`,
      live: false,
    },
    {
      id: "ai-search",
      label: "New",
      labelTone: "gold",
      name: "AI search and schema checker",
      blurb: "Paste your website and see whether Google and AI assistants can read who you are, where you work and what you do.",
      href: `${TOOLS_PATH}/ai-search-checker`,
      live: false,
    },
  ],
};

export function liveTools(): HomeTool[] {
  return tools.items.filter((t) => t.live);
}

export function toolById(id: ToolId): HomeTool | undefined {
  return tools.items.find((t) => t.id === id);
}

/**
 * The free tools page, /tools (Tekmadev 3.5, Phase 4): the live tools from
 * `items`, then the missed-call demo as a section of its own. The demo's copy
 * is `toolsDemo` in config/home.ts (llms.txt reads it too), and the demo is
 * never an entry in `items`: that list also feeds the homepage's Free tools
 * section, whose own hero is the demo.
 */
export const toolsPage: {
  meta: { title: string; description: string };
  h1: string;
  lede: string;
  /** The visually hidden h2 over the tool rows. */
  listHeading: string;
  /** The ItemList JSON-LD's name. */
  itemListName: string;
} = {
  meta: {
    title: "Free tools: see what missed calls and slow replies cost you",
    description:
      "Work out what slow replies and missed calls cost you each month, and watch a missed call get answered and booked. Free, with no email needed to see the answer.",
  },
  h1: "Free tools that show you the answer first.",
  lede: "Use one, see what it says, and decide for yourself whether a call is worth it. No email is needed to see the answer.",
  listHeading: "Tools",
  itemListName: "Free tools from Tekmadev",
};

const COUNT_WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];

/** "One free tool. No email needed to see the answer." Words for 1 to 9, digits after. "" for none (the section is hidden then). */
export function toolsIntro(count: number): string {
  if (count < 1) return "";
  const n = count < COUNT_WORDS.length ? COUNT_WORDS[count] : String(count);
  return `${n} free ${count === 1 ? "tool" : "tools"}. ${tools.introTail}`;
}
