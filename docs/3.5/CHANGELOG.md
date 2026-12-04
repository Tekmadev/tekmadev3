# Tekmadev 3.5: changelog

Started 2026-11-30 at the end of Phase 4; Phase 8 completes it. The release
lives on branch `release/3.5`. Phases 1 to 4 go live together, before Phase 5;
the order of operations is "Going live with Phases 1 to 4" at the top of
`docs/3.5/OWNER_CHECKLIST.md`. The spec is `TEKMADEV_3_5_MASTER_PROMPT.md`; the
wording canon is `docs/3.5/PLAN.md` section 3.

| Phase | Commit | Date |
|---|---|---|
| 0. Plan, inventory and grep gate | a744eb6 | 2026-11-27 |
| 1. Truth and compliance | b95c79a | 2026-11-27 |
| 1. Legal text (for owner and counsel review) | a1708f2 | 2026-11-27 |
| 2. Design, service sheet and owner checklist | bed880c | 2026-11-27 |
| 2. Webline compared with WordPress and Wix | 74619aa | 2026-11-27 |
| 2. Offer ladder, new products and `/start` | 8ad9375 | 2026-11-27 |
| 3. New homepage | 9c9c894 | 2026-11-28 |
| 4. The other pages | not committed yet (finished and checked 2026-11-30) | |

## Why 3.5

Tekmadev 3.0 was built around "30 bookings in 60 days, or you don't pay", four
aggregate stats nobody could document, case study numbers that were not ours
alone, and buy-now-pay-later wording. 3.5 rebuilds the site around what is
true: a team of developers in Hamilton and Ottawa whose websites rank, shown
through three named results, each with what we built, what the owner did
himself and our relationship to the business.

## For visitors

**Phase 1: truth and compliance**
- Gone everywhere (pages, titles, share cards, structured data, `llms.txt`,
  emails, guides): the four aggregate stats, the 30-bookings guarantee, "zero
  risk", "10x", "own the stack" and every payment-plan mention. The company line
  is "20+ websites and systems built since 2019".
- Results rewritten to the allowed claims: KeyFoby, Fixible (our own repair
  shop, said plainly) and Stoneworks, each with its three facts. Down2Detail is
  a build with no numbers.
- Webline is one payment in full, by card; every price prints "CAD". One true
  statement about Webline Care. The ownership answer matches the Terms.
- The "What it is" homepage block and the retired offer markup are removed.

**Phase 2: the offer ladder**
- `/start` (sent after a call, never indexed) shows Pilot, Convert, Grow and
  Scale. Grow now includes Google and AI search work, Google and Meta ads built
  and run, and landing pages, with the ad spend paid by the client straight to
  Google and Meta.
- `/webline` compares Webline with WordPress and Wix, cell by cell, each cell
  checkable against WordPress's and Wix's own documentation.

**Phase 3: the homepage**
- New homepage from the owner's reference: a phone demo of a missed call
  turning into a booking, with five industry variants (any, home services,
  auto services, clinics, professional offices) and a route for each
  (`/for/home-services` and the rest, canonical to `/`).
- Proof ledger, the four-step loop, results, where to start, the Review Magnet,
  free tools, what we put in writing beside the founders card, the FAQ and a
  booking band with the calendar. A sticky "Book a call" bar on phones.
- Scroll fixed: no pinned panel, no scroll-linked animation, no text sliding
  in, smooth scrolling handled the Next 16 way. Night photos in dark mode.

**Phase 4: the other pages**
- Every public page now lives in the Phase 3 design: bone paper, ink type,
  gold only for "booked" and "ready", one skip link and one `main` per page.
- `/webline` speaks to any business that needs to be found (no longer
  "startup"). It lists the included Review Magnet, prints prices from the
  products table with "CAD", keeps the real design-approval refund terms word
  for word with the Terms, says "Live as soon as your onboarding is finished",
  and shows Webline Plus only while it is on sale. No scroll-linked motion.
- `/about`: developers first, since 2019, Hamilton and Ottawa; the only page
  that says "marketing technology". The founders card, company facts and the
  three results with their facts.
- Case studies: a new template and three studies, KeyFoby (new), Fixible
  (restyled) and Stoneworks (new), each with its three facts, sources and FAQ.
  The index lists them, then Down2Detail and Dessert Shot as builds only.
- KeyFoby is shown as a client everywhere (owner decisions of 2026-11-29), with
  the line "We built the website and its search rankings, and helped build his
  ads. He ran the ads himself."
