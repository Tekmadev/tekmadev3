"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CircleAlert } from "lucide-react";
import { business } from "@/config/site";
import { GROW_NEED_PARAM, GROW_WELCOME_PATH, growForm, growNeeds, isGrowNeed, revenueBands, type GrowPath } from "@/config/grow";
import { UTM_KEYS, getFirstTouch, getLastTouch } from "@/lib/attribution";
import { captureEvent } from "@/lib/analytics";
import { getMetaContextId, newEventId, trackMeta } from "@/lib/meta-pixel";
import { cn } from "@/lib/cn";
import { GROW_SESSION_KEY, type GrowSession } from "@/components/grow/session";
import { BlackHole } from "@/components/BlackHole";
import { buttonClass, buttonLabelClass } from "@/components/home/ui/button-styles";

type FieldError = "need" | "revenue_band" | "name" | "email" | "phone";
type Status = "idle" | "sending" | "error";

/**
 * Text inputs (Tekmadev 3.5, PHASE4_PLAN.md 3.5.1): 48px tall, the site's own
 * focus ring (no outline override), a signal border on a field with an error.
 */
const INPUT =
  "block min-h-12 w-full rounded-[12px] border border-line-strong bg-surface px-4 py-3 text-[16px] leading-[1.5] text-ink transition-colors duration-150 placeholder:text-ink-3 hover:border-ink/30 aria-[invalid=true]:border-signal";

/**
 * An answer row: the whole row is the radio's label, 48px or taller. The
 * chosen row takes a 2px ink edge (a 1px border and a 1px inset line, so the
 * row never changes size). Keyboard focus rings the row, not the 16px dot.
 */
const OPTION =
  "flex min-h-12 cursor-pointer items-center gap-3 rounded-[12px] border border-line-strong bg-surface px-4 py-3 text-[15px] leading-[1.4] text-ink-2 transition-colors duration-150 hover:border-ink/30 has-[:checked]:border-ink has-[:checked]:text-ink has-[:checked]:shadow-[inset_0_0_0_1px_var(--color-ink)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus";

const RADIO = "h-4 w-4 shrink-0 accent-[var(--color-ink)] focus-visible:outline-none";

const LABEL = "text-[14px] font-medium leading-[1.35] text-ink";
const HINT = "text-[14px] leading-[1.4] text-ink-3";

const MESSAGES: Record<FieldError, string> = growForm.messages;

const SERVER_FIELD: Record<string, FieldError> = {
  invalid_need: "need",
  invalid_band: "revenue_band",
  missing_name: "name",
  invalid_email: "email",
  invalid_phone: "phone",
};

/** The server-error lines name the phone number, so a lead who cannot get through can still call. */
const withPhone = (text: string) => text.replace("{phone}", business.phone.display);

/**
 * The /grow form. Two questions that decide which offer the welcome page
 * leads with, then who to call. Posts to /api/grow and moves on client-side,
 * so the Meta Lead event (same id as the server's, counted once) is not cut
 * off by a page load.
 *
 * Its mechanics are a contract (PHASE4_PLAN.md 1.3, 3.5.1): the field names,
 * the honeypot named `website`, the POST body, the session key, the welcome
 * routing and the events. Restyle and reword it freely; change none of those
 * without the API, the CRM outbox and the welcome page.
 */
