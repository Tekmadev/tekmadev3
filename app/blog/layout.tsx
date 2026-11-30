import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

/**
 * The blog index and every post. The header and the footer sit outside
 * <main id="main">, the skip link's target (Nav renders the link). Blog lives
 * in the footer only (Phase 4), never the top nav.
 */
export default function BlogLayout({ children }: { children: React.ReactNode }) {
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
