# Tekmadev 3.5: owner checklist

Everything only the owner can decide, do or supply. Kept current through the
release; Phase 8 finishes it. Section numbers refer to
`TEKMADEV_3_5_MASTER_PROMPT.md` (the spec) and `docs/3.5/PLAN.md` (the plan).

## Going live with Phases 1 to 4

Phases 1 to 4 went live together on 2026-12-03, before Phase 5: steps 1 to
11 are done (step 3 only in part: the KeyFoby review numbers are switched off
until the dated screenshot is on file). Steps 12 to 15 remain for you. Work down this list in order. "You" is the owner; "the release
lead" is the Claude Code session that runs the release. Each step names the
item further down that holds the details; this list only puts them in order.
Everything not named here (D1 to D3, D5, D6, D8, photos, quotes, the loader
decision) can wait: the site is truthful without it.

**Weeks or days before**

1. **Commit Phase 4.** Done 2026-11-30 by the release lead, on `release/3.5`,
   nothing pushed. Your three files (`TEKMADEV_3_5_MASTER_PROMPT.md`,
   `docs/3.5/tekmadev-3.5-homepage-reference.html`, `docs/3.5/grm-keyfoby.jpg`)
   are never committed.
2. **Counsel.** Who: you and your lawyer. Where: `docs/3.5/LEGAL_CHANGES.md`.
   Go-live waits for the Terms review and the KeyFoby disclosure question
   (both under "Before 3.5 goes live" and "Counsel") and the included Review
   Magnet in Terms 5A (Phase 4). The Terms for Webline Plus, Review Magnet and
   Pilot do not hold up go-live; they only keep those three paused.
