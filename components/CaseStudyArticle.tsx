import Image from "next/image";
import Link from "next/link";
import { business } from "@/config/site";
import { fill } from "@/config/home";
import {
  CASE_STUDIES_PATH,
  PROOF_BASIS_FIELDS,
  caseStudiesHub,
  publishedCaseStudies,
  type CaseStudy,
  type CaseStudyFact,
  type CaseStudySection,
} from "@/config/case-studies";
import { cn } from "@/lib/cn";
import { Container } from "@/components/home/ui/Container";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { ExternalLink } from "@/components/home/ui/ExternalLink";
import { CallBand } from "@/components/home/ui/CallBand";
import { FaqDisclosure } from "@/components/home/ui/FaqDisclosure";
import { homeType } from "@/components/home/ui/type";
import { Placeholder } from "@/components/home/Placeholder";
import { keepNumbersWithWords as keep } from "@/components/home/b/typeset";
import { StudyRow } from "@/components/case-studies/StudyRow";

/**
 * One case study (PHASE4_PLAN.md 3.4.1), in the Phase 3 world: bone paper, ink
 * type, ink rules, gold only for links and focus. A server component, because
 * it renders <Placeholder> (bracket text that never reaches production).
 *
 * 1. `study` (bone, top): breadcrumb; the h1 at the section h2 scale (the
 *    sentences are long), the intro and the byline in columns 1 to 8; the
 *    facts in 9 to 12, top-aligned with the h1, the three small facts first
 *    (spec section 6), so they are on the first screen at every width. Then
 *    the owner's words: the quote, its placeholder outside production, the
 *    video. One DOM order (under 1024: text, facts, words); the grid places
 *    them from 1024.
 * 2. `story` (bone, no top padding, it continues the header): one labelled
 *    <section> per part, each with its own h2, then "Sources" when the study
 *    quotes a survey.
 * 3. `faq` (paper), 4. `more` (bone; paper when there is no FAQ, so the tone
 *    still changes after the story), 5. the closing band.
 *
 * Every h2 is set at the h3 size and the band at the section size, so the h1
 * is always the largest heading. `summary` is not printed: the intro says it
 * on the first screen, and llms.txt prints the summary.
 *
 * Measure: the story's text is capped in em, not ch. Geist's "0" is wide
 * (1ch is about 0.66em), so 65ch held 85 to 90 characters a line. Measured
 * on the three studies: 34em holds about 71 a line in the 16px body and about
 * 70 in the 18px answer. `keep` holds a figure on the line of the word after it
 * ("18 months", "2 weeks") in the h1, the intro and each part's heading and
 * answer; spacing only, never words. The FAQ is rendered as it is, because it
 * must equal the FAQPage JSON-LD.
 */

function longDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-CA", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Breadcrumb links: 14px ink-3 type on a 44px target; the padding is cancelled so the text keeps its edge. */
const CRUMB =
  "-mx-1.5 inline-flex min-h-11 items-center rounded-[8px] px-1.5 underline-offset-[3px] transition-colors duration-150 hover:text-ink hover:underline";

function Breadcrumb({ client }: { client: string }) {
  return (
    <nav aria-label={caseStudiesHub.breadcrumbLabel} className="mb-5 lg:mb-6">
      <ol role="list" className="flex flex-wrap items-center gap-x-2 text-[14px] leading-[1.35] text-ink-3">
        <li className="flex items-center gap-x-2">
          <Link href="/" className={CRUMB}>
            {caseStudiesHub.breadcrumbHome}
          </Link>
          <span aria-hidden>/</span>
        </li>
        <li className="flex items-center gap-x-2">
          <Link href={CASE_STUDIES_PATH} className={CRUMB}>
            {caseStudiesHub.breadcrumbIndex}
          </Link>
          <span aria-hidden>/</span>
        </li>
        <li className="flex min-h-11 items-center">
          <span aria-current="page" className="text-ink-2">
            {client}
          </span>
        </li>
      </ol>
    </nav>
  );
}

/**
 * A fact whose value links out ("Live at"): the whole row, label and value, is
 * the target. The link is display inline, so its 13px of padding makes its own
 * box 44px tall without moving the text; its ::after stretches over the row and
 * carries the focus ring, so the ring never cuts through the label.
 */
