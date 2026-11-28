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
      later, on go-live day, in file-name order, and **before** deploying the
      3.5 code: the Phase 2 webhook writes the new order columns that
      `20261127000002_phase2_offers.sql` adds. Before applying that file, check
      the six templates it edits in Admin, Clients, Templates
      (`webline.welcome.care_plan` and the five website tasks
      `intake.brand_assets`, `intake.access_domain`, `build.website`,
      `review.website`, `go_live.publish`). If the code ever goes out first, a
      paid order is still saved, and the inbox shows "Database update missing"
      with what to copy back once the file is applied.
- [ ] **Counsel: Terms for the three new offers.** Sections for Webline Plus (a
      care level of Webline Care), the Review Magnet (made to order: refunds,
      defects, shipping) and the Pilot (scope, the 21 days, refunds, the credit
      toward Convert or Grow), and a Pilot agreement summary in
      `config/agreements.ts` (kind `other`). Then turn on the
      `pilot.welcome.sign_agreement` template in Admin, Clients, Templates.
      Keep Webline Plus, Review Magnet and Pilot paused until this is done.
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
      `docs/3.5/SERVICE_SHEET.md`, and what Webline Plus includes: "Everything
      in Webline Care, missed-call text-back, a review request after every job,
      monthly search upkeep".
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
- [ ] Confirm the Convert follow-up line, now "Follow-up until the lead books
      or says no". It replaces "12 automatic follow-ups" on `/start` and the
      portal Plans page. Confirm, or ask for a number back.
- [ ] Confirm Grow still includes email and SMS campaigns, payments and
      invoicing, and a dedicated strategist. They stay on `/start` and the
      portal Plans page, and on Convert's "Only on Grow" list, as before 3.5.
- [ ] Confirm what the Pilot includes, as written on `/start` and in its
      checklist (missed-call text-back, a reply to every new lead in under a
      minute, follow-up, online booking, a results call). Its internal admin
      go-live target is 7 days; clients never see it.
- [ ] Review Magnet shipping: shipping to Canada and the United States is
      included in the price (no shipping charge at checkout). Confirm, or ask
      for a shipping fee.
- [ ] Review Magnet tax: the Stripe product uses the tangible goods tax code
      `txcd_99999999`. Confirm with the accountant, including sales to the
      United States.
- [ ] Clients who bought Webline, Convert or Grow before 3.5 do not get the
      included Review Magnet task. Decide whether to send them one anyway.
- [ ] A client added in the admin with "No plan yet" now gets only the
      business profile task (the five website tasks are no longer universal).
      Confirm.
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
- [ ] For Webline Plus, Review Magnet and Pilot: set the price (Webline Plus
      monthly first charge after 30 days), then press Save. Save creates the
      live Stripe products and prices; the Webline Plus monthly product and
      the Webline Care description are kept in step on every Save.

## Things only you can do

- [ ] Stripe: press Save on Webline in Admin, Pricing (live and test mode) to
      push the new product description and the Webline Care description
      (Save keeps the care description in step since Phase 2, so it no longer
      needs a hand edit in the Stripe dashboard). Confirm the customer portal
      allows only cards.
- [ ] Admin, Test mode: Set up test catalog, then rehearse each new offer: buy
      the Pilot on `/start`, buy a Review Magnet from the Test mode page
      (quantity, shipping, review link), buy Webline and pick Webline Plus at
      the test client's care step. Check the order, the client and its
      checklist, and the notifications.
- [ ] After the rehearsal (and counsel): tick Purchasable on Pilot and Review
      Magnet, and "Offered at the care step" on Webline Plus.
- [ ] The Pilot credit toward Convert or Grow cannot be rehearsed in the
      sandbox. Watch the first real upgrade in Stripe: the coupon should sit on
      the Build & Install line only.
- [ ] Keep the two runbooks at hand: when a client asks to move from Webline
      Care to Webline Plus, or the inbox says "Pilot credit needs a look",
      follow `docs/3.5/PHASE2_DESIGN.md` sections 11.1 and 11.2. Two more inbox
      items need you by hand: "Two care plans running" (cancel one in Stripe
      and refund anything charged twice) and "Bought a second plan" (a Webline
      client bought the Pilot, or the reverse: no checklist was started, so set
      it up with them).
- [ ] Stripe, Settings, Customer emails: make sure receipts for successful
      payments are on. Review Magnet buyers get only Stripe's receipt. The
      account is shared with content.tekmadev.com, so check that site is fine
      with it.
- [ ] If a Stripe product named "Tekmadev Let's Talk" exists, rename it
      "Tekmadev Scale".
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
- [ ] A real photo of the Review Magnet (also for the Stripe product image
      later).
- [ ] Three more best builds for the portfolio row.
- [ ] The demo phone number, once the missed-call automation behind it is live.
