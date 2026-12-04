import type { Metadata } from "next";
import { Check } from "lucide-react";
import { faqItems, fill, goLive, NO_PRICES, start, writing } from "@/config/home";
import { business } from "@/config/site";
import { CALL_MINUTES, growPage } from "@/config/grow";
import { cn } from "@/lib/cn";
import { socialMeta } from "@/lib/seo";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { ButtonLink } from "@/components/home/ui/ButtonLink";
import { LocalLink } from "@/components/home/ui/LocalLink";
import { FaqDisclosure } from "@/components/home/ui/FaqDisclosure";
import { homeType } from "@/components/home/ui/type";
import { GrowForm } from "@/components/grow/GrowForm";
import { GrowResults } from "@/components/grow/GrowResults";

/**
 * /grow: the landing page for paid traffic, the bio and DMs (Tekmadev 3.5,
 * PHASE4_PLAN.md 3.5.1). Private like /start: no index, not in the sitemap, so
 * it never competes with the homepage in search, and the only way in is a link
 * we chose to share. The slim header and footer are in ./layout.tsx: no site
 * menu to wander off into.
 *
 * It asks for a business that books jobs, can take on more work and will fund
 * its own ad spend, and says plainly that the ad spend is paid straight to
 * Google and Meta. No price (Grow is priced on a call) and no promised result.
 * Every string is config/grow.ts `growPage` or config/home.ts.
 *
 * Static: the form reads `?need=` itself after mount.
 */
export const metadata: Metadata = {
  title: growPage.meta.title,
  description: growPage.meta.description,
  // This is the link shared in the bio and DMs, so its preview is this page's own, not the
  // homepage's it would otherwise inherit. The card stays the site's root share image.
  ...socialMeta({ title: growPage.meta.title, description: growPage.meta.description, url: `${business.url}/grow` }),
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  alternates: { canonical: undefined },
};

/** The homepage answers this page repeats (ads, ownership, go-live), in this page's order, then the Grow-only ones. */
function faq(): { q: string; a: string }[] {
  const items = faqItems(NO_PRICES, goLive);
  const picked = growPage.faq.ids.flatMap((id) => items.filter((item) => item.id === id));
  return [...picked.map(({ q, a }) => ({ q, a })), ...growPage.faq.extra];
}

/** 17px 600 ink: the small heads inside a section (the fit list, the steps, the two includes lists). */
const SMALL_HEAD = "text-[17px] font-semibold leading-[1.35] tracking-[-0.005em] text-ink text-balance";