3. **Proof on file.** Who: you. The dated screenshot of KeyFoby's Google review
   count (blocking, below): without it, tell the release lead and the review
   numbers come out of `config/home.ts` and `config/case-studies.ts` first.
   Also keep the Stoneworks revenue evidence (Phase 4, "Stoneworks case
   study") and the note of Fixible customers who named ChatGPT or Gemini
   ("Things only you can do"). The one published blog post was checked; re-read
   any post published since.
4. **Existing clients.** Who: you. Where: Admin, Clients. Decide D4 (clients
   who hold the old guarantee) and the open agreement rows at version
   2026-10-06 ("Things only you can do"), because the new Terms date in step 5
   becomes the agreement version clients accept from then on.
5. **Pick the go-live day and set the Terms dates (D7).** Who: you pick the
   day; the release lead makes one commit on `release/3.5`. Where:
   `config/site.ts`, `business.legalDates.termsLastUpdated`, from
   `"2026-10-06"` to the day as YYYY-MM-DD; and `config/legal.ts`,
   `guaranteeClosedOn`, from `"[RETIREMENT DATE]"` to the same day in long
   form (for example "December 8, 2026"); then delete the release guard block
   under `guaranteeClosedOn`. Until both values change, every production build
   stops with "config/legal: set guaranteeClosedOn ... (owner decision D7)" and
   Vercel keeps serving the current site; preview builds still build and show
   "[RETIREMENT DATE]" in Terms section 4. Optional, same commit: move the
   KeyFoby and Stoneworks case study dates to the day (Phase 4, "Case study
   dates").
6. **Stripe dashboard.** Who: you. Where: the live Stripe account (shared with
   content.tekmadev.com, so check that site first), then test mode. Turn off
   Klarna, Afterpay and Affirm in every payment method configuration
   (blocking, below; the code already asks for card only). Customer portal:
   cards only. Customer emails: receipts on. Rename "Tekmadev Let's Talk" to
   "Tekmadev Scale" if it exists ("Things only you can do"). Leave the sales
   tax switch in Admin, Pricing off unless your accountant has confirmed a
   GST/HST registration (an RT account); 3.5 does not change it.
7. **Ads and DMs, now.** Who: you. Where: the Meta and Google ad accounts and
   the DM campaign. Pause or replace anything that mentions payment plans, the
   old guarantee, "Ready before you are" or "Recommended by AI", or uses the old
   `docs/ads/webline-ad-v2.png` (blocking, below). Check the Webline ads and DMs
   against the new `/webline` (Phase 4, "Webline ads and DMs").

**Pull request and preview**

8. **Push and open a pull request.** Who: you, or the release lead when you
   say so. Where: GitHub. Push `release/3.5` and open a pull request into
   `main`. Vercel builds a preview of it. Do not merge yet. Leave the old pull
   request #1 (`legal-hardening`, June 2026, still open) unmerged: it predates
   3.5 and edits the same legal text, so anything you still want from it goes
   through counsel on a new branch after 3.5.
9. **Check the preview.** Who: you. Where: the preview link Vercel posts on the
   pull request, on a phone and a laptop, light and dark. Dashed boxes with
   bracket text ("[OWNER QUOTE, in his words]", "[BEST BUILD 3]" and the two
   "[WHAT THE ... SITE INCLUDES ...]") show on previews only, never in
   production. Do not buy anything or submit a form on the preview: it may use
   the live Stripe keys and the production database (rehearse purchases in
   Admin, Test mode instead). Click through:
   - `/` and `/for/clinics`: the demo plays, the three result titles open
     their case studies, the Webline price reads CAD, "Book a call" reaches
     the calendar.
   - `/webline`: price and care line in CAD, "What you get" lists 1 Review
     Magnet, the refund answer in the FAQ, the buy bar on a phone.
   - `/about`, `/case-studies`, `/case-studies/keyfoby`,
     `/case-studies/fixible`, `/case-studies/stoneworks`.
   - `/grow`, `/grow/welcome`, `/tools`, `/tools/revenue-leak-calculator`.
   - `/start` (Convert and Grow prices come from Admin, Pricing), `/terms`
     (section 4 and "Last updated" show the go-live day once step 5 is in),
     `/privacy`, `/guides`, `/blog`, and a broken address such as
     `/case-studies/nope` (the 404 page).
   - `/llms.txt`, `/sitemap.xml`, and the share cards `/opengraph-image`,
     `/webline/opengraph-image`, `/case-studies/keyfoby/opengraph-image`.
   While there, approve or change the wording and design items under Phase 3
   and Phase 4, including "Read the KeyFoby and Stoneworks case studies in
   full". Changes go to the release lead before the merge.

**Go-live day**

10. **Apply the two migrations, before the merge.** Who: you. Where: the
    production Supabase project, SQL editor. Check the six templates first
    (blocking, below), then run
    `supabase/migrations/20261127000001_retire_guarantee_copy.sql`, then
    `20261127000002_phase2_offers.sql`. The 3.5 webhook writes the order
    columns the second one adds; the three products it adds start paused.
11. **Merge the pull request.** Who: you. Where: GitHub, then the Vercel
    dashboard. Vercel deploys `main` to www.tekmadev.com. If the build stops
    on the D7 message, step 5 is missing and the current site stays up.

**After the deploy, the same day**

12. **Check production.** Who: you. Where: www.tekmadev.com in a private
    window. The click list from step 9, plus: no dashed bracket boxes anywhere
    (View Source, search `data-placeholder`: nothing); `/terms` shows the
    go-live day; `/start` and `/grow` still carry `noindex` in View Source;
    `/llms.txt` may show the old file for up to an hour. In Vercel, the
    deployment's logs show no errors.
13. **Admin, Pricing.** Who: you. Where: Admin, Pricing, live then test mode.
    Press Save on Webline so Stripe gets the description with "1 Review Magnet
    included" ("Things only you can do"). Set Convert and Grow ("Prices to set
    in Admin, Pricing"). Set Webline Plus, Review Magnet and Pilot and press
    Save, but keep all three paused until counsel's Terms for them and the
    test-mode rehearsal are done.
14. **Tell people and refresh copies.** Who: you. Email active clients that the
    Terms changed; paste the regenerated marketing templates into the CRM,
    nurture-3 included; re-scrape `/`, `/webline`, `/about` and the three case
    studies in the Meta, LinkedIn and X sharing tools (all under "Things only
    you can do"); resubmit the sitemap in Google Search Console (two new case
    studies).
15. **Watch the first days.** Who: you. The admin inbox ("Database update
    missing" means step 10 did not run), Stripe for the first Webline order
    (card only), and Admin, Analytics. Then Phase 5.

## Before 3.5 goes live (blocking)

- [x] **D7. Pick the go-live day.** Done 2026-12-03: both dates set to December 3, 2026 and the guard removed, in the go-live commit. In one commit, set `termsLastUpdated` in
      `config/site.ts` (YYYY-MM-DD) and `guaranteeClosedOn` in `config/legal.ts`
      (long form, for example "December 1, 2026") to that day, then delete the
      release guard under `guaranteeClosedOn`. Until both are set, a production
      build fails on purpose and Vercel keeps serving the current site.
- [x] **Counsel review of the Terms, and the KeyFoby disclosure question (you confirmed it on 2026-12-03)
      (Counsel, below).** Every change, with old and new text and the open
      questions, is in `docs/3.5/LEGAL_CHANGES.md`. Start with the Section 4
      grandfather clause.
- [x] **Disable Klarna, Afterpay and Affirm in Stripe** (you confirmed it on 2026-12-03) (Settings, Payment
      methods, every payment method configuration on the live account). The
      live account is shared with content.tekmadev.com, so check that site
      first. The code already restricts this site's checkouts to card.
- [x] **Apply the migrations** (both applied by the release lead on 2026-12-03, before the deploy, after checking that none of the templates had been edited) in `supabase/migrations/` dated 2026-11-27 or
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
- [x] **Pause or replace every running ad** (you confirmed it on 2026-12-03) that mentions payment plans, the
      old guarantee, "Ready before you are" or "Recommended by AI", including
      any using the old `docs/ads/webline-ad-v2.png`.
- [ ] **Keep a dated screenshot of KeyFoby's Google review count** NOT on file at go-live (2026-12-03), so the review numbers are switched off: `keyfobyReviewNumbersOnFile = false` in `config/home.ts` hides the homepage ledger cell, the Review Magnet heading's numbers, and the KeyFoby study's reviews numbers and third FAQ. Once you save the screenshot, the release lead sets it to true and they come back. (spec
      section 6). The homepage prints "200 reviews took about 18 months. The
      next 50 took 2 weeks." (the Review Magnet heading) and "50 Google reviews
      in 2 weeks" (the proof ledger) on `/` and every `/for/*` page, and the
      spec allows those numbers only with that screenshot on file. Since Phase
      4 the KeyFoby case study repeats them too (its "reviews" part and its
      third FAQ, in `config/case-studies.ts`). No screenshot, no go-live: say
      so and those lines come out first.

## Counsel

Questions for your lawyer. The Terms review and the Terms for the three new
offers are go-live blockers, above; the included Review Magnet in the Terms is
under Phase 4.

- [ ] KeyFoby is shown as a client (your decision on 2026-11-29: he paid for
      the work like any client). He is also family. Canadian guidance on
      testimonials and endorsements (the Competition Bureau and the Ad
      Standards disclosure guidelines) treats a family relationship as a
      material connection to disclose clearly, not only on request. Ask counsel
      before 3.5 goes live, because the KeyFoby results print on the homepage,
      /webline, /about, /grow, his case study, three guides, llms.txt and the
      nurture-3 email from day one, and settle it before the KeyFoby video
      testimonial goes up (results.keyfoby.video in config/home.ts).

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
      and llms.txt), and the "100% Canadian owned and operated" badge. Since
      Phase 4 the `/about` facts table also prints "Serves: Canada, United
      States, Europe" and "Ownership: 100% Canadian owned and operated", and
      Webline's Product structured data lists Europe as an eligible region,
      although the included Review Magnet ships only to Canada and the United
      States. Confirm Europe is a Webline market, or it comes off.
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
- [x] ~~Confirm the footer line "Built · Installed · Running"~~. Closed: Phase 3
      removed the footer sign-off; the line is nowhere in the code.
- [ ] Confirm whether you sell organic social media management. The guides no
      longer offer it.
- [ ] Decide whether to add an ESLint config. `npm run lint` calls `next lint`,
      which Next 16 removed.

## Phase 3: the new homepage

Every switch below is one data change in `config/home.ts`, no code. Design and
reasons: `docs/3.5/PHASE3_DESIGN.md`.

- [ ] **D1 and D2 on the homepage.** `goLive.dayCount` (a number of days) and
      `goLive.firstMonthFree` (true or false). Both are off, so the page says
      "Live as soon as your onboarding is finished" in the Webline card, item 02
      of "What we put in writing" and the FAQ. Turning one on prints the
      reference sentences again; re-read them first, they become a written
      promise.
- [ ] **Approve the new interface wording** (screen readers and states the
      reference did not have): "Skip to content"; "Open menu" and "Close menu";
      the region names "Main", "Menu", "Footer" and "Booking calendar"; "Call
      1-866-966-1988" on the phone icon; "(opens in a new tab)"; the speaker
      names read out for the demo, "Your business" and "Customer", and "Missed
      call, 2:14 PM"; the calendar fallback, "The calendar did not load. Book on
      our booking page, or call 1-866-966-1988."
- [ ] **Placeholders.** `[OWNER QUOTE, in his words]` (Stoneworks) and
      `[BEST BUILD 3]` to `[BEST BUILD 5]` show on local and preview builds and
      never in production. Send the Stoneworks owner's quote in his own words
      (it goes in `results.stoneworks` in `config/home.ts`, which also feeds
      `/grow` and `/grow/welcome`, and in the Stoneworks study's `quote` in
      `config/case-studies.ts`; since Phase 4 the placeholder shows on all
      four pages) and three more best
      builds with their addresses, and Dessert Shot's live address so its name
      becomes a link (all builds: `portfolioBuilds` in `config/site.ts`).
- [ ] **KeyFoby video.** When you have it: the video file, a poster image, an
      English captions file (WebVTT) and its title in your words. Then set
      `results.keyfoby.video = { src, poster, captions, title }` in
      `config/home.ts` (files under `public/videos/`, for example). That one
      data change shows the player in the KeyFoby card, and since Phase 4 in
      his case study's header too; until then both are complete without it.
      Settle the counsel item about the family tie first (Counsel, above). A
      file hosted on another site also needs that host
      added to `media-src` in `next.config.ts`.
- [ ] **Rafi, the co-founder card.** Confirm "Rafi" is the name you want shown
      (caption "Rafi, co-founder, Ottawa", `founders.people[1].caption` in
      `config/home.ts`; yours is "Shajeed I., founder, Hamilton" in
      `people[0]`). When there is a photo, add it to `founders.people[1].photo`
      and the card shows both portraits side by side, with no other change.
      Since Phase 4 the same card is on `/about` (with your profile links),
      `/webline` and `/grow/welcome`: look at `/about` at phone and desktop
      width once the photo is in (the two-portrait card could not be
      previewed).
- [ ] **The Review Magnet photo is one file.** The homepage shows
      `public/images/review-magnet/review-magnet.jpg` (4:5 portrait,
      1440x1800): a hand holding KeyFoby's disc in front of a locksmith's van.
      You asked for this scene on 2026-11-27. Your photo
      (`docs/3.5/grm-keyfoby.jpg`, its GPS data since removed) was the
      reference only: the disc is matched to it detail by detail and
      everything around it is generated. To use another picture, replace that
      one file; any version must keep the disc exactly as it is (arc, stars,
      G, TAP, the K mark). Update `reviewMagnet.image.alt` if the new picture
      shows something else.
- [ ] **Does KeyFoby's disc have a QR code?** The section's text sells "a tap
      chip and a QR code inside" (spec section 5) next to the photo of his
      disc, whose face shows TAP and no code. If his has no QR code, say so and
      the sentence or the photo changes.
- [ ] **After-hours photos (dark mode).** Each industry photo has a night
      version made with Higgsfield from your own hero photo
      (`public/images/hero/{id}-night.jpg`), so dark mode shows the same shop
      after closing. Approve them, or remove `nightSrc` in `heroImage()` to go
      back to the day photo, slightly dimmed.
- [ ] **Hero photo compositions.** The office photo is mirrored left to right
      so the phone no longer hides the brass lamp at desktop width (its night
      version too). On phones two scenes still lose their key object behind the
      phone: the clinic's waiting chairs and the office's brass lamp (a phone
      shows only the clinic's clipboard and the office's leather folder). On a
      390px phone the phone covers the frame from about 20px to 405px down, so
      the key object has to sit in the bottom quarter of the photo, under the
      phone's foot, and on the right half for desktop. Decide: new photos (or
      Higgsfield recompositions) of the office and the clinic, day and night,
      with the lamp and the chairs low and to the right; or a separate
      phone-only crop of each. Until then both scenes still read correctly
      (a reception desk, an office desk).
