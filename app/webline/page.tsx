import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { JsonLd } from "@/components/JsonLd";
import { WeblineHero } from "@/components/webline/Hero";
import { Care, Faq, Fit, Included, Process, Proof, Writing } from "@/components/webline/Sections";
import { Compare } from "@/components/webline/Compare";
import { GetStarted } from "@/components/webline/GetStarted";
import { StickyBar } from "@/components/webline/StickyBar";
import { getHomePrices } from "@/components/home/ui/prices";
import { webline, weblineFaqItems, WEBLINE_ID, type WeblineMoney } from "@/config/webline";
import { goLive, weblineGoLiveBullet } from "@/config/home";
import { business } from "@/config/site";
import { getDisplayProduct } from "@/lib/products-data";
import { crumbsJsonLd, faqPageJsonLd, productJsonLd } from "@/lib/seo";

/**
 * Public, indexable sales page for Webline (PHASE4_PLAN 3.1): a website for
 * any business that needs to be found. Prices come from the products table
 * through getHomePrices(), the reader the homepage uses: it never prints the
 * config fallback, and while serving it keeps the last good page if the table
 * cannot be read. Cached for 10 minutes; saving a price in the admin
 * revalidates this path.
 */
export const revalidate = 600;

const PATH = "/webline";
const PAGE_URL = `${business.url}${PATH}`;

export const metadata: Metadata = {
  title: webline.meta.title,
  description: webline.meta.description,
  keywords: [...webline.meta.keywords],
  alternates: { canonical: PAGE_URL },
  // The image comes from this route's opengraph-image (and twitter-image).
  openGraph: {
    type: "website",
    url: PAGE_URL,
    title: webline.meta.title,
    description: webline.meta.description,
    siteName: business.name,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: webline.meta.title,
    description: webline.meta.description,
  },
};

export default async function WeblinePage() {
  const [product, prices] = await Promise.all([getDisplayProduct(WEBLINE_ID), getHomePrices()]);
  if (!product) notFound();

  const trialDays = product.monthly?.trialDays ?? 30;
  // Built only under a printed price. Every string already says CAD ("$997 CAD").
  const money: WeblineMoney | null = prices.weblinePrice
    ? {
        price: prices.weblinePrice,
        currency: prices.currency,
        monthly: prices.careMonthly,
        trialDays,
        plusMonthly: prices.plusMonthly,
        plusSetup: prices.plusSetup,
      }
    : null;
  const goLiveSentence = weblineGoLiveBullet(goLive);
  // The visible FAQ and its JSON-LD are the same list, so they never differ.
  const faqs = weblineFaqItems(
    { monthly: prices.careMonthly, trialDays, plusMonthly: prices.plusMonthly, plusSetup: prices.plusSetup },
    goLiveSentence,
  );
  // The phone buy bar needs a price to show and a checkout to start (PHASE4_PLAN A7).
  const stickyMoney = money && product.purchasable ? money : null;

  return (
    <>
      {/* A Product only with a printed price and a working checkout: productJsonLd always says InStock, which is untrue while sales are paused. */}
      {prices.cents.webline !== null && product.purchasable ? (
        <JsonLd
          data={productJsonLd({
            id: product.id,
            name: `${product.name} by ${business.name}`,
            description: webline.meta.description,
            path: PATH,
            priceCents: prices.cents.webline,
            currency: prices.currency,
            image: `${PAGE_URL}/opengraph-image`,
            features: webline.stack.items.map((i) => i.title),
            monthly: prices.cents.care !== null ? { amountCents: prices.cents.care, name: product.care?.name ?? webline.care.label } : null,
          })}
        />
      ) : null}
      <JsonLd data={faqPageJsonLd(faqs)} />
      <JsonLd
        data={crumbsJsonLd([
          { name: "Home", url: business.url },
          { name: product.name, url: PAGE_URL },
        ])}
      />

      <Nav />
      <main id="main" className="relative bg-bg text-ink outline-none">
        <WeblineHero productId={product.id} purchasable={product.purchasable} money={money} goLiveSentence={goLiveSentence} />
        <Proof />
        <Included />
        <Process />
        <Care prices={prices} trialDays={trialDays} />
        <Compare money={money} goLiveSentence={goLiveSentence} />
        <Writing />
        <Fit />
        <Faq items={faqs} />
        <GetStarted productId={product.id} purchasable={product.purchasable} money={money} />
      </main>
      <Footer newsletter="after" />
      {stickyMoney ? (
        <>
          {/* Room for the phone buy bar, so it never covers the footer's last line. */}
          <div aria-hidden className="h-[calc(72px+env(safe-area-inset-bottom))] lg:hidden" />
          <StickyBar productId={product.id} money={stickyMoney} />
        </>
      ) : null}
    </>
  );
}
