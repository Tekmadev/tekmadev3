import type { Metadata } from "next";
import { business } from "@/config/site";
import { toolsDemo } from "@/config/home";
import { liveTools, toolsPage } from "@/config/tools";
import { TOOLS_PATH } from "@/config/lead-magnets";
import { crumbsJsonLd, itemListJsonLd, socialMeta } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/home/ui/PageHeader";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { ToolList } from "@/components/home/ui/ToolList";
import { ToolsDemo } from "@/components/tools/ToolsDemo";

const URL = `${business.url}${TOOLS_PATH}`;
const DEMO_TITLE = `${toolsDemo.id}-title`;

export const metadata: Metadata = {
  title: toolsPage.meta.title,
  description: toolsPage.meta.description,
  alternates: { canonical: URL },
  ...socialMeta({ title: toolsPage.meta.title, description: toolsPage.meta.description, url: URL }),
};

/**
 * /tools (docs/3.5/PHASE4_PLAN.md 3.6.1): the live tools only (config/tools.ts
 * `live`, so nothing names or links to a tool whose page has not shipped),
 * then the missed-call demo, the homepage's phone demo as a section of its
 * own. Static: nothing here waits on the server.
 *
 * The page ends in the paper demo band right above the footer, whose own top
 * rule closes it, so the band drops its bottom rule (two rules would double).
 */
export default function ToolsPage() {
  const tools = liveTools();
  return (
    <>
      <JsonLd
        data={crumbsJsonLd([
          { name: "Home", url: business.url },
          { name: "Free tools", url: URL },
        ])}
      />
      <JsonLd
        data={itemListJsonLd(toolsPage.itemListName, [
          ...tools.map((t) => ({ name: t.name, url: `${business.url}${t.href}` })),
          { name: toolsDemo.name, url: `${URL}#${toolsDemo.id}` },
        ])}
      />

      <PageHeader id="free-tools" title={toolsPage.h1} lede={toolsPage.lede} />

      {tools.length > 0 ? (
        <HomeSection id="tools" labelledBy="tools-title" tone="bone" size="M" className="pt-0 md:pt-0 lg:pt-0">
          <h2 id="tools-title" className="sr-only">
            {toolsPage.listHeading}
          </h2>
          <ToolList tools={tools} location="tools_page" />
        </HomeSection>
      ) : null}

      <HomeSection id={toolsDemo.id} labelledBy={DEMO_TITLE} tone="paper" size="L" className="border-b-0!">
        <ToolsDemo titleId={DEMO_TITLE} />
      </HomeSection>
    </>
  );
}