- [ ] **Small design calls you may reverse**, each a one-step change: the
      calendar glyph in the phone's "Booked" card; chip text at 14px with
      tighter padding on narrow phones; chips under the headline on desktop and
      under the phone on phones; the phone before the lede on phones; KeyFoby
      full width with Fixible and Stoneworks side by side; one live free tool
      shown as a single row; the warm gold-tint booking band at night;
      Stoneworks "grew revenue", the third fact on Fixible and Stoneworks, and
      the Webline Plus setup clause; the phone nav scrolling away on the
      homepage (the sticky bar takes over, now with the menu button and the
      phone number beside "Book a call"); on phones, the chosen industry chip
      outlined in ink instead of filled, and the chips in an even grid; the
      loop drawn as a closed track (the way back runs above the steps on
      desktop and beside them on phones) instead of a frame around them; the
      demo's messages about 0.85s apart, so a run that starts on its own
      settles inside 5 seconds (an accessibility rule for motion nobody asked
      for); the hero tightening on short laptop windows so its buttons and
      the booked card stay on the first screen.
- [x] ~~"Custom 5-page site" against "up to 5 pages"~~. Closed: the Webline card
      now says "Custom site of up to 5 pages, copy written for you", the scope
      the Terms (config/legal.ts) and `/webline` state. If you sell exactly five
      pages, change the Terms and `/webline` first, then this bullet.
