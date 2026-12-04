import type { Metadata } from "next";
import Link from "next/link";
import { business } from "@/config/site";
import { ABOUT_PATH, about } from "@/config/about";
import { ledgerItems } from "@/config/home";
import { toolById } from "@/config/tools";
import { aboutPageJsonLd, crumbsJsonLd, faqPageJsonLd, socialMeta } from "@/lib/seo";
import { cn } from "@/lib/cn";
import { JsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/home/ui/PageHeader";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { SectionHead } from "@/components/home/ui/SectionHead";
import { ButtonLink } from "@/components/home/ui/ButtonLink";
import { Ledger, ledgerSectionClass } from "@/components/home/ui/Ledger";
import { FaqDisclosure } from "@/components/home/ui/FaqDisclosure";
import { CallBand } from "@/components/home/ui/CallBand";
import { homeType } from "@/components/home/ui/type";
import { FoundersCard } from "@/components/home/b/FoundersCard";
import { keepNumbersWithWords as keep } from "@/components/home/b/typeset";
import { ResultRows } from "@/components/about/ResultRows";
import { FactsTable } from "@/components/about/FactsTable";

const URL = `${business.url}${ABOUT_PATH}`;

export const metadata: Metadata = {
  title: { absolute: about.metaTitle },
  description: about.metaDescription,
  alternates: { canonical: URL },
  ...socialMeta({ title: about.metaTitle, description: about.metaDescription, url: URL }),
};

/** The direct answer under a question-shaped h2, the line AI engines quote: 17px, ink, 600. */
const ANSWER = "max-w-[60ch] text-[17px] font-semibold leading-[1.5] tracking-[-0.005em] text-ink text-pretty";
/** A row or group title: 17px, ink, 600. */
const ROW_TITLE = "text-[17px] font-semibold leading-[1.35] tracking-[-0.005em] text-ink text-balance";
/** An inline link inside running text: gold-deep by day, gold at night, 1px underline (globals.css sets the offset). */
const INLINE_LINK =
  "font-medium text-gold-deep underline decoration-current/40 transition-colors duration-150 hover:text-ink hover:decoration-current dark:text-gold dark:hover:text-ink";

/** Keeps the founder's public name ("Shajeed I.") on one line. Spacing only, the words are unchanged. */
function keepName(text: string): string {
  const name = business.privacyOfficer.name;
  return text.split(name).join(name.replace(/ /g, "\u00a0"));
}

/**
 * /about (PHASE4_PLAN.md, the /about page): developers first, since 2019,
 * Hamilton and Ottawa. The only page that frames Tekmadev as an engineering
 * team building marketing technology. Every string comes from config/about.ts,
 * the shared facts from config/site.ts and config/home.ts.
 *
 * Bone and paper alternate from the bone header down to the closing band, so
 * no two paper bands ever touch. The FAQ renders exactly the strings the
 * FAQPage JSON-LD is built from; everywhere else `keep` holds a number on the
 * line of the word after it ("6 pm", "2 or 3"), spacing only, never words.
 */
export default function AboutPage() {
  const ledger = [about.ledger.founded, ...ledgerItems(about.ledger.fromHome)];
  // The band names the calculator, and links to it, only while its page is live.
  const calculatorLive = toolById("revenue-leak")?.live === true;

  return (
    <>
      <JsonLd
        data={[
          aboutPageJsonLd(ABOUT_PATH, about.metaTitle, about.metaDescription),
          crumbsJsonLd([
            { name: "Home", url: business.url },
            { name: "About", url: URL },
          ]),
          faqPageJsonLd([...about.faq.items]),
        ]}
      />

      <PageHeader id="about" title={about.h1} lede={business.description}>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <ButtonLink
            href="/#book"
            size="lg"
            icon="arrow"
            track={{ event: "book_call_click", location: "about_header" }}
            className="w-full sm:w-auto"
          >
            {about.actions.book}
          </ButtonLink>
          <ButtonLink
            href="/case-studies"
            variant="secondary"
            size="lg"
            track={{ event: "cta_click", location: "about_header" }}
            className="w-full sm:w-auto"
          >
            {about.actions.cases}
          </ButtonLink>
        </div>
      </PageHeader>

      <HomeSection
        id="facts-ledger"
        labelledBy="facts-ledger-title"
        tone="paper"
        size="ledger"
        className={ledgerSectionClass(ledger.length)}
      >
        <h2 id="facts-ledger-title" className="sr-only">
          {about.ledger.srHeading}
        </h2>
        <Ledger items={ledger} />
      </HomeSection>

      <HomeSection id="who" labelledBy="who-title" size="M">
        <div className="grid grid-cols-1 gap-y-10 lg:grid-cols-12 lg:items-start lg:gap-x-6">
          <div className="lg:col-span-6">
            <h2 id="who-title" className={cn(homeType.h2, "text-ink")}>
              {about.who.heading}
            </h2>
            <p className={cn(ANSWER, "mt-6 lg:mt-7")}>{keep(keepName(about.who.answer))}</p>
          </div>
          <div className="lg:col-span-5 lg:col-start-8">
            <FoundersCard profiles />
          </div>
        </div>
      </HomeSection>

      <HomeSection id="why" labelledBy="why-title" tone="paper" size="M">
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
          <div className="lg:col-span-8">
            <SectionHead id="why-title" title={about.why.heading} layout="stack" className="mb-6 lg:mb-7" />
            <p className={ANSWER}>{about.why.answer}</p>
            {about.why.body.map((paragraph) => (
              <p key={paragraph} className={cn(homeType.body, "mt-4 max-w-[65ch]")}>
                {keep(paragraph)}
              </p>
            ))}
          </div>
        </div>
      </HomeSection>

      <HomeSection id="what" labelledBy="what-title" size="L">
        {/* Stacked: a 45-word answer beside a two-line h2 would start above the heading on its last baseline. */}
        <SectionHead id="what-title" title={about.what.heading} intro={about.what.answer} layout="stack" />
        <ul role="list" className="grid grid-cols-1 border-t border-line-strong sm:grid-cols-2 sm:gap-x-6">
          {about.what.groups.map((group) => (
            // An odd last group spans both columns, so the closing rule runs the full width.
            <li key={group.title} className="border-b border-line py-5 sm:py-6 sm:last:odd:col-span-2">
              <h3 className={ROW_TITLE}>{group.title}</h3>
              <p className={cn(homeType.body, "mt-1.5 max-w-[60ch]")}>{group.text}</p>
            </li>
          ))}
        </ul>
      </HomeSection>

      <HomeSection id="different" labelledBy="different-title" tone="paper" size="M">
        <SectionHead id="different-title" title={about.different.heading} intro={about.different.answer} layout="stack" />
        <ul role="list" className="border-t border-line-strong">
          {about.different.points.map((point) => (
            <li key={point.title} className="border-b border-line py-5 sm:py-6 lg:grid lg:grid-cols-12 lg:items-baseline lg:gap-x-6">
              <h3 className={cn(ROW_TITLE, "lg:col-span-4")}>{point.title}</h3>
              <p className={cn(homeType.body, "mt-1.5 max-w-[65ch] lg:col-span-8 lg:col-start-5 lg:mt-0")}>
                {keep(point.text)}
                {point.link ? (
                  <>
                    {" "}
                    <Link href={point.link.href} className={INLINE_LINK}>
                      {point.link.label}
                    </Link>
                  </>
                ) : null}
              </p>
            </li>
          ))}
        </ul>
      </HomeSection>

      <HomeSection id="results" labelledBy="results-title" size="L">
        <SectionHead id="results-title" title={about.results.heading} intro={keep(about.results.answer)} layout="stack" />
        <ResultRows />
        <p className={cn(homeType.fine, "mt-6 max-w-[62ch]")}>{about.results.note}</p>
      </HomeSection>

      <HomeSection id="facts" labelledBy="facts-title" tone="paper" size="M">
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
          <div className="lg:col-span-8">
            <h2 id="facts-title" className={cn(homeType.h2, "text-ink")}>
              {about.factsHeading}
            </h2>
            <FactsTable className="mt-8 lg:mt-12" />
          </div>
        </div>
      </HomeSection>

      <HomeSection id="faq" labelledBy="faq-title" size="M">
        {/* The heading is long for four columns at the h2 size, so from 1024 it takes its own row above the list. */}
        <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-12">
          <h2 id="faq-title" className={cn(homeType.h2, "text-ink lg:col-span-8")}>
            {about.faq.heading}
          </h2>
          <FaqDisclosure items={about.faq.items} className="border-t border-line-strong lg:col-span-8 lg:col-start-5" />
        </div>
      </HomeSection>

      <CallBand
        id="call"
        heading={about.cta.heading}
        body={calculatorLive ? about.cta.body : about.cta.bodyNoTool}
        location="about_call"
        secondary={calculatorLive ? about.cta.secondary : undefined}
      />
    </>
  );
}
