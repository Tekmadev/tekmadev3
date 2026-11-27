"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Phone } from "lucide-react";
import { Section } from "@/components/Section";
import { CanadianBadge } from "@/components/CanadianBadge";
import { business, heroStats } from "@/config/site";

export function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const opacity = useTransform(scrollYProgress, [0, 0.6, 1], [1, 0.6, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const auroraY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const auroraRotate = useTransform(scrollYProgress, [0, 1], [0, 10]);
  const subY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const subOpacity = useTransform(scrollYProgress, [0, 0.7, 1], [1, 0.5, 0]);

  return (
    <div
      ref={ref}
      id="top"
      className="relative isolate min-h-[100svh] overflow-hidden pt-32 sm:pt-40"
    >
      <motion.div
        aria-hidden
        style={{ y: auroraY, rotate: auroraRotate }}
        className="pointer-events-none absolute -top-32 left-1/2 h-[700px] w-[1100px] -translate-x-1/2"
      >
        <div
          className="absolute inset-0 opacity-50 blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side at 50% 35%, rgba(220, 195, 153, 0.55), rgba(220, 195, 153, 0.0) 70%)",
          }}
        />
      </motion.div>
      <div className="pointer-events-none absolute inset-0 grain" />

      <Section className="relative">
        <motion.div style={{ y, opacity, scale }} className="origin-top">
          <motion.div
            initial={{ y: 12 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 0.61, 0.36, 1] }}
            className="flex flex-wrap items-center gap-x-3 gap-y-2"
          >
            <span className="h-px w-8 bg-ink-4" />
            <span className="eyebrow">For businesses that live on bookings</span>
            <CanadianBadge className="ml-1" />
          </motion.div>

          {/*
            One sentence, sized so it runs about three lines at every width
            ("We bring you" / "customers who are" / "ready to book.") and never
            overflows at 320 to 375 pixels wide.
          */}
          <h1 className="display-xxl mt-6 text-balance text-[10vw] sm:text-6xl md:text-7xl lg:text-[6rem] xl:text-[7rem]">
            <Line delay={0.05}>We bring you customers who are</Line>
            <Line delay={0.18} accent>
              ready to book.
            </Line>
          </h1>
        </motion.div>

        <motion.div style={{ y: subY, opacity: subOpacity }}>
          <motion.p
            initial={{ y: 10 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.7, delay: 0.55 }}
            className="mt-10 max-w-2xl text-balance text-lg leading-snug text-ink-2 sm:text-xl"
          >
            We build your website so it gets found on Google and in AI search, answer every call
            and message in under a minute, put the job on your calendar and ask every customer for
            a review. Developers build it, run it and answer for the result.
          </motion.p>

          <motion.div
            initial={{ y: 10 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.7, delay: 0.7 }}
            className="mt-9 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-3"
          >
            <a
              href="#book"
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-bg transition-all duration-300 hover:bg-ink-2"
            >
              Book a call
              <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
            </a>
            <a
              href={`tel:${business.phone.tel}`}
              className="group inline-flex items-center gap-2 rounded-full border border-line-strong bg-bg-2/40 px-5 py-3.5 text-sm text-ink-2 transition-all duration-300 hover:border-ink hover:text-ink"
            >
              <Phone className="h-3.5 w-3.5 text-gold" />
              {business.phone.display}
            </a>
          </motion.div>

          <motion.dl
            initial={{ y: 10 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.7, delay: 0.85 }}
            className="mt-16 grid max-w-2xl grid-cols-3 gap-6 border-t border-line pt-6"
          >
            {/* Company facts and a capability from config (spec section 6). Never an average. */}
            {heroStats.map((s) => (
              <Stat key={s.key} label={s.label} value={s.value} />
            ))}
          </motion.dl>
        </motion.div>
      </Section>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 1.2 }}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 sm:block"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-4">
          Scroll
        </span>
      </motion.div>
    </div>
  );
}

function Line({
  children,
  delay,
  accent,
}: {
  children: React.ReactNode;
  delay: number;
  accent?: boolean;
}) {
  return (
    <motion.span
      // Slides in, never fades in. With opacity 0 in the server HTML the headline,
      // which is the page's largest paint, stayed invisible until every script
      // had loaded, and blank forever if one failed. A transform costs nothing:
      // the text is painted at once and is not counted as layout shift.
      initial={{ y: 28 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.85, delay, ease: [0.22, 0.61, 0.36, 1] }}
      className={`block ${accent ? "gold-gradient-text" : "text-ink"}`}
    >
      {children}
    </motion.span>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dd className="display-m number-tabular text-2xl text-ink sm:text-3xl">{value}</dd>
      <dt className="mt-1 text-xs text-ink-3">{label}</dt>
    </div>
  );
}