- [ ] **Copy the review changed, for you to approve** (each one line in
      `config/home.ts`): the KeyFoby notes in the proof ledger now end
      "Relationship: client." and the Review Magnet text ends "Those numbers
      are KeyFoby's. Relationship: client." (your decisions of 2026-11-29; the
      first note now reads "KeyFoby, mobile locksmith. Our website and
      rankings, and help building his ads. He ran them."); the Fixible ledger
      note and fact say "our own repair shop" (it holds whichever way D6
      goes); the Webline
      Plus line, shown only once Plus is on sale, now reads "Webline Plus
      replaces the care plan at {monthly} a month and adds missed-call
      text-back and review requests, plus a one-time {setup} setup", so no one
      adds it on top of Webline Care.
- [x] ~~**What is KeyFoby to us, exactly?**~~ Answered 2026-11-29: a client,
      shown as "Client" wherever a relationship is shown (he paid for the work
      like any client). The two ledger notes, the Review Magnet text, the
      KeyFoby card's Relationship fact, `proofWins` in `config/site.ts`, his
      case study, `/about`, `/grow/welcome`, three guides (their "Updated" date
      is now November 29, 2026) and the nurture-3 email changed together, and
      his line is now "We built the website and its search rankings, and
      helped build his ads. He ran the ads himself." (`docs/3.5/PLAN.md` 4.20).
      The counsel question about the family tie is under Counsel.
