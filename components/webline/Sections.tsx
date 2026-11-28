import { ArrowUpRight, Check, Minus, Phone, ShieldCheck, X } from "lucide-react";
import { Section, Eyebrow } from "@/components/Section";
import { Reveal } from "@/components/webline/Reveal";
import { CheckoutButton } from "@/components/webline/CheckoutButton";
import { CanadianBadge } from "@/components/CanadianBadge";
import { fillWebline, webline, type WeblineCompareValue, type WeblineMoney } from "@/config/webline";
import { getProductMeta } from "@/config/products";
import { business, heroStat, portfolioBuilds, proofResultSentence, proofWins } from "@/config/site";
import { cn } from "@/lib/cn";

type Money = WeblineMoney;
type Buy = { productId: string; purchasable: boolean };

/**
 * A big price figure. Prices arrive formatted with the currency code ("$997
 * CAD"); the amount stays large and the code sits small beside it, so the
 * figure fits a narrow card and still says CAD.
 */
function BigPrice({ text, className }: { text: string; className?: string }) {
  const m = /^(.*\S)\s+([A-Z]{3})$/.exec(text);
  return (
    <p className={className}>
      {m ? m[1] : text}
      {m && <span className="ml-2 text-[0.35em] font-medium tracking-normal text-ink-3">{m[2]}</span>}
    </p>
  );
}

/* ------------------------------------------------------------------------ */
/* The three bad options                                                    */
/* ------------------------------------------------------------------------ */

