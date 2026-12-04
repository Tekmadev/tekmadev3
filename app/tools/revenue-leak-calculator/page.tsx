import type { Metadata } from "next";
import { business } from "@/config/site";
import { getLeadMagnet, revenueLeakCopy as c, REVENUE_LEAK_SLUG, TOOLS_PATH } from "@/config/lead-magnets";
import { crumbsJsonLd, faqPageJsonLd, socialMeta } from "@/lib/seo";
import { cn } from "@/lib/cn";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/home/ui/PageHeader";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { SectionHead } from "@/components/home/ui/SectionHead";
import { ButtonLink } from "@/components/home/ui/ButtonLink";
import { FaqDisclosure } from "@/components/home/ui/FaqDisclosure";
import { homeType } from "@/components/home/ui/type";
import { RevenueLeakCalculator } from "@/components/tools/RevenueLeakCalculator";

const magnet = getLeadMagnet(REVENUE_LEAK_SLUG)!;
const PATH = `${TOOLS_PATH}/${REVENUE_LEAK_SLUG}`;
const URL = `${business.url}${PATH}`;

export const metadata: Metadata = {
  title: magnet.metaTitle,
  description: magnet.metaDescription,
  alternates: { canonical: URL },
  ...socialMeta({ title: magnet.metaTitle, description: magnet.metaDescription, url: URL }),
};

/** Static: the page is the same for everyone, and every number is computed in the browser. */
export const dynamic = "force-static";

const appJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: magnet.name,
  url: URL,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any",
  description: magnet.metaDescription,
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "CAD" },
  publisher: { "@type": "Organization", name: business.legalName, url: business.url },
};

/**
 * The Revenue Leak Calculator (docs/3.5/PHASE4_PLAN.md 3.6.2): the header,
 * the calculator itself, what we would do about the leak, the assumptions in
 * the open, and the FAQ. Every number is computed in the browser from the
 * maths in lib/revenue-leak.ts; this page only sets the frame.
 *
 * Bone and paper alternate from the header down; the last band (the FAQ,
 * paper) sits on the footer's own top rule, so it drops its bottom rule.
 */
export default function RevenueLeakCalculatorPage() {
  return (
    <>
      <JsonLd
        data={crumbsJsonLd([
          { name: "Home", url: business.url },
          { name: "Free tools", url: `${business.url}${TOOLS_PATH}` },
          { name: magnet.name, url: URL },
        ])}
      />
      <JsonLd data={appJsonLd} />
      <JsonLd data={faqPageJsonLd(c.faqs)} />

      <PageHeader id="calculator-top" title={c.title} lede={c.sub}>
        <p className={homeType.fine}>{c.fine}</p>
      </PageHeader>

      <HomeSection id="calculator" labelledBy="calculator-title" tone="bone" size="L" className="pt-0 md:pt-0 lg:pt-0">
        <h2 id="calculator-title" className="sr-only">
          {magnet.name}
        </h2>
        <RevenueLeakCalculator />
      </HomeSection>

      <HomeSection id="plan" labelledBy="plan-title" tone="paper" size="L">
        <SectionHead id="plan-title" title={c.plan.heading} layout="stack" />
        {/* Each item carries its own rule, so in two columns the rules stop at the gutter like the text. */}
        <ul role="list" className="grid grid-cols-1 md:grid-cols-2 md:gap-x-6">
          {c.plan.steps.map((step) => (
            <li key={step.title} className="border-t border-line-strong py-5">
              <h3 className="text-[17px] font-semibold leading-[1.35] tracking-[-0.01em] text-ink text-balance">
                {step.title}
              </h3>
              <p className={cn(homeType.body, "mt-2 max-w-[60ch]")}>{step.body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-10 lg:mt-12">
          <ButtonLink
            href={c.plan.ctaHref}
            size="lg"
            icon="arrow"
            track={{ event: "book_call_click", location: "calculator_plan" }}
            className="w-full sm:w-auto"
          >
            {c.plan.cta}
          </ButtonLink>
          <p className={cn(homeType.fine, "mt-4 max-w-[34em]")}>{c.plan.ctaNote}</p>
        </div>
      </HomeSection>

      <HomeSection id="assumptions" labelledBy="assumptions-title" tone="bone" size="M">
        <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-6">
          <div className="lg:col-span-5 lg:pr-6">
            <h2 id="assumptions-title" className={cn(homeType.h2, "text-ink")}>
              {c.assumptions.heading}
            </h2>
            <p className={cn(homeType.body, "mt-5 max-w-[34em] lg:mt-6")}>{c.assumptions.body}</p>
          </div>
          <ol role="list" className="border-t border-line-strong lg:col-span-7 lg:col-start-6">
            {c.assumptions.items.map((item, i) => (
              <li key={i} className="flex gap-4 border-b border-line py-5 last:border-b-0">
                <span aria-hidden className="w-7 shrink-0 text-[15px] leading-[1.6] tabular-nums text-ink-3">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {/* 34em keeps the long items near 70 characters a line where the column is wider. */}
                <p className={cn(homeType.body, "max-w-[34em]")}>{item}</p>
              </li>
            ))}
          </ol>
        </div>
      </HomeSection>

      <HomeSection id="faq" labelledBy="faq-title" tone="paper" size="M" className="border-b-0!">
        <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-6">
          <h2 id="faq-title" className={cn(homeType.h2, "text-ink lg:col-span-4")}>
            {c.faqHeading}
          </h2>
          <FaqDisclosure items={c.faqs} className="border-t border-line-strong lg:col-span-8 lg:col-start-5" />
        </div>
      </HomeSection>
    </>
  );
}
