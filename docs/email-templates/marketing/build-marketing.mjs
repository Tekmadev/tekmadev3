// Generates Tekmadev's on-brand MARKETING email templates (the ones GHL sends).
// Run:  node docs/email-templates/marketing/build-marketing.mjs
// Output: one <name>.html per template + _preview-<name>.html + INDEX.md.
//
// These are separate from the Supabase AUTH emails in ../ (build.mjs). They share
// the same brand system but are wider, editorial, and carry first-party tracking:
//   - a 1x1 open pixel  -> /api/e/o?c=<campaignKey>
//   - every CTA wrapped -> /api/e/c?c=<campaignKey>&l=<label>&u=<destination>
// Register each campaign in the admin (/admin/email) with the SAME campaignKey so
// its opens and clicks roll up there. Edit copy/blocks below and re-run to rebuild.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const DIR = dirname(fileURLToPath(import.meta.url));

// Brand tokens (mirror of docs/email-templates/build.mjs + config/site.ts theme).
const C = {
  bg: "#efeae0",
  card: "#ffffff",
  ink: "#0d0c0a",
  ink2: "#2a2722",
  ink3: "#5a564d",
  ink4: "#8a857a",
  gold: "#a17a4f",
  goldDeep: "#7a5b3a",
  line: "#e7e1d5",
  soft: "#f5f2eb",
  goldTint: "#f4ebd6",
};
const FONT =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const MONO =
  "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";

const BUSINESS = {
  name: "Tekmadev",
  legalName: "Tekmadev Innovations Inc.",
  // www on purpose. The bare domain answers with a redirect to www, so every
  // link and the open pixel would take an extra hop, and some mail image proxies
  // do not follow redirects at all, which undercounts opens.
  site: "https://www.tekmadev.com",
  address: "40 Courtland Ave, Hamilton, Ontario L9B 1X6, Canada",
  // User-provided transparent logo, resized by Cloudinary (email clients cannot render SVG).
  logo: "https://res.cloudinary.com/dnly2ngqc/image/upload/f_png,w_200/v1756916099/TMD2_logo_tbg_1200_bxzkc8.png",
};

const SITE = BUSINESS.site;

// --- GHL merge fields / tracking (documented in INDEX.md) -------------------
// Set a default of "there" for first_name in GHL so an empty name still reads well.
const FNAME = "{{contact.first_name}}";
// GHL's own unsubscribe merge tag, which it interpolates on send. The tag is
// {{unsubscribe}}. GHL renders a tag it does not recognise as empty text and
// merge fields have no fallback value, so a near miss like {{unsubscribe_link}}
// ships a footer whose unsubscribe link points nowhere instead of failing loudly.
const UNSUB = "{{unsubscribe}}";

const openPixel = (c) => `${SITE}/api/e/o?c=${c}`;
const trackClick = (c, label, dest) =>
  `${SITE}/api/e/c?c=${c}&l=${label}&u=${encodeURIComponent(dest)}`;

// Common destinations.
const DEST = {
  book: `${SITE}/#book`,
  start: `${SITE}/start`,
  system: `${SITE}/#system`,
  proof: `${SITE}/#proof`,
  pricing: `${SITE}/#pricing`,
  guides: `${SITE}/guides`,
  // The lead page with "A new or better website" already picked. UTMs because
  // /grow credits the last touch, so the lead is attributed to this email. No
  // vendor names in them: recipients can read the address.
  growWebsite: `${SITE}/grow?need=website&utm_source=newsletter&utm_medium=email&utm_campaign=webline`,
};

// --- Content helpers (email-safe inline styles) -----------------------------
const eyebrow = (t) =>
  `<p style="margin:0 0 14px;font-family:${MONO};font-size:12px;font-weight:600;letter-spacing:2px;text-transform:uppercase;color:${C.gold};">${t}</p>`;

const p = (t) =>
  `<p style="margin:0 0 20px;font-family:${FONT};font-size:16px;line-height:1.65;color:${C.ink3};">${t}</p>`;

const lead = (t) =>
  `<p style="margin:0 0 24px;font-family:${FONT};font-size:18px;line-height:1.6;color:${C.ink2};">${t}</p>`;

const h2 = (t) =>
  `<h2 style="margin:32px 0 14px;font-family:${FONT};font-size:20px;font-weight:800;letter-spacing:-0.2px;line-height:1.3;color:${C.ink};">${t}</h2>`;

