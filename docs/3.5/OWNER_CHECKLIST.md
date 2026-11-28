# Tekmadev 3.5: owner checklist

Everything only the owner can decide, do or supply. Kept current through the
release; Phase 8 finishes it. Section numbers refer to
`TEKMADEV_3_5_MASTER_PROMPT.md` (the spec) and `docs/3.5/PLAN.md` (the plan).

## Before 3.5 goes live (blocking)

- [ ] **D7. Pick the go-live day.** In one commit, set `termsLastUpdated` in
      `config/site.ts` (YYYY-MM-DD) and `guaranteeClosedOn` in `config/legal.ts`
      (long form, for example "December 1, 2026") to that day, then delete the
      release guard under `guaranteeClosedOn`. Until both are set, a production
      build fails on purpose and Vercel keeps serving the current site.
- [ ] **Counsel review of the Terms.** Every change, with old and new text and
      the open questions, is in `docs/3.5/LEGAL_CHANGES.md`. Start with the
      Section 4 grandfather clause.
- [ ] **Disable Klarna, Afterpay and Affirm in Stripe** (Settings, Payment
      methods, every payment method configuration on the live account). The
      live account is shared with content.tekmadev.com, so check that site
      first. The code already restricts this site's checkouts to card.
- [ ] **Apply the migrations** in `supabase/migrations/` dated 2026-11-27 or
      later, on go-live day, in file-name order.
- [ ] **Pause or replace every running ad** that mentions payment plans, the
      old guarantee, "Ready before you are" or "Recommended by AI", including
      any using the old `docs/ads/webline-ad-v2.png`.

## Decisions

- [ ] **D1. Go-live wording.** A day count measured from the end of onboarding
      (the prototype shows "within 3 days" for Webline), or the fallback with no
      number. The site uses the fallback, "Live as soon as your onboarding is
      finished", until you decide.
- [ ] **D2.** Whether to print "live on the date we agree, or your first month
      is free". Not printed until you decide.
- [ ] **D3. Confirm the Webline Plus setup fee and the standalone prices** in
      `docs/3.5/SERVICE_SHEET.md`.
- [ ] **D4. Clients who already hold the 30-bookings guarantee.** The code
      honours it for them (portal tracker, billing row, notifications), and a
      plan change no longer clears it. List the clients with
      `guarantee_eligible = true` and decide per client. Honour by hand any open
      quote sent from the old `/start`, which showed the guarantee badge.
- [ ] **D5.** The 1.5% monthly late-payment interest in Terms section 5: keep
      it, or replace it with a flat late fee.
- [ ] **D6. Fixible.** Does it belong to Tekmadev Innovations Inc. or to you
      personally? If the company owns it, set `about.ownedByCompany` to `true`
      in `config/case-studies.ts`. Confirm the wording used everywhere: "Our own
      repair shop", "We built the website and the search work", "No ads, ever".
      The case study no longer says "opened in 2024" or "more than a decade of
      repair experience"; confirm them if you want them back.
- [ ] **D8.** French, the United States and Europe as served markets (JSON-LD
      and llms.txt), and the "100% Canadian owned and operated" badge.
- [ ] Confirm the Convert plan's "12 automatic follow-ups". Still shown on
      `/start` and the portal Plans page.
- [ ] Confirm the footer line "Built · Installed · Running", or use "We build
      it, we run it, and we answer for the result."
- [ ] Confirm whether you sell organic social media management. The guides no
      longer offer it.
- [ ] Decide whether to add an ESLint config. `npm run lint` calls `next lint`,
      which Next 16 removed.

## Prices to set in Admin, Pricing

Live prices are never in code. Set these after the migrations are applied.

- [ ] Convert: $2,997 setup plus $997 a month (live today: $2,997 plus $847).
- [ ] Grow: $4,997 setup plus $2,497 a month (live today: $4,997 plus $1,497).
- [ ] Pilot: $1,497 once.
- [ ] Webline Plus: $297 a month, with the setup you confirm in D3 (proposed
      $497).
- [ ] Review Magnet: $197 each.
- [ ] Webline stays $997 once plus Webline Care at $77 a month. Leave every
      compare-at price empty.

## Things only you can do

- [ ] Stripe: press Save on Webline in Admin, Pricing (live and test mode) to
      push the new product description. Edit the Webline Care product
      description in the Stripe dashboard. Confirm the customer portal allows
      only cards.
- [ ] CRM: paste the regenerated marketing templates (welcome, newsletter,
      nurture-1, nurture-2, nurture-3, reengage, webline) from
      `docs/email-templates/marketing/<name>.html`, never the `_preview-`
      files. Pause or delete the promo email and any automation that sends it.
      Confirm whether an automation sends the welcome email to footer
      subscribers.
- [ ] Auth provider: paste `docs/email-templates/auth/confirm-signup.html` and
      `invite.html`.
- [ ] Re-read every live blog post against spec section 6 (the grep gate cannot
      read the database).
- [ ] After deploy, re-scrape the homepage, `/webline` and the Fixible case
      study in the Meta, LinkedIn and X sharing tools. Check `/llms.txt` an hour
      later (it is cached).
- [ ] Have a process ready to move a cancelled Webline Care site to hosting in
      the client's name. The site now tells clients to ask.
- [ ] Before release, look for open client agreement rows at version
      2026-10-06 and decide whether to void them.
- [ ] Email active clients that the Terms changed.
- [ ] Paste the "Prompt for the Tekmadev Admin app" from each phase report into
      the Admin app session.
- [ ] Keep a written note of the customers who said ChatGPT or Gemini sent them
      to Fixible. The claim rests on it.
- [ ] Decide whether to delete the unused logos in
      `public/images/trust-logos/` (Costco, Petro-Canada, Firebase and others).
- [ ] Provide a Google Places API key (Phase 5).
- [ ] Provide the Google Tag Manager container id and create the GA4 and Google
      Ads tags inside it (Phase 6).
- [ ] Confirm the Meta pixel id, Conversions API token and ads-read token in
      Vercel are current (Phase 6).
- [ ] Set the Meta and Google ad accounts to the America/Toronto time zone.
- [ ] Optional: Google Ads API credentials, if spend should be pulled
      automatically.
- [ ] Review the updated cookie banner, cookie policy and privacy wording that
      will name Google (Phase 6).

## Assets to supply

- [ ] `tekmadev-3.5-homepage-reference.html`, copied into `docs/3.5/`. Phase 3
      needs it.
- [ ] KeyFoby video testimonial, and a dated screenshot of his review count.
- [ ] Stoneworks owner quote.
- [ ] Founders photo and the co-founder's name.
- [ ] A real photo of the Review Magnet.
- [ ] Three more best builds for the portfolio row.
- [ ] The demo phone number, once the missed-call automation behind it is live.
