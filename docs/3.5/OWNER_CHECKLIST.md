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
- [ ] **Keep a dated screenshot of KeyFoby's Google review count** (spec
      section 6). The homepage prints "200 reviews took about 18 months. The
      next 50 took 2 weeks." (the Review Magnet heading) and "50 Google reviews
      in 2 weeks" (the proof ledger) on `/` and every `/for/*` page, and the
      spec allows those numbers only with that screenshot on file. No
      screenshot, no go-live: say so and the two lines come out first.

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
      (it goes in `results.stoneworks` in `config/home.ts`) and three more best
      builds with their addresses, and Dessert Shot's live address so its name
      becomes a link (all builds: `portfolioBuilds` in `config/site.ts`).
- [ ] **KeyFoby video.** When you have it: the video file, a poster image, an
      English captions file (WebVTT) and its title in your words. Then set
      `results.keyfoby.video = { src, poster, captions, title }` in
      `config/home.ts` (files under `public/videos/`, for example). That one
      data change shows the player in the KeyFoby card; until then the card is
      complete without it. A file hosted on another site also needs that host
      added to `media-src` in `next.config.ts`.
- [ ] **Rafi, the co-founder card.** Confirm "Rafi" is the name you want shown
      (caption "Rafi, co-founder, Ottawa", `founders.people[1].caption` in
      `config/home.ts`; yours is "Shajeed I., founder, Hamilton" in
      `people[0]`). When there is a photo, add it to `founders.people[1].photo`
      and the card shows both portraits side by side, with no other change.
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
      "Relationship: family business." and the Review Magnet text ends "Those
      numbers are KeyFoby's. Relationship: family business." (spec section 6
      requires "Family business" there; labelled, it reads as how we know him,
      not as a description of his company); the Fixible ledger note and fact
      say "our own repair shop" (it holds whichever way D6 goes); the Webline
      Plus line, shown only once Plus is on sale, now reads "Webline Plus
      replaces the care plan at {monthly} a month and adds missed-call
      text-back and review requests, plus a one-time {setup} setup", so no one
      adds it on top of Webline Care.
- [ ] **What is KeyFoby to us, exactly?** "Family business" is the spec's word.
      If the plain fact is, say, "my brother's business", say so and every
      place that carries it (the two ledger notes, the Review Magnet text, the
      KeyFoby card's Relationship fact and `proofWins` in `config/site.ts`)
      changes together.
- [ ] **"Book a 30-minute call"** on the hero's main button is the reference's
      wording; PLAN 3.5 says the main button is "Book a call" everywhere. It
      stays as you approved it; one word in `hero.primaryCta` if you want
      "Book a call" there too (the band already says "A 30-minute call").
- [ ] Optional: the loop intro's "Most businesses drop one of the four and
      never see which." reads as a measured fact with no source behind it. It
      is your approved copy; "Drop one of the four and you never see which."
      says the same without the claim.
- [ ] **Counsel: the included Review Magnet.** The Webline card says "1 Review
      Magnet included", which the Terms' Webline package does not list yet, and
      `/webline` does not mention it until Phase 4. Ship Phase 3 together with
      Phase 4, and add the included magnet to the counsel review of the Terms.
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