function button(label, href) {
  // Bulletproof-ish button. Outlook (Word engine) ignores padding on inline
  // anchors and border-radius, so the fill + padding live on the <td> via
  // mso-padding-alt (the anchor's own padding is zeroed for Outlook only). Other
  // clients get the rounded pill. Handles variable-length labels without VML.
  return `
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:14px 0 6px;">
                <tr>
                  <td align="center" bgcolor="${C.gold}" style="border-radius:999px;mso-padding-alt:15px 38px;">
                    <a href="${href}" target="_blank" style="display:inline-block;background:${C.gold};padding:15px 38px;mso-padding-alt:0;font-family:${FONT};font-size:15px;font-weight:700;line-height:1;color:#ffffff;text-decoration:none;border-radius:999px;">${label}</a>
                  </td>
                </tr>
              </table>`;
}

/** A gold-tinted callout box for one short line and its context. */
function callout(big, small) {
  return `
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 24px;">
                <tr>
                  <td style="background:${C.goldTint};border:1px solid ${C.line};border-radius:14px;padding:22px 24px;">
                    <p style="margin:0;font-family:${FONT};font-size:26px;font-weight:800;letter-spacing:-0.4px;color:${C.ink};">${big}</p>
                    <p style="margin:6px 0 0;font-family:${FONT};font-size:14px;line-height:1.5;color:${C.ink3};">${small}</p>
                  </td>
                </tr>
              </table>`;
}

/** Bold lead-in for a bullet or paragraph. */
const b = (t) => `<strong style="color:${C.ink};">${t}</strong>`;

/** A compact bullet list. */
function bullets(items) {
  const li = items
    .map(
      (t) =>
        `<tr><td valign="top" style="padding:0 10px 12px 0;font-family:${FONT};font-size:16px;line-height:1;color:${C.gold};">&bull;</td><td valign="top" style="padding:0 0 12px;font-family:${FONT};font-size:16px;line-height:1.55;color:${C.ink3};">${t}</td></tr>`,
    )
    .join("");
  return `
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px;">
                ${li}
              </table>`;
}

/** Vertical space, for text that follows a button. */
const gap = (px) =>
  `<div style="height:${px}px;line-height:${px}px;font-size:${px}px;">&nbsp;</div>`;

const divider = () =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-top:1px solid ${C.line};font-size:0;line-height:0;height:1px;">&nbsp;</td></tr></table>`;

/**
 * Full email document. `blocks` is an array of the helper strings above.
 * The card is fluid up to 600px so phones get the full width instead of a
 * shrunk or sideways-scrolling email. Outlook on Windows ignores max-width,
 * hence the fixed 600px table wrapped around it in [if mso] comments.
 */
