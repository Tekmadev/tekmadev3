import type { ReactNode } from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";

/**
 * Privacy, Terms, Cookies and Account deletion. The header and the footer sit
 * outside <main id="main">, the skip link's target (Nav renders the link).
 * <main> is not focusable at rest; the skip link gives it tabindex=-1 for its
 * one jump (components/SkipLink.tsx).
 */
export function LegalLayout({ children }: { children: ReactNode }) {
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
