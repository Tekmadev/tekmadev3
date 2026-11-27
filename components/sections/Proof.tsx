"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Section, Eyebrow } from "@/components/Section";
import { proofWins as wins, type ProofWin as Win } from "@/config/site";
import { CASE_STUDIES_PATH, publishedCaseStudies } from "@/config/case-studies";

/** The newest full write-up gets a band under the cards. */
const featured = publishedCaseStudies()[0];

/**
 * The results on the homepage, straight from proofWins (spec section 6). Each
 * card prints the result the way it was told, in words, with the three facts
 * that make it honest: what we built, what the owner did himself, and who the
 * business is to us. No count-up and no computed percentage: a result is text,
 * and the server HTML carries it exactly as a person reads it.
 */
export function Proof() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  return (
    <Section id="proof" className="py-32 sm:py-44">
      <div ref={ref}>
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>Receipts</Eyebrow>
            <h2 className="display-xl mt-6 max-w-3xl text-balance text-5xl sm:text-6xl lg:text-7xl">
              What happened after we built their{" "}
              <span className="gold-gradient-text">websites.</span>
            </h2>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-ink-2">
            Three businesses we built for. Each one shows what we built, what the owner did
            himself, and who they are to us.
          </p>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-3">
          {wins.map((w, i) => (
            <Card key={w.id} win={w} progress={scrollYProgress} index={i} />
          ))}
        </div>

        {featured && (
          <a
            href={`${CASE_STUDIES_PATH}/${featured.slug}`}
            className="group mt-6 flex flex-col gap-8 rounded-3xl border border-line bg-surface p-8 transition-colors hover:border-gold/60 sm:p-10 lg:flex-row lg:items-center lg:justify-between"
          >
            <div className="max-w-2xl">
              <p className="eyebrow">
                Case study · {featured.industry} · {featured.location}
              </p>
              <p className="display-m mt-4 text-balance text-2xl text-ink sm:text-3xl">{featured.card.title}</p>
              <p className="mt-3 text-base leading-relaxed text-ink-3">{featured.card.blurb}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {featured.card.highlights.map((h) => (
                  <span key={h} className="rounded-full border border-line-strong bg-bg-2 px-2.5 py-0.5 text-xs text-ink-3">
                    {h}
                  </span>
                ))}
              </div>
            </div>
            <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-line-strong px-5 py-3 text-sm font-medium text-ink transition-colors group-hover:border-gold group-hover:text-gold lg:self-auto">
              Read the case study
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        )}
      </div>
    </Section>
  );
}

function Card({
  win,
  progress,
  index,
}: {
  win: Win;
  progress: MotionValue<number>;
  index: number;
}) {
  const start = 0.15 + index * 0.08;

  const opacity = useTransform(progress, [start - 0.05, start + 0.05], [0.55, 1]);
  const y = useTransform(progress, [start - 0.05, start + 0.1], [16, 0]);

  return (
    <motion.article
      style={{ opacity, y }}
      className="relative flex flex-col justify-between gap-10 bg-surface p-8 sm:p-10"
    >
      <div>
        <p className="eyebrow">{win.industry}</p>
        {win.url ? (
          <a
            href={win.url}
            target="_blank"
            rel="noopener"
            className="mt-2 inline-block text-base font-medium text-ink-2 underline decoration-line-strong underline-offset-4 transition-colors hover:text-gold hover:decoration-gold"
          >
            {win.company}
          </a>
        ) : (
          <p className="mt-2 text-base font-medium text-ink-2">{win.company}</p>
        )}

        {/* Words, not a number: "50+ a week", "$31K a month". Sized to fit a third of the row at md. */}
        <p className="display-xxl mt-10 text-balance text-5xl text-ink md:text-4xl xl:text-5xl">
          {win.headline}
        </p>
        <p className="mt-3 text-sm text-ink-3">{win.framing}</p>
      </div>

      <div>
        <dl
          className={cn(
            "grid gap-3 border-t border-line pt-6 text-xs",
            win.before ? "grid-cols-2 md:grid-cols-1 lg:grid-cols-2" : "grid-cols-1",
          )}
        >
          {win.before && (
            <div>
              <dt className="eyebrow">Before</dt>
              <dd className="mt-1.5 break-words text-sm text-ink-3 line-through decoration-signal/50">
                {win.before}
              </dd>
            </div>
          )}
          <div>
            <dt className="eyebrow text-gold">{win.before ? "After" : "Now"}</dt>
            <dd className="mt-1.5 break-words text-sm font-semibold text-ink">{win.after}</dd>
          </div>
        </dl>

        {/* The three facts every result carries (spec section 6). */}
        <dl className="mt-6 space-y-3 border-t border-line pt-6">
          <Fact label="What we built" value={win.basis.built} />
          <Fact label="What the owner did" value={win.basis.ownerDid} />
          <Fact label="Relationship" value={win.basis.relationship} />
        </dl>

        {win.caseStudy && (
          <a
            href={win.caseStudy}
            className="mt-6 inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.18em] text-gold underline decoration-gold/30 underline-offset-4 transition-colors hover:decoration-gold"
          >
            Read the case study
            <ArrowUpRight aria-hidden className="h-3 w-3" />
          </a>
        )}
      </div>
    </motion.article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="eyebrow">{label}</dt>
      <dd className="mt-1 text-sm leading-snug text-ink-2">{value}</dd>
    </div>
  );
}
