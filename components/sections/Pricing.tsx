"use client";

import { motion } from "motion/react";
import { Check } from "lucide-react";
import { Section, Eyebrow } from "@/components/Section";
import { brand } from "@/config/site";

const promises = brand.promises;

/**
 * "What we put in writing", on the homepage at #pricing (the nav, the footer
 * and other pages link to that id, so it stays). This block used to carry the
 * bookings guarantee; it was retired in Tekmadev 3.5 and no results promise
 * comes back here in any wording. The list is brand.promises: only things
 * Tekmadev controls. Convert and Grow are quoted on a call, so their prices
 * stay off the homepage. Webline's price is on the homepage, in the Webline
 * block right after this one (components/sections/Webline.tsx, #webline), so
 * the card here points down to it.
 */
export function Pricing() {
  return (
    <Section id="pricing" className="py-32 sm:py-44">
      <div className="relative">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-7">
            <Eyebrow>In writing</Eyebrow>
            <h2 className="display-xl mt-6 text-balance text-5xl sm:text-6xl lg:text-7xl">
              What we put <span className="gold-gradient-text">in writing.</span>
            </h2>

            <p className="mt-8 max-w-xl text-lg leading-snug text-ink-2">
              We promise only what we control, and we put it in writing. Your market and your offer
              shape your results as much as we do, so we do not promise a number.
            </p>

            <ul className="mt-12 flex flex-col gap-4">
              {promises.map((p, i) => (
                <motion.li
                  key={p}
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 0.61, 0.36, 1] }}
                  className="flex items-start gap-4"
                >
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/15">
                    <Check className="h-3 w-3 text-gold-deep" />
                  </span>
                  <span className="text-lg leading-snug text-ink">{p}</span>
                </motion.li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-line-strong bg-surface p-8 sm:p-10">
              <p className="eyebrow">Pricing</p>

              <p className="display-m mt-8 text-balance text-2xl text-ink sm:text-3xl">
                Webline is priced{" "}
                <a
                  href="#webline"
                  className="underline decoration-line-strong underline-offset-4 transition-colors hover:text-gold hover:decoration-gold"
                >
                  just below
                </a>
                : one payment, in CAD.
              </p>

              <div className="my-10 h-px w-full bg-line" />

              <p className="text-base leading-relaxed text-ink-2">
                Convert and Grow are priced on a call, because the scope depends on your business.
              </p>

              <a
                href="#book"
                className="mt-10 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-4 text-sm font-medium text-bg transition-colors hover:bg-ink-2"
              >
                Book a call
                <span aria-hidden>→</span>
              </a>

              <p className="mt-5 text-center text-xs text-ink-4">
                Convert and Grow start with a 30-minute call.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