- [ ] **"Book a 30-minute call"** on the hero's main button is the reference's
      wording; PLAN 3.5 says the main button is "Book a call" everywhere. It
      stays as you approved it; one word in `hero.primaryCta` if you want
      "Book a call" there too (the band already says "A 30-minute call").
- [ ] Optional: the loop intro's "Most businesses drop one of the four and
      never see which." reads as a measured fact with no source behind it. It
      is your approved copy; "Drop one of the four and you never see which."
      says the same without the claim.
- [x] ~~**Counsel: the included Review Magnet.**~~ Moved to Phase 4: the Terms'
      Webline package and `/webline` now list it, and the counsel questions are
      under Phase 4.
- [ ] **Before the Review Magnet goes on sale on its own:** it has no public buy
      button yet, and its checkout would return buyers to the homepage, which
      ignores `?checkout=`. Give it a buy path and an order confirmation page
      before ticking Purchasable (`config/products.ts`, `review_magnet`).
- [ ] **Free tools.** Only live tools are listed and counted ("One free tool"
      today). When the review link generator and the AI search checker ship
      (Phase 5), set `live: true` on each in `tools.items` (now in
      `config/tools.ts`, a small file of its own so the nav stays light); the
      Review Magnet's "Free: get your Google review link and QR code" link
      appears with the first one.
- [ ] **Cookie banner on phones.** On a first visit at phone width the banner
      covers the lower part of the demo phone, including the "Booked" card,
      until the visitor chooses. The demo now waits for that choice before it
      plays on its own: until then the phone shows the conversation still,
      from its start, and it plays from the top once the banner closes (a tap
      on a chip or "Watch it answer a lead" still plays it at once), so the
      booked card never lands behind the banner. A
      shorter banner would need new banner wording; decide with the Phase 6
      banner update (it adds Google).
- [x] ~~The footer newsletter's "THE GROWTH MEMO" label~~. Dropped: no label
      above headings anywhere; the heading names the newsletter. On the
      homepage and `/for/*` the newsletter now sits under the footer links as
      one quiet row with an outline Subscribe button, so the booking band stays
      the page's last call to action; other pages keep it on top.
