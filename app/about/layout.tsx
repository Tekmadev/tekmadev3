import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

/**
 * The About page's chrome (PHASE4_PLAN.md, the /about page and 4.1). The
 * header and the footer sit outside <main>, which carries the skip link's
 * target id. <main> is not focusable at rest: the skip link (rendered by Nav)
 * gives it tabindex=-1 for its one jump. The page ends in its dark band, so
 * the newsletter sits under the footer links and the band stays the last call
 * to action (A1).
 */
export default function AboutLayout({ children }: { children: React.ReactNode }) {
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