export function GrowForm({ labelledBy }: { labelledBy?: string } = {}) {
  const router = useRouter();
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const [fieldError, setFieldError] = useState<FieldError | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    router.prefetch(GROW_WELCOME_PATH);
  }, [router]);

  // A link about one offer (/grow?need=website) arrives with that answer
  // picked. Read from the address after mount so the page stays static; the
  // radios are uncontrolled, so checking the input is all it takes.
  useEffect(() => {
    const need = new URLSearchParams(window.location.search).get(GROW_NEED_PARAM);
    if (!isGrowNeed(need)) return;
    const radio = formRef.current?.querySelector<HTMLInputElement>(`input[name="need"][value="${need}"]`);
    if (radio && !formRef.current?.querySelector('input[name="need"]:checked')) radio.checked = true;
  }, []);

  function fail(field: FieldError) {
    setStatus("error");
    setFieldError(field);
    setFormError(null);
    const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${field}"]`);
    el?.focus();
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const fd = new FormData(e.currentTarget);
    const value = (k: string) => String(fd.get(k) ?? "").trim();

    if (!value("need")) return fail("need");
    if (!value("revenue_band")) return fail("revenue_band");
    if (!value("name")) return fail("name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email"))) return fail("email");
    const digits = value("phone").replace(/\D/g, "").length;
    if (digits < 10 || digits > 15) return fail("phone");

    setStatus("sending");
    setFieldError(null);
    setFormError(null);

    // The ad that brought them now gets the credit; the first visit rides along.
    const touch = getLastTouch();
    const utm = Object.fromEntries(UTM_KEYS.map((k) => [k, touch?.[k] ?? null]));
    const metaContext = getMetaContextId();
    const metaEventId = metaContext ? newEventId("lead") : null;

    try {
      const res = await fetch("/api/grow", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          need: value("need"),
          revenue_band: value("revenue_band"),
          name: value("name"),
          email: value("email"),
          phone: value("phone"),
          business_name: value("business_name") || null,
          site_url: value("site_url") || null,
          message: value("message") || null,
          consent_marketing: fd.get("consent_marketing") === "on",
          website: value("website"),
          ...utm,
          click_id: touch?.clickId ?? null,
          referrer: touch?.referrer ?? externalReferrer(),
          path: window.location.pathname,
          first_touch: getFirstTouch(),
          mctx: metaContext,
          meta_event_id: metaEventId,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        path?: GrowPath;
        lead?: string;
        duplicate?: boolean;
      };

      if (res.ok && json.ok) {
        const path: GrowPath = json.path ?? "growth";
        try {
          const session: GrowSession = {
            name: value("name"),
            email: value("email"),
            lead: json.lead ?? null,
            path,
          };
          sessionStorage.setItem(GROW_SESSION_KEY, JSON.stringify(session));
        } catch {
          /* private mode: the welcome page works without it */
        }
        // A repeat of a submission the server already had is not a second lead.
        if (metaEventId && !json.duplicate) {
          trackMeta("Lead", { content_name: "grow", content_category: "lead_form" }, metaEventId);
        }
        captureEvent("lead", {
          form: "grow",
          need: value("need"),
          revenue_band: value("revenue_band"),
          ...(touch?.utm_source ? { utm_source: touch.utm_source } : {}),
          ...(touch?.utm_medium ? { utm_medium: touch.utm_medium } : {}),
          ...(touch?.utm_campaign ? { utm_campaign: touch.utm_campaign } : {}),
        });
        router.push(`${GROW_WELCOME_PATH}?for=${path}`);
        return;
      }

      const field = json.error ? SERVER_FIELD[json.error] : undefined;
      if (field) return fail(field);
      setStatus("error");
      setFormError(res.status === 429 ? withPhone(growForm.errors.tooMany) : withPhone(growForm.errors.generic));
    } catch {
      setStatus("error");
      setFormError(growForm.errors.network);
    }
  }

  const err = (f: FieldError) => (fieldError === f ? MESSAGES[f] : null);
  const describedBy = (f: FieldError) => (fieldError === f ? `${id}-${f}-error` : undefined);
  const sending = status === "sending";

  return (
    // method="post": if someone submits before the script has loaded, the browser
    // posts the fields in the body instead of putting them in the page address.
    // @container: the answer rows go two across only where both columns fit one line.
    <form
      ref={formRef}
      onSubmit={onSubmit}
      method="post"
      noValidate
      aria-labelledby={labelledBy}
      className="@container flex flex-col gap-8"
    >
      <fieldset aria-describedby={describedBy("need")}>
        <legend className={LABEL}>{growForm.needLegend}</legend>
        <div className="mt-3 grid gap-2">
          {growNeeds.map((n, i) => (
            <label key={n.value} className={OPTION}>
              <input
                type="radio"
                name="need"
                value={n.value}
                className={RADIO}
                data-field={i === 0 ? "need" : undefined}
                aria-invalid={fieldError === "need" || undefined}
                onChange={() => fieldError === "need" && setFieldError(null)}
              />
              {n.label}
            </label>
          ))}
        </div>
        <FieldMessage id={`${id}-need-error`} text={err("need")} className="mt-2" />
      </fieldset>

      <fieldset aria-describedby={describedBy("revenue_band")}>
        <legend className={LABEL}>{growForm.bandLegend}</legend>
        <div className="mt-3 grid grid-cols-1 gap-2 @xl:grid-cols-2">
          {revenueBands.map((b, i) => (
            <label key={b.value} className={cn(OPTION, "tabular-nums")}>
              <input
                type="radio"
                name="revenue_band"
                value={b.value}
                className={RADIO}
                data-field={i === 0 ? "revenue_band" : undefined}
                aria-invalid={fieldError === "revenue_band" || undefined}
                onChange={() => fieldError === "revenue_band" && setFieldError(null)}
              />
              {b.label}
            </label>
          ))}
        </div>
        <FieldMessage id={`${id}-revenue_band-error`} text={err("revenue_band")} className="mt-2" />
      </fieldset>

      <div className="grid grid-cols-1 gap-x-4 gap-y-5 @lg:grid-cols-2">
        <Field label={growForm.labels.name} htmlFor={`${id}-name`} error={err("name")} errorId={`${id}-name-error`}>
          <input
            id={`${id}-name`}
            name="name"
            autoComplete="name"
            maxLength={120}
            className={INPUT}
            data-field="name"
            aria-invalid={fieldError === "name" || undefined}
            aria-describedby={describedBy("name")}
          />
        </Field>
        <Field
          label={growForm.labels.business}
          hint={growForm.hints.business}
          hintId={`${id}-business-hint`}
          htmlFor={`${id}-business`}
        >
          <input
            id={`${id}-business`}
            name="business_name"
            autoComplete="organization"
            maxLength={200}
            className={INPUT}
            aria-describedby={`${id}-business-hint`}
          />
        </Field>
        <Field label={growForm.labels.email} htmlFor={`${id}-email`} error={err("email")} errorId={`${id}-email-error`}>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            className={INPUT}
            data-field="email"
            aria-invalid={fieldError === "email" || undefined}
            aria-describedby={describedBy("email")}
          />
        </Field>
        <Field label={growForm.labels.phone} htmlFor={`${id}-phone`} error={err("phone")} errorId={`${id}-phone-error`}>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            maxLength={40}
            className={cn(INPUT, "tabular-nums")}
            data-field="phone"
            aria-invalid={fieldError === "phone" || undefined}
            aria-describedby={describedBy("phone")}
          />
        </Field>
      </div>

      <Field label={growForm.labels.site} hint={growForm.hints.site} hintId={`${id}-site-hint`} htmlFor={`${id}-site`}>
        <input
          id={`${id}-site`}
          name="site_url"
          type="text"
          inputMode="url"
          autoComplete="url"
          maxLength={300}
          placeholder={growForm.sitePlaceholder}
          className={INPUT}
          aria-describedby={`${id}-site-hint`}
        />
      </Field>

      <Field
        label={growForm.labels.message}
        hint={growForm.hints.message}
        hintId={`${id}-message-hint`}
        htmlFor={`${id}-message`}
      >
        <textarea
          id={`${id}-message`}
          name="message"
          rows={3}
          maxLength={2000}
          className={cn(INPUT, "resize-y")}
          aria-describedby={`${id}-message-hint`}
        />
      </Field>

      {/* Honeypot. People never see it; bots fill it and get a polite nothing. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          {growForm.honeypot}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {/* The whole row is the checkbox's label: a 44px target around a 16px box. */}
      <label className="-my-2 flex min-h-11 cursor-pointer items-start gap-3 py-2 text-[15px] leading-[1.5] text-ink-2 text-pretty">
        <input
          type="checkbox"
          name="consent_marketing"
          className="mt-[3px] h-4 w-4 shrink-0 accent-[var(--color-ink)]"
        />
        <span>{growForm.consent}</span>
      </label>

      <div className="flex flex-col gap-4">
        {/* Full width. Sized by the form's own width, not the window's: where the form is narrow
            (phones, and the card beside the text from 1024) a little less side padding and 15px keep
            the label on one line from about 375px. Narrower than that it wraps in balanced lines and
            the pill grows instead of clipping. */}
        <button
          type="submit"
          disabled={sending}
          className={buttonClass(
            "primary",
            "lg",
            "h-auto min-h-14 w-full whitespace-normal px-5 py-3 text-center text-[15px] text-balance disabled:cursor-wait disabled:opacity-70 @md:px-7 @md:text-[16px]",
          )}
        >
          {sending ? (
            <>
              <BlackHole />
              <span className={buttonLabelClass}>{growForm.sending}</span>
            </>
          ) : (
            <SubmitLabel text={growForm.submit} />
          )}
        </button>
        {formError ? <ErrorLine text={formError} /> : null}
        <p className={cn(HINT, "text-pretty")}>
          {growForm.privacy}{" "}
          <a
            href="/privacy"
            className="text-gold-deep underline decoration-current/40 underline-offset-[3px] transition-colors duration-150 hover:text-ink hover:decoration-current dark:text-gold"
          >
            {growForm.privacyLink}
          </a>
          .
        </p>
      </div>
    </form>
  );
}