const FACT_LINK = cn(
  "inline py-[13px] outline-none",
  "after:absolute after:-inset-x-3 after:inset-y-1 after:rounded-[12px] after:content-['']",
  "focus-visible:after:outline-2 focus-visible:after:outline-offset-0 focus-visible:after:outline-focus focus-visible:after:outline-solid",
);

/** Label above value at every width, a rule between rows: the three small facts, then the study's own. */
function StudyFacts({ study, className }: { study: CaseStudy; className?: string }) {
  const rows: CaseStudyFact[] = [
    ...PROOF_BASIS_FIELDS.map((f) => ({ label: f.label, value: study.basis[f.key] })),
    ...study.facts,
  ];
  return (
    <dl className={cn("border-t border-line-strong", className)}>
      {rows.map((row, i) => (
        <div key={row.label} className={cn("py-3.5", i > 0 && "border-t border-line", row.href && "relative")}>
          <dt className={homeType.factLabel}>{row.label}</dt>
          <dd className={cn(homeType.factValue, "mt-1 text-pretty")}>
            {row.href ? (
              <ExternalLink
                href={row.href}
                track={{ event: "cta_click", location: "study_site", props: { study: study.slug } }}
                className={FACT_LINK}
                iconClassName="ml-1 inline-block align-[-0.15em]"
              >
                {row.value}
              </ExternalLink>
            ) : (
              row.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * The owner's words, under the byline: the quote once supplied, else its
 * bracket placeholder (development and previews only; the margin sits on the
 * placeholder itself, so production keeps no gap), then the video. The player
 * never starts on its own: controls, preload="none", a poster and English
 * captions, no autoplay.
 */
function OwnerWords({ study }: { study: CaseStudy }) {
  const { quote, quotePlaceholder, video } = study;
  return (
    <>
      {quote ? (
        <figure className="mt-8">
          <blockquote>
            <p className="max-w-[40ch] text-[24px] leading-[1.35] tracking-[-0.015em] text-ink text-pretty">
              “{quote.text}”
            </p>
          </blockquote>
          <figcaption className={cn(homeType.fine, "mt-4")}>{quote.attribution}</figcaption>
        </figure>
      ) : quotePlaceholder ? (
        <Placeholder text={quotePlaceholder} className="mt-8 inline-block" />
      ) : null}
      {video ? (
        <div className="mt-8">
          <video
            className="block aspect-video w-full rounded-[16px] bg-bg-3 object-cover"
            src={video.src}
            poster={video.poster}
            controls
            preload="none"
            playsInline
            aria-label={video.title}
          >
            <track kind="captions" srcLang="en" label="English" src={video.captions} default />
          </video>
        </div>
      ) : null}
    </>
  );
}

function StoryPart({ part }: { part: CaseStudySection }) {
  const titleId = `${part.id}-title`;
  return (
    <section id={part.id} aria-labelledby={titleId}>
      <h2 id={titleId} className={cn(homeType.h3, "text-ink")}>
        {keep(part.heading)}
      </h2>
      <p className="mt-4 max-w-[34em] text-[18px] font-semibold leading-[1.45] tracking-[-0.01em] text-ink text-pretty">
        {keep(part.answer)}
      </p>
      {part.body.map((paragraph) => (
        <p key={paragraph} className={cn(homeType.body, "mt-4 max-w-[34em]")}>
          {paragraph}
        </p>
      ))}
      {part.bullets?.length ? (
        <ul className="mt-4 max-w-[34em] list-disc space-y-3 pl-5 marker:text-ink-3">
          {part.bullets.map((bullet) => (
            <li key={bullet} className={cn(homeType.body, "pl-1")}>
              {bullet}
            </li>
          ))}
        </ul>
      ) : null}
      {part.image ? (
        <Image
          src={part.image.src}
          width={part.image.width}
          height={part.image.height}
          alt={part.image.alt}
          sizes="(min-width: 1024px) 520px, calc(100vw - 40px)"
          className="mt-8 h-auto w-full max-w-[520px] rounded-[24px] border border-line-strong bg-bg-3"
        />
      ) : null}
      {part.placeholder ? <Placeholder text={part.placeholder} className="mt-4 inline-block" /> : null}
    </section>
  );
}

/**
 * The story's last part, only when the study quotes a survey: each statement
 * followed by its source. The source is an inline link inside the sentence
 * (display inline, so a long source wraps with the text and its arrow stays on
 * the last word's line); as a link in running text it needs no 44px box.
 */
function Sources({ study }: { study: CaseStudy }) {
  return (
    <section id="sources" aria-labelledby="sources-title">
      <h2 id="sources-title" className={cn(homeType.h3, "text-ink")}>
        {caseStudiesHub.sourcesHeading}
      </h2>
      <ul role="list" className="mt-4 max-w-[34em] space-y-4">
        {study.stats.map((stat) => (
          <li key={stat.sourceUrl} className={homeType.body}>
            {stat.text}{" "}
            <ExternalLink href={stat.sourceUrl} className="inline" iconClassName="ml-1 inline-block align-[-0.15em]">
              {stat.source}
            </ExternalLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function CaseStudyArticle({ study }: { study: CaseStudy }): React.JSX.Element {
  const others = publishedCaseStudies().filter((c) => c.slug !== study.slug);
  const headline = [study.h1, study.h1Accent].filter(Boolean).join(" ");
  const byline = fill(caseStudiesHub.byline, { name: business.privacyOfficer.name });
  const hasWords = Boolean(study.quote || study.quotePlaceholder || study.video);
  const hasFaq = study.faqs.length > 0;

  return (
    <>
      <HomeSection id="study" labelledBy="study-title" size="top">
        <Breadcrumb client={study.client} />
        {/* Rows from 1024: the text, then the owner's words; the facts span both, so the 1fr row takes their extra height. */}
        <div className="lg:grid lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-6">
          <div className="lg:col-span-8 lg:col-start-1 lg:row-start-1">
            <h1 id="study-title" className={cn(homeType.h2, "text-ink")}>
              {keep(headline)}
            </h1>
            <p className={cn(homeType.lede, "mt-6 max-w-[60ch] lg:mt-7")}>{keep(study.intro)}</p>
            <p className={cn(homeType.fine, "mt-5 tabular-nums")}>
              {byline} · <time dateTime={study.datePublished}>{longDate(study.datePublished)}</time>
            </p>
          </div>
          <StudyFacts
            study={study}
            className="mt-10 lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1 lg:mt-2"
          />
          {hasWords ? (
            <div className="lg:col-span-8 lg:col-start-1 lg:row-start-2">
              <OwnerWords study={study} />
            </div>
          ) : null}
        </div>
      </HomeSection>

      <div id="story" className="relative bg-bg pb-20 text-ink md:pb-[104px] lg:pb-[136px]">
        <Container>
          <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
            <div className="flex flex-col gap-14 lg:col-span-8">
              {study.sections.map((part) => (
                <StoryPart key={part.id} part={part} />
              ))}
              {study.stats.length > 0 ? <Sources study={study} /> : null}
            </div>
          </div>
        </Container>
      </div>

      {hasFaq ? (
        <HomeSection id="faq" labelledBy="faq-title" tone="paper" size="M">
          <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-6">
            <h2 id="faq-title" className={cn(homeType.h3, "text-ink lg:col-span-4")}>
              {caseStudiesHub.faqHeading}
            </h2>
            <FaqDisclosure items={study.faqs} className="border-t border-line-strong lg:col-span-8 lg:col-start-5" />
          </div>
        </HomeSection>
      ) : null}

      {others.length > 0 ? (
        <HomeSection id="more" labelledBy="more-title" tone={hasFaq ? "bone" : "paper"} size="M">
          <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-6">
            <h2 id="more-title" className={cn(homeType.h3, "text-ink lg:col-span-4")}>
              {caseStudiesHub.moreHeading}
            </h2>
            <ul role="list" className="border-t border-line-strong lg:col-span-8 lg:col-start-5">
              {others.map((other, i) => (
                <StudyRow
                  key={other.slug}
                  study={other}
                  variant="more"
                  track={{ event: "cta_click", location: "study_more", props: { study: study.slug, to: other.slug } }}
                  className={i > 0 ? "border-t border-line py-7" : "py-7"}
                />
              ))}
            </ul>
          </div>
        </HomeSection>
      ) : null}

      <CallBand
        heading={study.cta.heading}
        body={study.cta.body}
        location={`study_${study.slug}`}
        secondary={study.cta.link}
        headingSize="section"
      />
    </>
  );
}
