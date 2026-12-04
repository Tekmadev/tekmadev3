import { aliasesFor, anchors, liveTools, tools, toolsIntro } from "@/config/home";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { SectionHead } from "@/components/home/ui/SectionHead";
import { ToolList } from "@/components/home/ui/ToolList";

/**
 * Free tools (PHASE3_DESIGN.md 2.9, 5.5). Only tools whose page is live are
 * listed, and the count in the intro comes from the same list, so the section
 * never names a tool or a number that is not there. No live tool, no section.
 *
 * The rows themselves are the shared ToolList (components/home/ui/ToolList.tsx),
 * which /tools reuses: one live tool is a full-width row, two or three are
 * columns. The homepage keeps its tracking location, "tools".
 */
export function FreeTools(): React.JSX.Element | null {
  const live = liveTools();
  if (live.length === 0) return null;
  return (
    <HomeSection id={anchors.tools} labelledBy="tools-title" tone="bone" size="M" aliasIds={aliasesFor(anchors.tools)}>
      <SectionHead id="tools-title" title={tools.heading} intro={toolsIntro(live.length)} />
      <ToolList tools={live} location="tools" />
    </HomeSection>
  );
}