- `/grow` is a stripped landing page for paid traffic (logo, phone, theme
  toggle, the result cards, "Who Grow is for", the form), and `/grow/welcome`
  shows the offer that fits, the results and the calendar. The old logo rail
  is retired.
- `/tools` lists the live tools (the revenue leak calculator today) and a
  working missed-call demo section; the calculator is restyled.
- Guides and Blog moved from the phone menu to the footer (the desktop nav lost
  them in Phase 3). A new 404 page. New share cards on one frame.
- `llms.txt` and the sitemap follow every change; `/start`, `/grow` and the
  industry routes stay out of the sitemap.

## For clients

- Phase 1: portal text a new buyer reads no longer mentions the guarantee.
  Clients who already hold it keep their tracker (owner decision D4). A
  migration (not applied yet) retires the guarantee from the onboarding
  checklist templates; checklists already issued keep their words.
- Phase 1, legal (for counsel): Terms section 4 closes the guarantee to new
  engagements and keeps it for those who accepted it; payment-plan wording is
  removed; the client owns its domain, ad accounts, data and website content.
  No refund or consumer term is weakened (`docs/3.5/LEGAL_CHANGES.md`).
- Phase 2: the Webline Care step offers Webline Care or Webline Plus; Plans
  shows the Pilot upgrade and its credit; booking wording no longer implies a
  quota. New products stay paused until the owner turns them on.
- Phase 4: the portal Plans page reads the new `/webline` list (ten items,
  including the included Review Magnet). Terms 5A lists the Review Magnet in
  the Webline package (for counsel).

## For the owner

- Grep gate (`node docs/3.5/grep-gate.mjs`): fails on any banned claim,
  payment-plan word, rating markup, em dash or old KeyFoby wording.
- Phase 2: Webline Plus, Review Magnet and Pilot as products with seeds,
  Stripe sync, Admin, Pricing and Test mode support; inbox items for orders to
  ship, Pilot credits, two care plans and second plans; card only on every
  checkout. Internal price sheet: `docs/3.5/SERVICE_SHEET.md`.
- Phase 3: homepage copy in `config/home.ts`. D1 and D2 are two switches
  (`goLive.dayCount`, `goLive.firstMonthFree`), both off. Bracket text for
  missing facts renders only outside production (`components/home/Placeholder.tsx`).
- Phase 4: page copy in `config/*.ts` (`webline`, `about`, `case-studies`,
  `grow`, `tools`, `site`); shared pieces in `components/home/ui/`.
- A release guard in `config/legal.ts` stops every production build until the
  Terms dates are set for the go-live day (D7).
- Open decisions, assets and the go-live order: `docs/3.5/OWNER_CHECKLIST.md`.

## Deferred

**To Phases 5 to 8 (the spec)**
- Phase 5: the review link and QR generator and the AI search and schema
  checker (with rate limits); `/tools` lists them once they are live.
- Phase 6: one tracking helper and event map, Google Tag Manager with Consent
  Mode v2, the industry variant in attribution, Google spend entry, the new
  admin Ads views, the cookie banner and policy text that name Google, and the
  content security policy in `next.config.ts`.
- Phase 7: imagery (new office and clinic compositions for phones; a real
  photo of a Review Magnet when there is one).
- Phase 8: lint, type check and build, the grep gate across the repo, a Stripe
  test-mode purchase of each product, the tracking verification table, the
  final owner checklist and this changelog.

**Out of scope for 3.5 (spec section 8)**
- Uploading offline conversions to Google, and pulling Google spend by API
  unless the owner supplies credentials.
- A video sales letter.
- Outbound lead generation as an offer (never claimed anywhere).
- Per-industry long-form landing pages beyond the variant routes.
- A redesign of the admin or the client portal.

**Noted during Phase 4 for a later pass**
- `/start` keeps its Phase 2 look; the guides, blog and legal page bodies keep
  pre-3.5 details (mono labels, small text under the contrast floor).
- The site-wide loader (`app/loading.tsx`) hides page text from crawlers that
  do not run scripts and turns mistyped one-segment addresses into soft 404s;
  it waits on the owner's decision.
- Share cards render in Geist Regular until a bold font file is added.
- Error lines use two patterns (ink words with a red icon on forms and
  checkout; red words on the calculator and the newsletter).
- `npm run lint` has no ESLint config to run (Next 16 removed `next lint`).