- [ ] **Search engines and AI crawlers see the homepage's text as hidden.** The
      site-wide loader (`app/loading.tsx`, your "loader everywhere" rule) wraps
      every page in a loading boundary, so the HTML of `/`, `/for/*`, `/about`,
      `/webline`, the guides and the case studies carries the whole page inside
      a `hidden` block until scripts run, and the headline shows about 300ms
      later than it could. Crawlers that do not run scripts (most AI crawlers)
      may skip hidden text. Decide whether to keep the loader only on pages
      that wait on the server (portal, admin, blog, tools) and let the static
      pages render without it.
- [ ] Optional: open the site in dark mode for visitors whose device is set to
      dark. Today it always opens light until they press the toggle.

## Phase 4: the other pages

`/webline`, `/about`, the case studies, `/grow` and `/grow/welcome`, `/tools`
and the calculator and the 404 page moved into the Phase 3 design; `/start`,
the legal pages, the guides and the blog got the same page frame (skip link,
header, footer). Plan and reasons: `docs/3.5/PHASE4_PLAN.md`; where the build
differs from it: its last section, "Integration (as built)".

- [ ] **Counsel: the included Review Magnet in the Terms.** Terms 5A now lists
      one Review Magnet in the Webline package (old and new text in
      `docs/3.5/LEGAL_CHANGES.md` section 8), and `/webline` and the Stripe
      description say "1 Review Magnet included". Ask counsel: if a buyer
      takes the design-approval refund, what happens to a magnet already made
      or shipped (make it only after the concept is approved, or let the buyer
      keep it)? Should the Webline Agreement summary in `config/agreements.ts`
      list it too (it does not today)?
- [ ] **When is a Webline buyer's magnet made?** After the design concept is
      approved (recommended: a refunded build never has a magnet already made)
      or at purchase. `/webline` says only that one is included, made with the
      business name and shipped in Canada or the United States.
- [ ] **KeyFoby case study.** The bracket "[WHAT THE KEYFOBY SITE INCLUDES:
      pages, services and areas, owner to confirm]" shows on previews only:
      send the pages, services and areas the site covers, or approve the study
      without them. His review numbers in the study are covered by the
      dated-screenshot blocker at the top.
- [ ] **KeyFoby's Review Magnet in his study (your call).** The study calls his
      "a round tap disc we made for him", matching its photo, and never says
      "stand" or "QR code" about his. If his is a stand or has a QR code, say
      so and the two lines change (the Phase 3 item "Does KeyFoby's disc have
      a QR code?" covers the homepage).
- [ ] **Stoneworks case study.** Where is Stoneworks Interlock (city)? The
      study prints no location and no address until you say. Send the site
      details for "[WHAT THE STONEWORKS SITE INCLUDES, owner to confirm]", and
      keep evidence of the $8K to $31K a month figure on file. Its owner quote
      is the Phase 3 placeholder item.
- [ ] **Case study dates.** KeyFoby and Stoneworks carry November 29, 2026 as
      their published date (it prints in the byline); move both to the
      go-live day if you want them to match (`datePublished` and
      `dateModified` in `config/case-studies.ts`). Fixible keeps September 17,
      2026, with November 29, 2026 as its modified date.
- [ ] **Read the KeyFoby and Stoneworks case studies in full**
      (`/case-studies/keyfoby` and `/case-studies/stoneworks`) and approve
      them. Each names a client and prints his numbers on its own page, in
      search results and in `llms.txt`. Confirm each owner is fine with a
      named case study, and consider sending him the page before go-live.
- [ ] **Webline Plus on `/webline`.** The Plus card and its FAQ appear only once
      Plus is on sale (decide D3, then tick "Offered at the care step" in
      Admin, Pricing), the same rule as the homepage. Before you tick it, read
      the Plus card and the "What is Webline Plus?" answer (`config/webline.ts`,
      `care.plus` and the FAQ): they become a public offer the moment Plus is
      on sale.
- [ ] **Webline ads and DMs.** `/webline` now speaks to any business that needs
      to be found, not only startups. Check that the running Webline ads and
      the DM campaign still match the page. The anchors `#wordpress-or-wix`,
      `#compare`, `#included`, `#faq`, `#top` and `#get-started` still work,
      and `#guarantee` and `#problem` land on their new sections.
- [ ] **D1 and D2 also need four texts changed by hand.** The pages,
      `llms.txt` and the homepage follow the `goLive` switches. These keep
      their own words: the message Stripe shows at Webline checkout
      (`config/products.ts`, `webline.checkout.submitMessage`), the Webline
      welcome email (`lib/mail/welcome.ts`), the portal onboarding page and the
      portal lead home.
- [ ] **The portal Plans page now lists ten Webline items.** It reads the
      `/webline` list, so "1 Review Magnet included", "30 days of post-launch
      fixes" and "Google Business Profile setup guide" appear there too.
      Clients who bought Webline before 3.5 can read it there: see the item
      about sending them a magnet (Decisions).
- [ ] **The client rail is retired.** The stepping logo rail under the old
      homepage hero (last used on `/grow`) is deleted; `/grow` shows the three
      result cards instead. It can be restored from git.
- [ ] **Content and motion graphics.** The `/grow` form still offers it and
      the welcome page lists "Content and motion graphics videos" under custom
      work. Confirm you still sell it, or it comes off both (the CRM matches
      the form label by exact text).
- [ ] **`/about`.** Approve or change the h1 "We are developers who build
      marketing technology, and we run what we build." (the only page allowed
      to say "marketing technology"), the title "About Tekmadev: the
      developers who build it and run it", the description "A team of
      developers in Hamilton and Ottawa, Ontario. Since 2019 we have built and
      run websites that get found and the systems that answer and book every
      lead.", and the LinkedIn and Instagram links beside your portrait (they
      open in a new tab and carry `rel="me"`).
