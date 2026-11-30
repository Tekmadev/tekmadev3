import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

/**
 * The index and every study share the site chrome: the header (with the skip
 * link), one <main id="main"> for the page and the footer. Every page here
 * ends in its dark band, so the newsletter sits under the footer links and the
 * band stays the last call to action (PHASE4_PLAN.md A1).
 */
export default function CaseStudiesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Nav />
      <main id="main" className="relative bg-bg text-ink outline-none">
        {children}
      </main>
      <Footer newsletter="after" />
    </>
  );
}
