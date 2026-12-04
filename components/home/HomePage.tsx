import { anchors, faqItems, goLive, type VariantId } from "@/config/home";
import { faqPageJsonLd, homeLoopJsonLd, homeServiceJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { VariantProvider } from "@/components/home/VariantContext";
import { StickyBookBar } from "@/components/home/StickyBookBar";
import { getHomePrices } from "@/components/home/ui/prices";
import { Hero } from "@/components/home/Hero";
import { ProofLedger } from "@/components/home/ProofLedger";
import { Loop } from "@/components/home/Loop";
import { Results } from "@/components/home/Results";
import { WhereToStart } from "@/components/home/WhereToStart";
import { ReviewMagnet } from "@/components/home/ReviewMagnet";
import { FreeTools } from "@/components/home/FreeTools";
import { InWriting } from "@/components/home/InWriting";
import { HomeFAQ } from "@/components/home/HomeFAQ";
import { BookingBand } from "@/components/home/BookingBand";

/**
 * The homepage (`/`) and its industry routes (`/for/*`): one page, the
 * variant set on the server. Sections follow the approved reference order.
 *
 * Live prices are read once here and passed down; the FAQ is resolved once
 * and feeds both the visible FAQ and its JSON-LD, so the two never differ.
 * JSON-LD renders only on the canonical `/` (`canonical`), never on `/for/*`,
 * whose canonical points at `/`.
 */
export async function HomePage({ initialVariant, canonical }: { initialVariant: VariantId; canonical: boolean }) {
  const prices = await getHomePrices();
  const faq = faqItems(prices, goLive);
  return (
    <VariantProvider initialVariant={initialVariant} readQuery={canonical}>
      {canonical ? (
        <>
          <JsonLd data={homeServiceJsonLd(prices)} />
          <JsonLd data={faqPageJsonLd(faq)} />
          <JsonLd data={homeLoopJsonLd()} />
        </>
      ) : null}
      <Nav />
      {/* Not focusable on its own: a click on plain text must never move the Tab start
          point back to the top. The skip link focuses it for that one jump (Nav.tsx). */}
      <main id={anchors.main} data-home-page data-variant={initialVariant} className="relative bg-bg text-ink outline-none">
        <Hero />
        <ProofLedger />
        <Loop />
        <Results />
        <WhereToStart prices={prices} />
        <ReviewMagnet prices={prices} />
        <FreeTools />
        <InWriting />
        <HomeFAQ items={faq} />
        <BookingBand />
      </main>
      <Footer newsletter="after" />
      <StickyBookBar />
      {/* Room under the footer for the phone sticky bar, so it never covers the last line. */}
      <div aria-hidden className="h-[calc(72px+env(safe-area-inset-bottom))] lg:hidden" />
    </VariantProvider>
  );
}