function base({
  campaignKey,
  subject,
  preheader,
  eyebrowText,
  heading,
  blocks,
}) {
  const body = blocks.join("\n");
  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="color-scheme" content="light only">
  <meta name="supported-color-schemes" content="light only">
  <title>${subject}</title>
  <style>
    /* Phones: the card keeps its look with less side padding, so lines do not wrap every few words. */
    @media only screen and (max-width: 620px) {
      .tmd-card { padding: 32px 22px 30px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:${C.bg};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.bg};">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
          <tr>
            <td align="center" style="padding:6px 0 26px;">
              <img src="${BUSINESS.logo}" width="64" height="64" alt="${BUSINESS.name}" style="display:block;border:0;outline:none;text-decoration:none;width:64px;height:64px;">
            </td>
          </tr>
          <tr>
            <td class="tmd-card" style="background:${C.card};border:1px solid ${C.line};border-radius:18px;padding:44px 44px 40px;">
              ${eyebrow(eyebrowText)}
              <h1 style="margin:0 0 20px;font-family:${FONT};font-size:28px;font-weight:800;letter-spacing:-0.5px;line-height:1.2;color:${C.ink};">${heading}</h1>
              ${body}
            </td>
          </tr>
          <tr>
            <td style="padding:26px 12px 8px;text-align:center;font-family:${FONT};font-size:12px;line-height:1.7;color:${C.ink4};">
              <strong style="color:${C.ink3};">${BUSINESS.legalName}</strong><br>
              ${BUSINESS.address}<br>
              <a href="${SITE}" target="_blank" style="color:${C.gold};text-decoration:none;">tekmadev.com</a>
              &nbsp;&bull;&nbsp;
              <a href="${UNSUB}" target="_blank" style="color:${C.ink4};text-decoration:underline;">Unsubscribe</a>
              <br><br>
              You're receiving this because you subscribed at tekmadev.com.
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
        <img src="${openPixel(campaignKey)}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0;overflow:hidden;">
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// --- Templates --------------------------------------------------------------
// Tekmadev 3.5 copy rules (docs/3.5/PLAN.md section 3). Only the proof listed
// under "The only proof allowed" may appear, each result with its three facts
// (what we built, what the owner did, the relationship). No results guarantee
// in any wording, no payment plan, no delivery day count, no vendor names in
// the copy, no em dashes. A customer's result is a booking, the conversation
// with us is a call, and the booking button says "Book a call". The promo
// template (a free Build and Install plus a discount) was retired in 3.5: that
// offer is not made.
const templates = [
  {
    file: "welcome.html",
    key: "welcome",
    name: "Welcome email",
    subject: "Welcome to the Growth Memo",
    preheader:
      "Short, practical notes on getting found, answering every lead and booking more jobs.",
    eyebrowText: "The Growth Memo",
    heading: "You're in.",
    blocks: (k) => [
      lead(
        "Thanks for subscribing. You just joined the owners we build for: businesses where a customer books a job, a visit or a consultation.",
      ),
      p(
        "Here is what lands in your inbox once or twice a month: the plays we use to get a business found, reply to every lead in under a minute, and follow up until the customer books. Practical, and short.",
      ),
      callout(
        "More customers who are ready to book.",
        "Developers build it, run it and answer for the result. The same team runs its own repair shop on the same system.",
      ),
      p(
        "Want to see the system before the next memo? See how it works, or book a 30-minute call and we will show you where your leads are slipping away.",
      ),
      button(
        "See how the system works",
        trackClick(k, "welcome-system", DEST.system),
      ),
      p(`Talk soon,<br>The ${BUSINESS.name} team`),
    ],
  },
  {
    file: "newsletter.html",
    key: "newsletter",
    name: "Newsletter / broadcast",
    subject: "[Subject line goes here]",
    preheader:
      "[Preheader: one line that earns the open. Edit before sending.]",
    eyebrowText: "The Growth Memo",
    heading: "[Headline: the one idea of this issue]",
    blocks: (k) => [
      lead(
        `Hi ${FNAME}, [open with the hook. One or two sentences that make the reader feel the problem or the opportunity before you explain it.]`,
      ),
      p(
        "[Body: deliver the single most useful idea of the issue. Keep it concrete. Use only claims from the approved proof list (The only proof allowed, in docs/3.5/PLAN.md), and never invent a number.]",
      ),
      h2("[Optional section heading]"),
      p(
        "[More detail, a short story, or a step-by-step. This template is reusable: keep this structure, swap the copy each send.]",
      ),
      callout(
        "[Approved proof line only, from The only proof allowed in docs/3.5/PLAN.md]",
        "[What we built, what the owner did, the relationship.]",
      ),
      p("[Close with the single action you want them to take.]"),
      button("[Call to action]", trackClick(k, "newsletter-cta", DEST.book)),
    ],
  },
  {
    file: "nurture-1.html",
    key: "nurture-1",
    name: "Nurture 1 of 3 (the problem)",
    subject: "The most expensive number in your business",
    preheader:
      "It is the number of leads that reach out and never hear back in time.",
    eyebrowText: "Nurture · 1 of 3",
    heading: "Your leads are leaking. Here is where.",
    blocks: (k) => [
      lead(
        `Hi ${FNAME}, most service businesses lose more work to slow follow-up than they realize.`,
      ),
      p(
        "A prospect fills out your form or calls after hours. Five minutes pass, then an hour, then a day. By the time someone replies, they have already booked with whoever answered first. The lead was never bad. The response was just too slow.",
      ),
      bullets([
        "When a lead waits, they keep looking. The business that answers first usually gets the job.",
        "A call you miss after hours can become a job for a competitor.",
      ]),
      p(
        "This is the leak we plug first: a system that answers every inquiry the moment it lands and follows up until it books.",
      ),
      p(
        "Tomorrow, I will show you exactly how that system is built. For now, if you want to see where your own pipeline leaks, book a 30-minute call and we will map it with you.",
      ),
      button("Book a call", trackClick(k, "nurture1-book", DEST.book)),
    ],
  },
  {
    file: "nurture-2.html",
    key: "nurture-2",
    name: "Nurture 2 of 3 (the system)",
    subject: "How every lead gets answered and booked",
    preheader:
      "The four pieces that answer every lead and turn it into a booking.",
    eyebrowText: "Nurture · 2 of 3",
    heading: "The system, in four moves.",
    blocks: (k) => [
      lead(`Hi ${FNAME}, yesterday we named the leak. Today, the fix.`),
      p(
        "Here is the system we install, end to end. It runs whether you are on a job, asleep, or on vacation.",
      ),
      h2("1. Reply in under a minute"),
      p(
        "An AI receptionist answers every call and message around the clock, trained on your business. Every new lead gets a reply in under a minute.",
      ),
      h2("2. Follow up until they book"),
      p(
        "A follow-up sequence, written for your industry, works every lead until they book or say no.",
      ),
      h2("3. Book straight to your calendar"),
      p(
        "The customer picks a time and the booking lands on your calendar, with the context you need for the job.",
      ),
      h2("4. Tune weekly"),
      p(
        "We watch the dashboard every day and tighten the scripts every week.",
      ),
      callout(
        "Built around your business.",
        "Every system is set up for how your business already runs, then we run it for you.",
      ),
      button(
        "See the full system",
        trackClick(k, "nurture2-system", DEST.system),
      ),
    ],
  },
  {
    file: "nurture-3.html",
    key: "nurture-3",
    name: "Nurture 3 of 3 (the proof and the next step)",
    // No number in the subject: a result always travels with its three facts,
    // and a subject line has no room for them.
    subject: "What it looks like when the phone starts ringing",
    preheader: "What we built, what the owners did, and how to start.",
    eyebrowText: "Nurture · 3 of 3",
    heading: "Here is what we have built, and what happened.",
    blocks: (k) => [
      lead(
        `Hi ${FNAME}, you have seen the leak and the system. Here is what happened for three businesses we built for.`,
      ),
      p(
        "Fixible is our own phone and device repair shop in Hamilton. It gets calls every day with $0 in ads, through Google and AI search. Customers say ChatGPT and Gemini sent them. We built the website and the search work. No ads, ever.",
      ),
      bullets([
        // Owner decisions 2026-11-29: KeyFoby is a client, and we helped build his ads while he ran them.
        "KeyFoby, a mobile car locksmith in Hamilton and a client, went from 2 or 3 leads a week, from Facebook Marketplace, to more than 50 a week. We built the website and its search rankings, and helped build his ads. He ran the ads himself.",
        "Stoneworks Interlock, a client: revenue went from $8K to $31K a month in 5 months. We built the site. The owner ran his own ads to it.",
        "Founded in 2019. 20+ websites and systems built since 2019.",
      ]),
      callout(
        "Month to month.",
        "Either side can end it with 30 days' written notice. You keep your domain, your website content, your ad accounts and your customer data.",
      ),
      p(
        "If your business could carry more work, the next step is a 30-minute call. We map where leads slip away, show you the system, and tell you straight whether it is a fit.",
      ),
      button("Book a call", trackClick(k, "nurture3-book", DEST.book)),
    ],
  },
  {
    file: "reengage.html",
    key: "reengage",
    name: "Re-engagement / win-back",
    subject: "Still want the growth plays?",
    preheader: "A quick check-in. Stay on the list, or step off, your call.",
    eyebrowText: "Quick check-in",
    heading: "Are we still useful?",
    blocks: (k) => [
      lead(
        `Hi ${FNAME}, it has been a while since you opened one of these, so a fair question: is the Growth Memo still worth your inbox?`,
      ),
      p(
        "If yes, here is what is new. We build websites that get found on Google and AI search, and the system that answers every call and message, books the job and asks for the review.",
      ),
      callout(
        "One 30-minute call.",
        "We look at where your leads slip away and show you the fix.",
      ),
      button(
        "Show me what's new",
        trackClick(k, "reengage-system", DEST.system),
      ),
      p(
        `If it is not for you, no hard feelings. You can <a href="${UNSUB}" target="_blank" style="color:${C.gold};text-decoration:underline;">step off the list here</a> and we will stop emailing. Either way, thanks for being here.`,
      ),
    ],
  },
  {
    // Every fact here is on /webline (config/webline.ts) or the Fixible case
    // study (config/case-studies.ts). Delivery is never a number of days. The
    // line is "Live as soon as your onboarding is finished" (docs/3.5/PLAN.md
    // 3.3) until owner decisions D1 and D2. That reverses the earlier rule
    // (2026-09-29) that said delivery only in words of speed. Fixible is said
    // plainly to be our own repair shop, which reverses the earlier rule that
    // hid it. No price on purpose: it lives in the products table and can
    // change after this HTML is pasted into the CRM.
    file: "webline.html",
    key: "webline",
    name: "Webline (for a website that brings no customers)",
    subject: "Would you hire you from your website?",
    preheader:
      "Nobody calls to say they picked someone else. Here is a one-minute test.",
    eyebrowText: "One-minute website test",
    heading: "Nobody calls to tell you they picked someone else.",
    blocks: (k) => [
      lead(
        `Hi ${FNAME}, here is how a job gets lost without you ever knowing. Someone hears your name, looks you up on their phone, and gives your website a few seconds.`,
      ),
      p(
        "If it looks dated, loads slowly or makes them hunt for your number, they tap back and call the next name on the list. You never hear about it. It just shows up as a slow month.",
      ),
      h2("Try this right now"),
      p(
        "Open your website on your phone and pretend you have never heard of your business.",
      ),
      bullets([
        "Can you tell what you do, and where, in the first five seconds?",
        "Can you call or book with one tap?",
        "Does it look better than the competitor you lose jobs to?",
        "Search Google for what you do and your city. Are you on page one?",
        "Ask ChatGPT to recommend a business like yours in your city. Are you in the answer?",
      ]),
      p(
        b(
          "If you hesitated on even one, your website is sending customers to someone else.",
        ),
      ),
      h2("Fixing it is easier than you think"),
      p(
        "That is what Webline is for. No big quote, no months of meetings, and you do not write a word.",
      ),
      bullets([
        `${b("Designed for you.")} A custom design for your business.`,
        `${b("Written for you.")} Every page, from one 15-minute form.`,
        `${b("Built to be found.")} On Google, and in answers from AI tools like ChatGPT.`,
        `${b("Built to bring in work.")} One tap to call, a booking link, and a contact form straight to your inbox.`,
        `${b("Live as soon as your onboarding is finished.")} Launched on your domain, then hosted and looked after by us.`,
      ]),
      p(
        "We did it for Fixible, our own phone and device repair shop in Hamilton. It gets calls every day with $0 in ads, through Google and AI search. Customers say ChatGPT and Gemini sent them.",
      ),
      callout(
        "Approve the design concept, or get a full refund.",
        "You see your homepage design concept first. If you do not want to go ahead after one free revision round, you get a full refund of the build fee.",
      ),
      p(
        "The next step is easy. Answer a few quick questions and pick a time for a free 30-minute call. We look at your current site before we talk, so the answers are specific to you.",
      ),
      button("Book a call", trackClick(k, "webline-grow", DEST.growWebsite)),
      gap(12),
      p(
        "Rather not click? Reply with your website address and I will tell you the first thing I would fix.",
      ),
      p(`Talk soon,<br>${b("Shajeed I.")}<br>Founder, ${BUSINESS.name}`),
      p(
        `${b("P.S.")} Every week the old site stays up, it keeps sending customers to someone else. The sooner the new one is live, the sooner it sends them to you.`,
      ),
    ],
  },
];

// Short "when to send this" note for the admin organizer, keyed by campaign key.
const USE_WHEN = {
  welcome:
    "Paste into the CRM as the automation that runs when someone subscribes from the site footer. This app does not send it: confirm that automation exists.",
  newsletter:
    "Reusable broadcast. Duplicate it each send and swap the copy blocks. Use only the approved proof (The only proof allowed, in docs/3.5/PLAN.md).",
  "nurture-1": "Step 1 of the 3-part lead nurture sequence (name the problem).",
  "nurture-2": "Step 2, about a day later (show the system).",
  "nurture-3": "Step 3, about two days later (the proof and the next step).",
  reengage: "Win-back for subscribers who have gone quiet.",
  webline:
    "Pitch for owners whose website is old or brings no customers. Send to subscribers only (the tmd-newsletter tag). The button opens /grow with the website answer already picked; replies with a site address need a personal answer.",
};

// --- Emit -------------------------------------------------------------------
const generated = [];

for (const t of templates) {
  const html = base({
    campaignKey: t.key,
    subject: t.subject,
    preheader: t.preheader,
    eyebrowText: t.eyebrowText,
    heading: t.heading,
    blocks: t.blocks(t.key),
  });
  writeFileSync(join(DIR, t.file), html, "utf8");

  // Sample-filled preview: merge fields resolved so it renders like a real send.
  const preview = html
    .replaceAll(FNAME, "Sam")
    .replaceAll(UNSUB, "#unsubscribe");
  writeFileSync(join(DIR, `_preview-${t.file}`), preview, "utf8");

  generated.push({
    key: t.key,
    file: t.file,
    name: t.name,
    subject: t.subject,
    useWhen: USE_WHEN[t.key] || "",
    html, // GHL-ready: keeps {{merge fields}} and tracking URLs intact
    previewHtml: preview, // sample-filled, for the in-admin iframe preview
  });
}

// Bundled TS module so the admin can import the templates (loose docs/*.html
// files are NOT traced into the Vercel serverless function, so importing is the
// only production-safe way to read them). Regenerated on every build run.
const generatedTs =
  "// AUTO-GENERATED by docs/email-templates/marketing/build-marketing.mjs\n" +
  "// Do not edit by hand. Edit the templates in build-marketing.mjs and re-run:\n" +
  "//   node docs/email-templates/marketing/build-marketing.mjs\n\n" +
  "export type MarketingEmailTemplate = {\n" +
  "  key: string;\n" +
  "  file: string;\n" +
  "  name: string;\n" +
  "  subject: string;\n" +
  "  useWhen: string;\n" +
  "  html: string;\n" +
  "  previewHtml: string;\n" +
  "};\n\n" +
  "export const marketingEmailTemplates: MarketingEmailTemplate[] = " +
  JSON.stringify(generated, null, 2) +
  ";\n";

writeFileSync(
  join(DIR, "..", "..", "..", "lib", "email-templates.generated.ts"),
  generatedTs,
  "utf8",
);

const index =
  "# Tekmadev marketing email templates\n\n" +
  "On-brand marketing emails that **GHL sends**. Each carries first-party tracking: a 1x1 open pixel and CTA links that route through `www.tekmadev.com/api/e/*`, so opens and clicks show up in the admin at **/admin/email** (owned by you, independent of GHL's own stats).\n\n" +
  "Generated by `build-marketing.mjs`. Edit the copy/blocks there and re-run `node docs/email-templates/marketing/build-marketing.mjs` to rebuild all of them.\n\n" +
  "## Templates\n\n" +
  "| Template | Campaign key | Subject |\n|---|---|---|\n" +
  templates
    .map((t) => `| \`${t.file}\` | \`${t.key}\` | ${t.subject} |`)
    .join("\n") +
  "\n\n" +
  "`_preview-<name>.html` files are sample-filled (merge fields resolved) for visual review only. Do not paste those into GHL.\n\n" +
  "## How to use each one in GHL\n\n" +
  "1. In GHL, create the email and paste the template HTML into a **Custom HTML / code** block (source view).\n" +
  "2. Set the **Subject** (see table). The first line of hidden preheader text is at the top of the `<body>`.\n" +
  "3. In the Tekmadev admin, go to **/admin/email > New campaign** and add a campaign with the **same campaign key** as the template. Opens and clicks then roll up under it.\n\n" +
  "## Personalization\n\n" +
  'Templates greet with `{{contact.first_name}}`. In GHL, set a **default/fallback value of `there`** for that field so an empty name still reads well ("You\'re in, there.").\n\n' +
  "## Unsubscribe\n\n" +
  "The footer's unsubscribe link is GHL's own merge tag, `" +
  UNSUB +
  "`, which GHL fills in on send. Leave **Include Unsubscribe Link** on in the sending settings: the `List-Unsubscribe` header is an RFC requirement GHL always adds, so GHL's unsubscribe route is live whether the footer link is or not, and switching it off only costs you the visible link. Confirm the tag resolves to a real link in a test send before the first campaign.\n\n" +
  "## Tracking (how it works)\n\n" +
  "- **Opens**: the pixel `" +
  SITE +
  "/api/e/o?c=<key>` logs an open when the email is viewed.\n" +
  "- **Clicks**: each CTA points to `" +
  SITE +
  "/api/e/c?c=<key>&l=<label>&u=<destination>`, which logs the click and forwards to the destination (destinations are host-allowlisted, so the link can't be abused as an open redirect).\n" +
  "- **Per-recipient (advanced, optional)**: both URLs accept an extra `&s=<id>` for per-subscriber attribution. It resolves only if `<id>` is a Tekmadev subscriber `public_id`, so it requires syncing that id into GHL as a custom field first. Without it, tracking is accurate at the campaign level.\n";

writeFileSync(join(DIR, "INDEX.md"), index, "utf8");

console.log(
  `Wrote ${templates.length} marketing templates + previews + INDEX.md to ${DIR}`,
);