/**
 * The submit label with its arrow in the line, tied to the last word: where
 * the label wraps (a 360px phone), it stays one centred block with the arrow
 * after "it", never alone on a line or out at the pill's edge.
 */
function SubmitLabel({ text }: { text: string }) {
  const cut = text.lastIndexOf(" ");
  return (
    <span className={buttonLabelClass}>
      {text.slice(0, cut + 1)}
      <span className="whitespace-nowrap">
        {text.slice(cut + 1)}
        <ArrowRight
          aria-hidden
          strokeWidth={2}
          className="ml-2.5 inline-block h-4 w-4 align-[-0.2em] transition-transform duration-150 ease-out motion-safe:group-hover:translate-x-0.5"
        />
      </span>
    </span>
  );
}

/** The page that sent them here, unless it was one of ours (a reload, or the homepage). */
function externalReferrer(): string | null {
  const ref = document.referrer;
  return ref && !ref.startsWith(window.location.origin) ? ref : null;
}

function Field({
  label,
  hint,
  hintId,
  htmlFor,
  error,
  errorId,
  children,
}: {
  label: string;
  hint?: string;
  hintId?: string;
  htmlFor: string;
  error?: string | null;
  errorId?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className={LABEL}>
        {label}
      </label>
      {children}
      {hint && !error && (
        <span id={hintId} className={HINT}>
          {hint}
        </span>
      )}
      <FieldMessage id={errorId} text={error ?? null} />
    </div>
  );
}

function FieldMessage({ id, text, className }: { id?: string; text: string | null; className?: string }) {
  if (!text) return null;
  return <ErrorLine id={id} text={text} className={className} />;
}

/**
 * An error line, as the /webline checkout error sets it: the words in ink-2,
 * the signal colour on the icon only. Signal red as 14px text is under 4.5:1
 * on the dark card (4.37:1); the icon (3:1 needed) and the field's red border
 * still mark the error, and the words keep full contrast in both themes.
 */
function ErrorLine({ id, text, className }: { id?: string; text: string; className?: string }) {
  return (
    <p id={id} role="alert" className={cn("flex items-start gap-2 text-[14px] leading-[1.45] text-ink-2 text-pretty", className)}>
      <CircleAlert aria-hidden strokeWidth={2} className="mt-0.5 h-4 w-4 shrink-0 text-signal" />
      <span>{keepPhone(text)}</span>
    </p>
  );
}

/** The phone number in a line never breaks at one of its hyphens. */
function keepPhone(text: string): React.ReactNode {
  const phone = business.phone.display;
  const at = text.indexOf(phone);
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <span className="whitespace-nowrap tabular-nums">{phone}</span>
      {text.slice(at + phone.length)}
    </>
  );
}
