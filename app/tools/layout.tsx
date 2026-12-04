import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

/**
 * /tools and the calculator (Tekmadev 3.5, Phase 4): the site header, one
 * <main id="main"> between the header and the footer, and the footer with the
 * newsletter on top. Neither page ends in a dark band (the last section of
 * each carries its own "Book a call"), so the footer keeps its default
 * (docs/3.5/PHASE4_PLAN.md 2.2, A1).
 *
 * <main> is not focusable at rest, so a click on plain text never moves the
 * Tab start point; the skip link (in Nav) focuses it for its one jump.
 */
export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main id="main" className="relative bg-bg text-ink outline-none">
        {children}
      </main>
      <Footer />
    </>
  );
}
