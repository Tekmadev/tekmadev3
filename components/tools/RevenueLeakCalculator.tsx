"use client";

import { useMemo, useState, useRef, useEffect, type FormEvent } from "react";
import { ArrowRight, Check, Lock, TrendingDown } from "lucide-react";
import { revenueLeakCopy, REVENUE_LEAK_SLUG } from "@/config/lead-magnets";
import {
  calculateLeak,
  formatDollars,
  normalizeAnswers,
  LIMITS,
  type LeakAnswers,
  type LeakResult,
  type ReplyBand,
  type FollowUpBand,
} from "@/lib/revenue-leak";
import { getAttribution } from "@/lib/attribution";
import { getMetaContextId, newEventId, trackMeta } from "@/lib/meta-pixel";
import { cn } from "@/lib/cn";
import { BlackHole } from "@/components/BlackHole";
import { ButtonLink } from "@/components/home/ui/ButtonLink";
import { buttonClass, buttonLabelClass } from "@/components/home/ui/button-styles";
import { homeType } from "@/components/home/ui/type";

type Status = "idle" | "loading" | "done" | "error";

const c = revenueLeakCopy;

/** Sensible starting point: a small service business with an average process. */
const DEFAULTS: LeakAnswers = {
  leadsPerMonth: 60,
  dealValue: 2500,
  closeRate: 20,
  replyBand: "under_2h",
  missedCallsPerWeek: 8,
  followUpBand: "one_two",
};

/*
 * Shared looks (Tekmadev 3.5, Phase 4: the Phase 3 world). Fields sit on the
 * paper tone with a 1px line-strong edge and the site's one focus ring: the
 * global :focus-visible ring on selects and text inputs, and the same ring
 * drawn around a number field's whole box (the input inside it draws none).
 * Labels are 15px 600 ink, help text 14px ink-3. Nothing under 14px carries
 * text, and ink-3 is the lightest text colour.
 */
const FIELD_LABEL = "text-[15px] font-semibold leading-[1.35] text-ink";
const FIELD_HELP = "mt-2 text-[14px] leading-[1.45] text-ink-3 text-pretty";
const FIELD_BOX = "min-h-12 w-full rounded-xl border border-line-strong text-base text-ink transition-colors duration-150";
/** A 16px icon centred on the first line of 14px text (line 20px); 15px text adds a pixel. */
const LINE_ICON = "mt-[2px] h-4 w-4 shrink-0";
/** The gate's error line, which the email field points at while it is invalid. */
const ERROR_ID = "leak-error";

function utmFields(): Record<string, string> {
  const attr = getAttribution();
  if (!attr) return {};
  const out: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const) {
    if (attr[k]) out[k] = attr[k] as string;
  }
  return out;
}