- [ ] **Approve the new wording, page by page.**
      `/webline`: the phone buy bar's second line "Then $77 CAD a month" (the
      planned "... for care" does not fit at 360px wide).
      `/about`: "See the case studies"; "Read the case study" (screen readers
      hear "Read the case study about KeyFoby", "about Fixible", "about
      Stoneworks Interlock"); "Company facts" (screen readers only); the
      closing line "Book a call and we will map it with you. Or run the
      numbers yourself first with the free calculator." (without its second
      sentence if the calculator is ever switched off).
      Case studies: "Read the case study", "The case studies" (screen
      readers), "More case studies", "Sources", "Frequently asked questions",
      the byline "By Shajeed I., founder · {date}", and on the share cards
      "Case study", "No projections" and the alt text "Case study by
      Tekmadev".
      `/grow` and `/grow/welcome`: the form heading "Tell us about the
      business" and its line "Two questions and where to reach you. Then you
      can book your call."; the "Who Grow is for" list ("Customers book a
      job, a visit or a consultation with you." / "You have room to take on
      more work." / "You will fund your own ad spend, paid straight to Google
      and Meta."); the close "Find out what Grow would look like for your
      business." with the button "Tell us about the business"; the welcome h1
      "Here is how we would bring you customers who are ready to book."
      `/tools`: the title "Free tools: see what missed calls and slow replies
      cost you", the description "Work out what slow replies and missed calls
      cost you each month, and watch a missed call get answered and booked.
      Free, with no email needed to see the answer.", the h1 "Free tools that
      show you the answer first.", the lede "Use one, see what it says, and
      decide for yourself whether a call is worth it. No email is needed to
      see the answer." and the demo section "Watch a missed call turn into a
      booking." with its body.
      The calculator: the h1 as one run "Find the money already sitting in
      your pipeline."; "Free. About 60 seconds, and no email needed to see the
      number." (was "Free tool · 60 seconds · No card"); the heading "What we
      would do about it." (was "This is exactly the leak we install
      against."); the result panel's "This is the leak we fix."; the FAQ
      heading "Straight answers."
      The 404 page: "We could not find that page." / "The link may be broken,
      or the page may have moved. Everything else on the site still works." /
      "Back to the homepage" / "Book a call" / "Or call 1-866-966-1988.", and
      its browser tab title "Page not found · Tekmadev"
      (`config/site.ts` `notFoundCopy.metaTitle`).
      The root share card: "Built by developers" and "We build websites that
      get found, and the system that books every lead."; the profile links'
      names "{name} on {network} (opens in a new tab)".
- [ ] **Webline copy you may reverse.** The "Priority build slot" bonus is gone
      (it implied speed); the other two bonuses are items in "What you get";
      the "three bad options" section became the comparison's intro; the
      comparison still has a column headed "Agency" (other firms, never
      Tekmadev).