export function Problem() {
  const p = webline.problem;
  return (
    <Section id="problem" className="py-24 sm:py-32">
      <Reveal>
        <Eyebrow>{p.eyebrow}</Eyebrow>
        <h2 className="display-xl mt-6 max-w-4xl text-balance text-4xl sm:text-5xl lg:text-6xl">{p.headline}</h2>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-3">
        {p.options.map((o, i) => (
          <Reveal key={o.name} delay={i * 0.08} className="bg-surface p-7 sm:p-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-signal">Option {i + 1}</p>
            <h3 className="display-m mt-4 text-2xl text-ink">{o.name}</h3>
            <p className="mt-2 text-sm font-medium text-ink-3">{o.cost}</p>
            <p className="mt-4 text-base leading-relaxed text-ink-2">{o.body}</p>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-8 rounded-3xl border border-gold/30 bg-gold/[0.06] p-7 sm:p-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-gold-deep">Option 4</p>
        <p className="mt-3 max-w-3xl text-lg leading-snug text-ink sm:text-xl">{p.resolve}</p>
      </Reveal>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* Value stack                                                              */
/* ------------------------------------------------------------------------ */

export function Stack({ money, buy }: { money: Money; buy: Buy }) {
  const s = webline.stack;

  return (
    <Section id="included" className="border-t border-line bg-bg-2 py-24 sm:py-32">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <Reveal>
            <Eyebrow>{s.eyebrow}</Eyebrow>
            <h2 className="display-xl mt-6 text-balance text-4xl sm:text-5xl">{s.headline}</h2>
            <p className="mt-6 text-base leading-relaxed text-ink-2">{s.intro}</p>
          </Reveal>

          <Reveal delay={0.1} className="mt-10 rounded-3xl border border-line-strong bg-surface p-7">
            <p className="text-sm text-ink-3">{s.priceLabel}</p>
            <BigPrice text={money.price} className="display-xl mt-1 text-6xl text-ink" />
            <p className="mt-2 text-sm text-ink-3">{fillWebline(s.priceNote, money)}</p>
            {money.monthly && <p className="mt-1 text-sm text-ink-3">{fillWebline(s.careNote, money)}</p>}
            <div className="mt-6">
              <CheckoutButton productId={buy.productId} purchasable={buy.purchasable} className="w-full" location="stack">
                Get Webline for {money.price}
              </CheckoutButton>
            </div>
          </Reveal>
        </div>

        <ol className="lg:col-span-8">
          {s.items.map((it, i) => (
            <Reveal key={it.title} delay={i * 0.05}>
              <li className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 border-t border-line py-6 last:border-b sm:gap-x-6">
                <span className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-gold/15">
                  <Check className="h-3.5 w-3.5 text-gold-deep" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold text-ink">{it.title}</h3>
                  <p className="mt-1.5 text-base leading-relaxed text-ink-2">{it.body}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* Bonuses                                                                  */
/* ------------------------------------------------------------------------ */

export function Bonuses() {
  const b = webline.bonuses;
  return (
    <Section className="py-24 sm:py-32">
      <Reveal>
        <Eyebrow>{b.eyebrow}</Eyebrow>
        <h2 className="display-xl mt-6 max-w-3xl text-balance text-4xl sm:text-5xl">{b.headline}</h2>
      </Reveal>
      <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
        {b.items.map((it, i) => (
          <Reveal key={it.title} delay={i * 0.08} className="rounded-3xl border border-line-strong bg-surface p-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-gold">Bonus 0{i + 1}</p>
            <h3 className="display-m mt-4 text-xl text-ink">{it.title}</h3>
            <p className="mt-3 text-base leading-relaxed text-ink-2">{it.body}</p>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* Process                                                                  */
/* ------------------------------------------------------------------------ */

export function Process() {
  const p = webline.process;
  return (
    <Section id="process" className="border-t border-line bg-bg-2 py-24 sm:py-32">
      <Reveal>
        <Eyebrow>{p.eyebrow}</Eyebrow>
        <h2 className="display-xl mt-6 text-balance text-4xl sm:text-5xl lg:text-6xl">
          {p.headline.split(". ")[0]}. <span className="gold-gradient-text">{p.headline.split(". ").slice(1).join(". ")}</span>
        </h2>
      </Reveal>
      <ol className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-4 md:gap-6">
        {p.steps.map((s, i) => (
          <Reveal key={s.title} delay={i * 0.08}>
            <li className="relative border-t-2 border-line-strong pt-6 md:border-t md:pt-7">
              <span className="absolute -top-[2px] left-0 h-[2px] w-12 bg-gold md:-top-px md:h-px" />
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-gold">{s.when}</p>
              <h3 className="display-m mt-3 text-2xl text-ink">{s.title}</h3>
              <p className="mt-3 text-base leading-relaxed text-ink-2">{s.body}</p>
            </li>
          </Reveal>
        ))}
      </ol>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* Care: hosting and maintenance after launch                              */
/* ------------------------------------------------------------------------ */

export function Care({ money }: { money: Money }) {
  const c = webline.care;
  const includes = getProductMeta("webline")?.care?.includes ?? [];
  if (!money.monthly) return null;
  return (
    <Section id="care" className="py-24 sm:py-32">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-7">
          <Eyebrow>{c.eyebrow}</Eyebrow>
          <h2 className="display-xl mt-6 text-balance text-4xl sm:text-5xl">{c.headline}</h2>
          <p className="mt-6 max-w-xl text-lg leading-snug text-ink-2">{c.body}</p>
          <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {includes.map((item) => (
              <li key={item} className="flex items-start gap-3 text-base text-ink-2">
                <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/15">
                  <Check className="h-3 w-3 text-gold-deep" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-5">
          <div className="rounded-3xl border border-line-strong bg-surface p-8 sm:p-10">
            <p className="eyebrow">{c.priceLabel}</p>
            <BigPrice text={money.monthly} className="display-xl number-tabular mt-2 text-6xl text-ink" />
            <p className="mt-2 text-sm text-ink-3">{fillWebline(c.priceNote, money)}</p>
            <ul className="mt-8 flex flex-col gap-3">
              {c.points.map((pt) => (
                <li key={pt} className="flex items-start gap-3 text-sm text-ink-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* Proof                                                                    */
/* ------------------------------------------------------------------------ */

function CompanyName({ name, url }: { name: string; url?: string }) {
  if (!url) return <p className="mt-2 text-xl font-semibold text-ink">{name}</p>;
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener"
      className="group mt-2 inline-flex items-center gap-1.5 text-xl font-semibold text-ink transition-colors hover:text-gold"
    >
      {name}
      <ArrowUpRight className="h-4 w-4 text-ink-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  );
}

/**
 * Company facts and the results from spec section 6 only. Every result shows
 * its three facts (what we built, what the owner did, the relationship); a
 * portfolio build is named with no result. Stats are looked up by key.
 */
export function Proof() {
  const p = webline.proof;
  const stats = [heroStat("built"), heroStat("founded")];
  return (
    <Section id="proof" className="py-24 sm:py-32">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <Eyebrow>{p.eyebrow}</Eyebrow>
          <h2 className="display-xl mt-6 text-balance text-4xl sm:text-5xl">{p.headline}</h2>
          <p className="mt-6 text-base leading-relaxed text-ink-2">{p.body}</p>
          <CanadianBadge variant="block" className="mt-7" />
          <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8">
            {stats.map((s) => (
              <div key={s.key}>
                <dd className="display-m number-tabular text-3xl text-ink">{s.value}</dd>
                <dt className="mt-1 text-xs text-ink-3">{s.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>
        <ul className="lg:col-span-7">
          {proofWins.map((w, i) => (
            <Reveal key={w.id} delay={i * 0.06}>
              <li className="grid grid-cols-1 gap-3 border-t border-line py-6 last:border-b sm:grid-cols-[1fr_auto] sm:items-center sm:gap-8">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-4">{w.industry}</p>
                  <CompanyName name={w.company} url={w.url} />
                  <p className="mt-1 text-sm text-ink-3">{proofResultSentence(w)}</p>
                  <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-4">
                    <div>
                      <dt className="inline font-medium text-ink-3">{p.basisLabels.built}: </dt>
                      <dd className="inline">{w.basis.built}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium text-ink-3">{p.basisLabels.ownerDid}: </dt>
                      <dd className="inline">{w.basis.ownerDid}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium text-ink-3">{p.basisLabels.relationship}: </dt>
                      <dd className="inline">{w.basis.relationship}</dd>
                    </div>
                  </dl>
                </div>
                <div className="sm:text-right">
                  <p className="display-l text-3xl text-ink">{w.headline}</p>
                  <p className="mt-1 text-xs text-ink-3">{w.framing}</p>
                </div>
              </li>
            </Reveal>
          ))}
          {portfolioBuilds.map((b, i) => (
            <Reveal key={b.id} delay={(proofWins.length + i) * 0.06}>
              <li className="border-t border-line py-6 last:border-b">
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-ink-4">{b.industry}</p>
                <CompanyName name={b.name} url={b.url} />
                <p className="mt-1 text-sm text-ink-3">{p.buildNote}</p>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* Comparison                                                               */
/* ------------------------------------------------------------------------ */

/** One value. A tick or a cross carries hidden text, so a screen reader says "Yes" or "No" instead of nothing. */
function Cell({ value, highlight, align = "center" }: { value: WeblineCompareValue; highlight: boolean; align?: "center" | "start" }) {
  const place = align === "center" ? "mx-auto" : "";
  if (value === true) {
    return (
      <>
        <Check aria-hidden className={cn(place, "h-4 w-4", highlight ? "text-gold-deep" : "text-ink-2")} />
        <span className="sr-only">Yes</span>
      </>
    );
  }
  if (value === false) {
    return (
      <>
        <X aria-hidden className={cn(place, "h-4 w-4 text-ink-5")} />
        <span className="sr-only">No</span>
      </>
    );
  }
  return <span className={cn("text-sm", highlight ? "font-medium text-ink" : "text-ink-2")}>{value}</span>;
}

export function Compare({ money }: { money: Money }) {
  const c = webline.compare;
  const p = webline.platforms;
  return (
    <Section id="compare" className="border-t border-line bg-bg-2 py-24 sm:py-32">
      <Reveal>
        <Eyebrow>{c.eyebrow}</Eyebrow>
        <h2 className="display-xl mt-6 text-balance text-4xl sm:text-5xl">{c.headline}</h2>
      </Reveal>
      <Reveal delay={0.1} className="mt-12">
        <CompareTable firstHeader="What you get" columns={c.columns} rows={c.rows} money={money} />
      </Reveal>

      <div id="wordpress-or-wix" className="mt-20 scroll-mt-24 sm:mt-24">
        <Reveal>
          <h3 className="display-l text-balance text-3xl sm:text-4xl">{p.headline}</h3>
          <p className="mt-5 max-w-2xl text-lg leading-snug text-ink-2">{p.intro}</p>
        </Reveal>
        <Reveal delay={0.1} className="mt-10">
          <CompareTable firstHeader={p.firstHeader} columns={p.columns} rows={p.rows} money={money} minWidth="min-w-[560px]" />
        </Reveal>
      </div>
    </Section>
  );
}

/**
 * One comparison table. The last column is Webline and is highlighted.
 *
 * Below sm the table would scroll sideways with Webline, the column being
 * sold, off the screen and no hint to scroll (most /webline visits are on a
 * phone). There each row is a block instead: the row label, Webline's value
 * first, then the others, each with its column name. The table itself shows
 * from sm up.
 */
function CompareTable({
  firstHeader,
  columns,
  rows,
  money,
  minWidth = "min-w-[640px]",
}: {
  firstHeader: string;
  columns: readonly string[];
  rows: readonly { label: string; values: readonly WeblineCompareValue[] }[];
  money: Money;
  minWidth?: string;
}) {
  const last = columns.length - 1;
  const fill = (v: WeblineCompareValue) => (typeof v === "string" ? fillWebline(v, money) : v);
  // Webline first, then the others in their table order.
  const order = [last, ...columns.map((_, i) => i).filter((i) => i !== last)];
  return (
    <>
    <ul className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface sm:hidden">
      {rows.map((row) => (
        <li key={row.label} className="px-5 py-4">
          <p className="text-sm font-medium text-ink">{row.label}</p>
          <dl className="mt-3 flex flex-col gap-2">
            {order.map((i) => (
              <div
                key={columns[i]}
                className={cn(
                  "grid grid-cols-[7.5rem_1fr] items-start gap-3 rounded-xl px-3 py-2",
                  i === last ? "bg-gold/[0.08]" : "",
                )}
              >
                <dt className={cn("text-xs font-semibold uppercase tracking-wide", i === last ? "text-gold-deep" : "text-ink-3")}>
                  {columns[i]}
                </dt>
                <dd className="flex items-center">
                  <Cell value={fill(row.values[i])} highlight={i === last} align="start" />
                </dd>
              </div>
            ))}
          </dl>
        </li>
      ))}
    </ul>
    <div className="hidden overflow-x-auto rounded-3xl border border-line bg-surface sm:block">
      <table className={cn("w-full text-left", minWidth)}>
        <thead>
          <tr className="border-b border-line">
            <th className="px-5 py-4 text-xs font-medium uppercase tracking-wide text-ink-4">{firstHeader}</th>
            {columns.map((col, i) => (
                <th
                  key={col}
                  className={cn(
                    "px-4 py-4 text-center text-xs font-semibold uppercase tracking-wide",
                    i === last ? "bg-gold/[0.08] text-gold-deep" : "text-ink-3",
                  )}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-b border-line last:border-0">
                <th scope="row" className="px-5 py-3.5 text-sm font-medium text-ink">
                  {row.label}
                </th>
                {row.values.map((v, i) => (
                  <td key={i} className={cn("px-4 py-3.5 text-center", i === last && "bg-gold/[0.08]")}>
                    <Cell value={fill(v)} highlight={i === last} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
    </div>
    </>
  );
}

/* ------------------------------------------------------------------------ */
/* Guarantee                                                                */
/* ------------------------------------------------------------------------ */

export function Guarantee() {
  const g = webline.guarantee;
  return (
    <Section id="guarantee" className="py-24 sm:py-32">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-7">
          <Eyebrow>{g.eyebrow}</Eyebrow>
          <h2 className="display-xl mt-6 text-balance text-4xl sm:text-5xl lg:text-6xl">
            {g.headline.split(", ")[0]}, <span className="gold-gradient-text">{g.headline.split(", ").slice(1).join(", ")}</span>
          </h2>
          <p className="mt-8 max-w-xl text-lg leading-snug text-ink-2">{g.body}</p>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-5">
          <div className="rounded-3xl border border-line-strong bg-surface p-8 sm:p-10">
            <p className="eyebrow">{g.cardEyebrow}</p>
            <p className="display-xxl mt-6 text-7xl text-ink">{g.display.value}</p>
            <p className="mt-2 text-sm text-ink-3">{g.display.label}</p>
            <div className="my-8 h-px w-full bg-line" />
            <ul className="flex flex-col gap-3.5">
              {g.points.map((pt) => (
                <li key={pt} className="flex items-start gap-3 text-base text-ink-2">
                  <ShieldCheck className="mt-0.5 h-4.5 w-4.5 shrink-0 text-gold-deep" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* Fit                                                                      */
/* ------------------------------------------------------------------------ */

export function Fit() {
  const f = webline.fit;
  return (
    <Section id="fit" className="py-24 sm:py-32">
      <Reveal>
        <Eyebrow>{f.eyebrow}</Eyebrow>
      </Reveal>
      <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-12 md:grid-cols-2">
        <Reveal>
          <p className="display-m text-2xl text-ink">{f.yes.title}</p>
          <ul className="mt-6 flex flex-col gap-3.5">
            {f.yes.items.map((it) => (
              <li key={it} className="flex items-start gap-3 text-base text-ink-2">
                <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/15">
                  <Check className="h-3 w-3 text-gold-deep" />
                </span>
                {it}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.08}>
          <p className="display-m text-2xl text-ink-3">{f.no.title}</p>
          <ul className="mt-6 flex flex-col gap-3.5">
            {f.no.items.map((it) => (
              <li key={it} className="flex items-start gap-3 text-base text-ink-3">
                <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink/[0.06]">
                  <Minus className="h-3 w-3 text-ink-4" />
                </span>
                {it}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* FAQ                                                                      */
/* ------------------------------------------------------------------------ */

export function Faq({ money }: { money: Money }) {
  return (
    <Section id="faq" className="border-t border-line bg-bg-2 py-24 sm:py-32">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-20">
        <Reveal className="lg:col-span-4">
          <Eyebrow>Straight answers</Eyebrow>
          <h2 className="display-xl mt-6 text-balance text-4xl sm:text-5xl">
            The questions, <span className="gold-gradient-text">handled.</span>
          </h2>
          <p className="mt-6 max-w-sm text-base leading-relaxed text-ink-2">
            Anything not here: email {business.email} or call {business.phone.display}. A human answers.
          </p>
        </Reveal>
        <ul className="lg:col-span-8">
          {webline.faqs.map((f, i) => (
            <Reveal key={f.q} delay={Math.min(i * 0.03, 0.2)}>
              <li className="grid grid-cols-1 gap-3 border-t border-line py-7 last:border-b sm:grid-cols-[1fr_2fr] sm:gap-10">
                <h3 className="text-base font-semibold text-ink sm:text-lg">{fillWebline(f.q, money)}</h3>
                <p className="text-base leading-relaxed text-ink-2">{fillWebline(f.a, money)}</p>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ------------------------------------------------------------------------ */
/* Final CTA                                                                */
/* ------------------------------------------------------------------------ */

export function FinalCta({ money, buy }: { money: Money; buy: Buy }) {
  const f = webline.finalCta;
  return (
    <div id="get-started" className="relative isolate overflow-hidden border-t border-line py-24 sm:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 left-1/2 h-[700px] w-[1100px] -translate-x-1/2 opacity-60 blur-3xl"
      >
        <div
          className="absolute inset-0"
          style={{ background: "radial-gradient(closest-side at 50% 35%, rgba(220,195,153,0.45), rgba(220,195,153,0) 70%)" }}
        />
      </div>
      <Section className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal>
            <Eyebrow centered>{f.eyebrow}</Eyebrow>
            <h2 className="display-xl mt-6 text-balance text-5xl sm:text-6xl lg:text-7xl">
              {f.headline.split(", ")[0]}, <span className="gold-gradient-text">{f.headline.split(", ").slice(1).join(", ")}</span>
            </h2>
            <p className="mx-auto mt-7 max-w-2xl text-balance text-lg leading-snug text-ink-2">{fillWebline(f.body, money)}</p>
          </Reveal>
          <Reveal delay={0.1} className="mt-10 flex flex-col items-center gap-4">
            <CheckoutButton productId={buy.productId} purchasable={buy.purchasable} size="lg" location="final">
              {f.cta} for {money.price}
            </CheckoutButton>
            <p className="text-sm text-ink-3">{money.monthly ? fillWebline(f.payLine, money) : f.payLineNoCare}</p>
          </Reveal>
          <Reveal delay={0.15}>
            <ul className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm text-ink-2">
              {f.reassurance.map((r) => (
                <li key={r} className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-gold-deep" />
                  {r}
                </li>
              ))}
            </ul>
            <a
              href={`tel:${business.phone.tel}`}
              className="mt-10 inline-flex items-center gap-3 rounded-2xl border border-line-strong bg-surface px-5 py-4 text-left transition-colors hover:border-ink"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15">
                <Phone className="h-4 w-4 text-gold-deep" />
              </span>
              <span>
                <span className="eyebrow block">Rather talk first?</span>
                <span className="block text-base font-semibold text-ink">{business.phone.display}</span>
              </span>
            </a>
          </Reveal>
        </div>
      </Section>
    </div>
  );
}