export default function GrowPage() {
  // Grow's own lines: its bullets without "Everything in Convert", which the first list spells out.
  const growAdds = start.grow.bullets.filter((b) => b !== growPage.includes.convertBullet);

  return (
    <>
      {/* 1. The promise, who it is for, the form, what happens next. One DOM order for every width
          (h1, lede, fit, form, steps). From 1024 the form card spans every row on the right, so the
          tab order runs from the page into the form with nothing focusable in between. The steps
          span the last two rows, which take the height the form adds (the left column keeps its own
          spacing), and stay in view beside the form while it is filled in: the form is about twice
          as tall as the column. Sticky, not animated, and nothing in it is focusable. */}
      <HomeSection id="grow" labelledBy="grow-title" size="top" className="pt-12 md:pt-14 lg:pt-16">
        <div className="grid grid-cols-1 gap-y-10 lg:grid-cols-12 lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-6 lg:gap-y-0">
          <div className="lg:col-span-6 lg:row-start-1">
            <h1 id="grow-title" className={cn(homeType.pageH1, "text-ink")}>
              {growPage.h1}
            </h1>
            <p className={cn(homeType.lede, "mt-6 max-w-[34em] lg:mt-7")}>{growPage.lede}</p>
          </div>

          <div className="lg:col-span-6 lg:row-start-2 lg:mt-12">
            <h2 id="grow-fit-title" className={SMALL_HEAD}>
              {growPage.fit.heading}
            </h2>
            <ul role="list" aria-labelledby="grow-fit-title" className="mt-4 divide-y divide-line border-y border-line">
              {growPage.fit.items.map((item) => (
                <li key={item} className="flex gap-3 py-3 text-[16px] leading-[1.5] text-ink-2 text-pretty">
                  {/* One line tall, so the icon sits on the first line of a row that wraps. */}
                  <span aria-hidden className="flex h-6 shrink-0 items-center">
                    <Check strokeWidth={2} className="h-4 w-4 text-ink" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div
            id="form"
            className="scroll-mt-6 rounded-[24px] border border-line-strong bg-surface p-6 sm:p-8 lg:col-span-5 lg:col-start-8 lg:row-span-4 lg:row-start-1 lg:self-start"
          >
            <h2 id="form-title" className={cn(homeType.h3Small, "text-ink")}>
              {growPage.form.heading}
            </h2>
            <p className={cn(homeType.fine, "mt-2")}>{growPage.form.sub}</p>
            <div className="mt-8">
              <GrowForm labelledBy="form-title" />
            </div>
          </div>

          <div className="lg:sticky lg:top-10 lg:col-span-6 lg:row-span-2 lg:row-start-3 lg:mt-12 lg:self-start">
            <h2 id="grow-steps-title" className={SMALL_HEAD}>
              {growPage.steps.heading}
            </h2>
            <ol role="list" aria-labelledby="grow-steps-title" className="mt-4 divide-y divide-line border-y border-line">
              {growPage.steps.items.map((step, i) => (
                <li key={step.title} className="grid grid-cols-[24px_minmax(0,1fr)] gap-x-3 py-4">
                  {/* The list is ordered already; the number is for the eye. */}
                  <span aria-hidden className="text-[15px] font-medium leading-6 tabular-nums text-ink-3">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-[16px] font-semibold leading-6 text-ink">{step.title}</p>
                    <p className="mt-1 max-w-[60ch] text-[15px] leading-[1.5] text-ink-2 text-pretty">
                      {fill(step.body, { minutes: String(CALL_MINUTES) })}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </HomeSection>

      {/* 2. The three results, as on the homepage, with no exits. */}
      <GrowResults tone="paper" />

      {/* 3. What Grow includes: the homepage's Convert and Grow lists, then the terms we put in writing. */}
      <HomeSection id="includes" labelledBy="includes-title" size="M">
        <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-6">
          <h2 id="includes-title" className={cn(homeType.h2, "text-ink lg:col-span-4")}>
            {growPage.includes.heading}
          </h2>
          <div className="lg:col-span-8 lg:col-start-5">
            <div className="grid grid-cols-1 gap-y-10 md:grid-cols-2 md:gap-x-6">
              <IncludesList id="includes-convert" lead={growPage.includes.convertLead} items={start.convert.bullets} />
              <div>
                <IncludesList id="includes-grow" lead={growPage.includes.growLead} items={growAdds} />
                <p className={cn(homeType.fine, "mt-4")}>{start.grow.note}</p>
              </div>
            </div>
            <div className="mt-12 border-t border-line-strong pt-6">
              <h3 className={SMALL_HEAD}>{writing.monthly.title}</h3>
              <p className={cn(homeType.body, "mt-2 max-w-[60ch]")}>{writing.monthly.body}</p>
              <p className={cn(homeType.body, "mt-4 max-w-[60ch]")}>{growPage.includes.price}</p>
            </div>
          </div>
        </div>
      </HomeSection>

      {/* 4. FAQ. Noindexed page, so no FAQPage markup. */}
      <HomeSection id="faq" labelledBy="faq-title" tone="paper" size="M">
        <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-6">
          <h2 id="faq-title" className={cn(homeType.h2, "text-ink lg:col-span-4")}>
            {growPage.faq.heading}
          </h2>
          <FaqDisclosure items={faq()} className="border-t border-line-strong lg:col-span-8 lg:col-start-5" />
        </div>
      </HomeSection>

      {/* 5. The close: back to the form, or the phone. */}
      <HomeSection id="close" labelledBy="close-title" tone="band" size="M">
        <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
          <div className="lg:col-span-9">
            <h2 id="close-title" className={homeType.bandH2}>
              {growPage.close.heading}
            </h2>
            <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2 lg:mt-10">
              <ButtonLink href="#form" variant="onBand" size="lg" icon="arrow">
                {growPage.close.cta}
              </ButtonLink>
              <LocalLink
                href={`tel:${business.phone.tel}`}
                track={{ event: "phone_click", location: "grow_close" }}
                className="-mx-2 inline-flex min-h-11 items-center rounded-[12px] px-2 text-[16px] font-medium text-on-band underline decoration-on-band/45 transition-[text-decoration-color] duration-150 hover:decoration-on-band"
              >
                {growPage.close.phoneLead}&nbsp;<span className="whitespace-nowrap tabular-nums">{business.phone.display}</span>
              </LocalLink>
            </div>
          </div>
        </div>
      </HomeSection>
    </>
  );
}

/** A lead ("Everything in Convert:") and its ruled rows, as the homepage offer cards set their features. */
function IncludesList({ id, lead, items }: { id: string; lead: string; items: readonly string[] }) {
  return (
    <div>
      <h3 id={id} className={SMALL_HEAD}>
        {lead}
      </h3>
      <ul role="list" aria-labelledby={id} className="mt-3 divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item} className="py-3 text-[16px] leading-[1.5] text-ink-2 text-pretty">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