- [ ] **Design calls you may reverse, each one change.**
      Every page that ends in a dark band (`/webline`, `/about`, the case
      studies) puts the newsletter under the footer links, as the homepage
      does.
      `/webline`: while sales are paused the page emits no Product structured
      data (it would otherwise claim "in stock"); in the Plus card the
      one-line explanation sits under the list, so both plan cards line up;
      the Care section heading sits above its paragraph.
      Case studies: the intro prints once, with no second summary paragraph
      (the summary still goes to `llms.txt`); the owner's quote or video sits
      in the header under the byline; under each study, "More case studies"
      repeats each other study's full row (blurb and three facts), so no
      number appears without its must-appear words.
      `/grow` and `/grow/welcome`: "Best fit for you" sits on the first offer
      card's label row (under the label when the row is too narrow); your
      portrait card sits beside the calendar, not under the results; on
      desktop "What happens next" stays in view beside the form; form errors
      show as dark text with a red warning icon and a red field border.
      The phone menu: Client login's icon no longer sits in a gold circle;
      Guides and Blog left the menu (they are in the footer on every page).
- [ ] **Share card lettering.** The share cards render in Geist Regular, the
      only face the image generator ships with, so their headlines are not
      bold, and the renderer leaves slightly uneven gaps before some words
      (for example "KeyFoby went from"). A bold font file added to the repo
      would fix both; say if you want it.
- [ ] Optional: the calculator prints the visitor's own estimate in dollars
      ("$23,285") with no currency code. It is not a Tekmadev price, and the
      same figure goes to the report email and the admin. Say if you want
      "CAD" after its figures (that also changes `lib/revenue-leak.ts`, the
      email and the admin).
- [ ] **`/start` still has its Phase 2 look.** A gold "Get started" button on
      Grow, a gold "Flagship" chip in 12px text, gold check icons and one
      unlabelled section. Phase 4 changed only its page frame. Schedule a
      restyle of `components/start/StartLadder.tsx`.
- [ ] **A later pass for the guides, blog and legal page bodies** (outside
      Phase 4): mono labels above headings ("GUIDES", "BLOG", "PRIVACY
      POLICY", "About the author"); 12px breadcrumbs, dates and table captions
      at 3.3:1 contrast (under the 4.5:1 floor); "Read the guide" and "Read
      the post" in gold at 3.5:1 on the light page; 16px-tall
      table-of-contents links on the legal pages; 34px blog category chips;
      the price table in the guide "Is a Marketing Agency Worth It" gives other
      firms' ranges in US dollars, said once in the text, not in each cell.
      The Privacy Policy also still says "our Growth System services" (legal
      text: change it with counsel).
- [ ] **Soft 404s.** A mistyped one-segment address (for example `/some-typo`)
      goes through the vanity-link route and answers 200 with a noindex tag
      instead of 404, because the root loading screen (`app/loading.tsx`, your
      pending decision) starts the response before the page decides;
      `/blog/<unknown>` does the same. Two-segment unknown addresses answer a
      real 404. Weigh this in the loading-screen decision.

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
      push the new product description (since Phase 4 it also says "1 Review
      Magnet included") and the Webline Care description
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
      subscribers. nurture-3 changed again on 2026-11-29 (KeyFoby is a
      client, and his line now says we helped build his ads): paste it even if
      you pasted the Phase 1 version.
- [ ] Auth provider: paste `docs/email-templates/auth/confirm-signup.html` and
      `invite.html`.
- [ ] Re-read every live blog post against spec section 6 (the grep gate cannot
      read the database).
- [ ] After deploy, re-scrape the homepage, `/webline`, `/about` and all three
      case studies (KeyFoby, Fixible, Stoneworks) in the Meta, LinkedIn and X
      sharing tools: since Phase 4 every share card uses the bone frame with
      no glow. Check `/llms.txt` an hour later (it is cached). The `/webline`
      share card, which is also the Stripe product image, picks up a new
      Webline price up to 10 minutes after you save it in the admin.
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

- [x] `tekmadev-3.5-homepage-reference.html`, copied into `docs/3.5/`.
- [ ] KeyFoby video testimonial (the dated screenshot of his review count is
      now a go-live blocker, at the top).
- [ ] Stoneworks owner quote.
- [ ] Rafi's photo (your portrait and his name are in).
- [ ] Optional: a real photo of a Review Magnet in use (also for the Stripe
      product image later). The homepage shows a generated scene around the
      real disc; a new photo replaces the single file
      `public/images/review-magnet/review-magnet.jpg` (4:5, portrait).
- [ ] Three more best builds for the portfolio row, and Dessert Shot's address.
- [x] The demo phone number: the homepage uses the company number
      (1-866-966-1988), which answers with the AI receptionist.