export function RevenueLeakCalculator() {
  const [answers, setAnswers] = useState<LeakAnswers>(DEFAULTS);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [fieldError, setFieldError] = useState(false);
  const [serverResult, setServerResult] = useState<LeakResult | null>(null);
  const [emailed, setEmailed] = useState(false);
  const breakdownRef = useRef<HTMLDivElement>(null);

  // Typing is allowed to pass through zero and empty, so the preview runs on
  // the same normalization the API applies. The server recomputes on submit and
  // that result is what the breakdown renders, so the page can never show a
  // number the stored record disagrees with.
  const normalized = useMemo(
    () => normalizeAnswers(answers as unknown as Record<string, unknown>),
    [answers],
  );
  const preview = useMemo(() => calculateLeak(normalized), [normalized]);
  const result = serverResult ?? preview;
  const unlocked = status === "done";

  // A business that already replies fast with deep follow-up should be told
  // that, not shown a manufactured emergency.
  const tight = result.monthlyLeak < Math.max(500, result.currentRevenue * 0.02);

  useEffect(() => {
    if (status === "done") breakdownRef.current?.focus();
  }, [status]);

  // Clamped to the upper bound only, so a field can be cleared and retyped.
  // The lower bound is applied by normalizeAnswers, here and on the server.
  function setNumber(key: keyof typeof LIMITS, raw: string) {
    const digits = raw.replace(/[^0-9]/g, "");
    const n = digits === "" ? 0 : Number(digits);
    setAnswers((a) => ({ ...a, [key]: Math.min(Math.max(n, 0), LIMITS[key].max) }));
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "loading") return;

    const form = e.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    if (!email) {
      setStatus("error");
      setFieldError(true);
      setMessage("Please enter your email.");
      return;
    }

    setStatus("loading");
    setMessage("");
    setFieldError(false);

    // One id for this submission, used by the browser's Lead event and by the
    // server's, so Meta counts it once. Null without advertising consent.
    const metaContext = getMetaContextId();
    const metaEventId = metaContext ? newEventId("lead") : null;

    try {
      const res = await fetch("/api/lead-magnet", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          magnet: REVENUE_LEAK_SLUG,
          email,
          name: String(data.get("name") || ""),
          company: String(data.get("company") || ""),
          consent_marketing: data.get("consent_marketing") === "on",
          website: String(data.get("website") || ""), // honeypot
          answers: normalized,
          path: typeof window !== "undefined" ? window.location.pathname : null,
          referrer: typeof document !== "undefined" ? document.referrer || null : null,
          mctx: metaContext,
          meta_event_id: metaEventId,
          ...utmFields(),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        result?: LeakResult;
        emailed?: boolean;
      };

      if (res.ok && json.ok) {
        if (metaEventId) trackMeta("Lead", { content_name: REVENUE_LEAK_SLUG }, metaEventId);
        if (json.result) setServerResult(json.result);
        setEmailed(Boolean(json.emailed));
        setStatus("done");
      } else if (json.error === "invalid_email") {
        setStatus("error");
        setFieldError(true);
        setMessage("That email doesn't look right.");
      } else if (res.status === 429) {
        setStatus("error");
        setMessage("Too many attempts. Please try again in a few minutes.");
      } else {
        setStatus("error");
        setMessage("Something went wrong. Please try again.");
      }
    } catch {
      setStatus("error");
      setMessage("Network hiccup. Please try again.");
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Inputs */}
      <div className="min-w-0 lg:col-span-7">
        <div className="rounded-[24px] border border-line-strong bg-surface p-6 lg:p-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <NumberField
              id="leadsPerMonth"
              label={c.fields.leadsPerMonth.label}
              help={c.fields.leadsPerMonth.help}
              suffix={c.fields.leadsPerMonth.suffix}
              value={answers.leadsPerMonth}
              onChange={(v) => setNumber("leadsPerMonth", v)}
            />
            <NumberField
              id="dealValue"
              label={c.fields.dealValue.label}
              help={c.fields.dealValue.help}
              prefix={c.fields.dealValue.prefix}
              value={answers.dealValue}
              onChange={(v) => setNumber("dealValue", v)}
            />
            <NumberField
              id="closeRate"
              label={c.fields.closeRate.label}
              help={c.fields.closeRate.help}
              suffix={c.fields.closeRate.suffix}
              value={answers.closeRate}
              onChange={(v) => setNumber("closeRate", v)}
            />
            <NumberField
              id="missedCallsPerWeek"
              label={c.fields.missedCallsPerWeek.label}
              help={c.fields.missedCallsPerWeek.help}
              suffix={c.fields.missedCallsPerWeek.suffix}
              value={answers.missedCallsPerWeek}
              onChange={(v) => setNumber("missedCallsPerWeek", v)}
            />
            <SelectField
              id="replyBand"
              label={c.fields.replyBand.label}
              help={c.fields.replyBand.help}
              value={answers.replyBand}
              options={c.fields.replyBand.options}
              onChange={(v) => setAnswers((a) => ({ ...a, replyBand: v as ReplyBand }))}
              className="sm:col-span-2"
            />
            <SelectField
              id="followUpBand"
              label={c.fields.followUpBand.label}
              help={c.fields.followUpBand.help}
              value={answers.followUpBand}
              options={c.fields.followUpBand.options}
              onChange={(v) => setAnswers((a) => ({ ...a, followUpBand: v as FollowUpBand }))}
              className="sm:col-span-2"
            />
          </div>
        </div>

        {/* The breakdown, revealed in place the moment the form is submitted. */}
        {unlocked && (
          <div
            ref={breakdownRef}
            tabIndex={-1}
            className="mt-6 rounded-[24px] border border-line-strong bg-surface p-6 outline-none lg:p-8"
          >
            <h3 className="text-[17px] font-semibold leading-[1.35] tracking-[-0.01em] text-ink">
              {c.breakdown.heading}
            </h3>

            {tight ? (
              <p className={cn(homeType.body, "mt-4")}>{c.result.tightBody}</p>
            ) : (
              <dl className="mt-5 border-t border-line-strong">
                <LineItem
                  label={c.breakdown.slowReply.label}
                  body={c.breakdown.slowReply.body}
                  amount={result.slowReplyLoss}
                />
                <LineItem
                  label={c.breakdown.missedCalls.label}
                  body={c.breakdown.missedCalls.body}
                  amount={result.missedCallLoss}
                />
                <LineItem
                  label={c.breakdown.followUp.label}
                  body={c.breakdown.followUp.body}
                  amount={result.followUpLoss}
                />
              </dl>
            )}

            {/* One subgrid row for the labels and one for the figures, so the two figures share a baseline when a label wraps. */}
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2 border-t border-line-strong pt-5">
              <div className="row-span-2 grid min-w-0 grid-rows-subgrid">
                <dt className={homeType.factLabel}>{c.breakdown.rateNow}</dt>
                <dd className={cn(homeType.figure, "self-end text-[28px] text-ink-2")}>{normalized.closeRate}%</dd>
              </div>
              <div className="row-span-2 grid min-w-0 grid-rows-subgrid">
                <dt className={homeType.factLabel}>{c.breakdown.rateFixed}</dt>
                <dd className={cn(homeType.figure, "self-end text-[28px] text-ink")}>{result.recoveredCloseRate}%</dd>
              </div>
            </dl>

            {!tight && (
              <p className={cn(homeType.body, "mt-6")}>
                <span className="font-semibold tabular-nums text-ink">{result.extraDealsPerMonth}</span>{" "}
                {c.breakdown.extra}, and about{" "}
                <span className="font-semibold tabular-nums text-ink">{result.extraAppointmentsPerMonth}</span>{" "}
                {c.breakdown.appointments}.
              </p>
            )}

            <p className="mt-6 flex items-start gap-2.5 text-[14px] leading-[1.45] text-ink-3">
              <Check aria-hidden strokeWidth={2} className={cn(LINE_ICON, "text-ink-3")} />
              {emailed
                ? "A copy is on its way to your inbox."
                : "Saved. If the emailed copy does not arrive, this page has everything."}
            </p>
          </div>
        )}
      </div>

      {/* Result + gate */}
      <div className="min-w-0 lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <div className="relative overflow-hidden rounded-[24px] border border-line-strong bg-bg-2 p-6 lg:p-8">
            <p className={homeType.factLabel}>{c.result.label}</p>

            <p role="status" aria-live="polite" className="sr-only">
              {tight
                ? c.result.tightHeading
                : `You are leaking about ${formatDollars(result.monthlyLeak)} a month.`}
            </p>

            {tight ? (
              <>
                <p className="mt-3 text-[24px] font-bold leading-[1.1] tracking-[-0.03em] text-ink text-balance lg:text-[26px]">
                  {c.result.tightHeading}
                </p>
                <p className={cn(homeType.fine, "mt-3")}>{c.result.tightBody}</p>
              </>
            ) : (
              <>
                <p className="mt-3 text-[16px] leading-[1.4] text-ink-2">{c.result.heading}</p>
                {/* Any width of figure fits: a sum too long for one line breaks rather than overflow. */}
                <p className={cn(homeType.figure, "mt-2 text-[48px] text-ink [overflow-wrap:anywhere] lg:text-[56px]")}>
                  {formatDollars(result.monthlyLeak)}
                </p>
                <p className="mt-2 text-[15px] leading-[1.4] text-ink-3">{c.result.perMonth}</p>

                <p className="mt-5 flex items-start gap-2.5 text-[15px] leading-[1.45] text-ink-2 text-pretty">
                  <TrendingDown aria-hidden strokeWidth={2} className={cn(LINE_ICON, "mt-[3px] text-signal")} />
                  <span>
                    {c.result.annualPrefix}{" "}
                    <span className="font-semibold tabular-nums text-ink">{formatDollars(result.annualLeak)}</span>{" "}
                    {c.result.annualSuffix}
                  </span>
                </p>
              </>
            )}

            <div aria-hidden className="my-7 h-px w-full bg-line-strong" />

            {unlocked ? (
              <div>
                <p className="text-[17px] font-semibold leading-[1.35] tracking-[-0.01em] text-ink">{c.plan.panel}</p>
                <ButtonLink
                  href={c.plan.ctaHref}
                  size="lg"
                  icon="arrow"
                  track={{ event: "book_call_click", location: "calculator_result" }}
                  className="mt-5 w-full"
                >
                  {c.plan.cta}
                </ButtonLink>
                <p className="mt-4 text-[14px] leading-[1.45] text-ink-3 text-pretty">{c.plan.ctaNote}</p>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
                <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
                  <label>
                    Leave this empty
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" />
                  </label>
                </div>

                <div>
                  <h3 className="flex items-start gap-2.5 text-[17px] font-semibold leading-[1.35] tracking-[-0.01em] text-ink">
                    <Lock aria-hidden strokeWidth={2} className="mt-[3px] h-4 w-4 shrink-0 text-ink-3" />
                    {c.gate.heading}
                  </h3>
                  <p className={cn(homeType.fine, "mt-2")}>{c.gate.body}</p>
                </div>

                <Text id="leak-name" name="name" label={c.gate.nameLabel} autoComplete="given-name" />
                <Text
                  id="leak-company"
                  name="company"
                  label={c.gate.companyLabel}
                  autoComplete="organization"
                />
                <Text
                  id="leak-email"
                  name="email"
                  label={c.gate.emailLabel}
                  type="email"
                  autoComplete="email"
                  required
                  invalid={fieldError}
                />

                {/* The whole label is the target: 44px tall at the least, so the 16px box is easy to hit. */}
                <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1 text-[14px] leading-[1.45] text-ink-3">
                  <input
                    type="checkbox"
                    name="consent_marketing"
                    className="mt-[2px] h-4 w-4 shrink-0 cursor-pointer accent-[var(--color-ink)]"
                  />
                  {c.gate.consentLabel}
                </label>

                {/* Disabled only while sending: the loader and the label say so, so it keeps full strength. */}
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className={buttonClass("primary", "lg", "w-full disabled:cursor-progress disabled:opacity-100")}
                >
                  {status === "loading" ? (
                    <>
                      <BlackHole />
                      <span className={buttonLabelClass}>{c.gate.submitting}</span>
                    </>
                  ) : (
                    <>
                      <span className={buttonLabelClass}>{c.gate.submit}</span>
                      <ArrowRight
                        aria-hidden
                        strokeWidth={2}
                        className="h-4 w-4 shrink-0 transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-0.5"
                      />
                    </>
                  )}
                </button>

                {status === "error" ? (
                  <p id={ERROR_ID} role="alert" className="text-[15px] leading-[1.45] text-signal">
                    {message}
                  </p>
                ) : (
                  <p className="text-[14px] leading-[1.45] text-ink-3 text-pretty">{c.gate.fine}</p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** One line of the breakdown: the label and its amount on one baseline, the reason under the label. */
function LineItem({ label, body, amount }: { label: string; body: string; amount: number }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-6 border-b border-line py-4 last:border-b-0">
      <dt className="text-[16px] font-semibold leading-[1.35] text-ink">{label}</dt>
      <dd className={cn(homeType.figure, "col-start-2 row-start-1 text-[22px] text-ink lg:text-[24px]")}>
        {formatDollars(amount)}
      </dd>
      <dd className="col-start-1 mt-1 max-w-[52ch] text-[15px] leading-[1.45] text-ink-3 text-pretty">{body}</dd>
    </div>
  );
}

function NumberField({
  id,
  label,
  help,
  prefix,
  suffix,
  value,
  onChange,
}: {
  id: string;
  label: string;
  help: string;
  prefix?: string;
  suffix?: string;
  value: number;
  onChange: (v: string) => void;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={FIELD_LABEL}>
        {label}
      </label>
      {/* The ring goes around the whole box (prefix and suffix included), so the input draws none. */}
      <div
        className={cn(
          FIELD_BOX,
          "mt-2 flex items-center gap-2 bg-bg-2 px-3.5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus",
        )}
      >
        {prefix && <span className="text-[15px] text-ink-3">{prefix}</span>}
        <input
          id={id}
          inputMode="numeric"
          aria-describedby={`${id}-help`}
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-12 w-full min-w-0 bg-transparent text-base tabular-nums text-ink outline-none"
        />
        {suffix && <span className="shrink-0 text-[15px] text-ink-3">{suffix}</span>}
      </div>
      <p id={`${id}-help`} className={FIELD_HELP}>
        {help}
      </p>
    </div>
  );
}

function SelectField({
  id,
  label,
  help,
  value,
  options,
  onChange,
  className,
}: {
  id: string;
  label: string;
  help: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label htmlFor={id} className={FIELD_LABEL}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        aria-describedby={`${id}-help`}
        onChange={(e) => onChange(e.target.value)}
        className={cn(FIELD_BOX, "mt-2 cursor-pointer bg-bg-2 px-3.5 hover:border-ink/40")}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <p id={`${id}-help`} className={FIELD_HELP}>
        {help}
      </p>
    </div>
  );
}

function Text({
  id,
  name,
  label,
  type = "text",
  autoComplete,
  required,
  invalid,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  invalid?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className={FIELD_LABEL}>
        {label}
        {!required && <span className="ml-1.5 text-[14px] font-normal text-ink-3">optional</span>}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        aria-invalid={invalid}
        aria-describedby={invalid ? ERROR_ID : undefined}
        autoComplete={autoComplete}
        className={cn(
          FIELD_BOX,
          "mt-2 bg-surface px-3.5 placeholder:text-ink-3",
          invalid && "border-signal",
        )}
      />
    </div>
  );
}
