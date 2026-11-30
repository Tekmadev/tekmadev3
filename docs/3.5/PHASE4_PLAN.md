# Tekmadev 3.5, Phase 4: the other pages (binding plan)

Written 2026-11-29 by the Phase 4 planner on branch `release/3.5` (last commit
9c9c894, the new homepage). Six builders work from this file in parallel:
WEBLINE, ABOUT, CASES, GROW, TOOLS and SITE. It is binding. Section 0 holds the
critic's amendments, and they override the body.

Read before building, in this order: the master prompt
(`TEKMADEV_3_5_MASTER_PROMPT.md`, sections 2 to 6, section 7 "Phase 4", section
10), `docs/3.5/PLAN.md` sections 3 and 4 (the canon), `docs/3.5/PHASE3_DESIGN.md`
sections 1 to 1.8, 12 and 13 (the world, as built), the tokens in
`app/globals.css`, `components/home/ui/*`, then this file. Where this file and
PLAN section 3, the spec or an owner rule disagree, those win: follow them and
report the conflict.

How this plan was made: every file in scope was read (the page code, the
configs, the shared chrome, the homepage pieces and the import graph). The
dev server at http://localhost:3000 was not running at any point in the
planning session (polled every second in the background; the planner may not
start it), so the
visual baseline is the Phase 3 capture of the same pages,
`/private/tmp/claude-501/-Users-shajeed-Coding-Projects-NextJS-tekmadev3/a2886596-b124-47b7-ac95-be09b3cffcec/scratchpad/phase3-shots/final/page-*.jpeg`
(1440x900 and 390x844, light, taken 2026-11-28 04:53; no commit since has
touched those page bodies, only the nav and footer), the full homepage at
`.../phase3-shots/release/home-1440-light.png`, and
`.../phase3-shots/foundation/ft-webline-1440-dark-top.png`. What they show:
`/webline`, `/about`, `/grow`, `/tools`, `/case-studies` and the Fixible study
are still in the pre-3.5 look (tracked mono kickers over every heading, gold
gradient text, a radial glow and grain behind the `/webline` hero, ink-4 fine
print, pills, scroll-linked motion and fade-in reveals). Phase 4 moves all of
them into the Phase 3 world.

---

## 0. Amendments

Written 2026-11-29 by the plan critic, after checking this plan against the
spec (sections 2 to 7 and 10), PLAN.md 3 and 4, PHASE3_DESIGN.md (1 to 1.8, 12,
13), OWNER_CHECKLIST.md and the code at 9c9c894. Every amendment is also
applied in the body, so the body is the one document to build from; if a body
line still disagrees with an amendment, the amendment wins. Baseline on the
untouched tree: `npx tsc --noEmit` passes and `node docs/3.5/grep-gate.mjs`
prints `GREP GATE: PASSED`. The dev server did not answer on port 3000 during
the critique, so nothing below was measured in a browser.

**A1. Pages that end in a dark band put the newsletter under the footer links (WEBLINE, ABOUT, CASES; rule in 2.2 and 4.2).** `/webline`, `/about` (in its layout), `/case-studies` and every study (in the case studies layout) render `<Footer newsletter="after" />`. `/tools`, the calculator, `/start`, the legal pages, the guides, the blog and the 404 keep the default. The rhythm rule now names the pages that do not end in a band: `/tools` and the calculator (their last section carries "Book a call"), `/grow/welcome` (the booking section is the close) and the 404. Why: Phase 3 moved the newsletter under the links on the homepage so the band stays the last call to action (PHASE3_DESIGN 13); every Phase 4 band has the same job, and the default block puts a filled Subscribe button straight under it. The rule as first written also contradicted 3.5.2 and 3.6.

**A2. The footer's small print joins the Phase 3 world (SITE).** SITE now owns `components/NewsletterSignup.tsx` and `components/CanadianBadge.tsx`, for styling only: the newsletter disclaimer and the badge's block tagline go from 12px to 14px; the newsletter success box loses its gold tint and gold circle (1px line-strong box on surface, the Check icon in ink); the block variant's Subscribe button hovers to `bg-ink-2`, not gold; its ArrowRight gets `aria-hidden`. Behaviour does not change (fields, the honeypot named `website`, the POST, the messages), and nobody submits the form. Why: both render on every page with the site footer and had no owner; as they are, the phase acceptance (nothing under 14px carries text, gold only in its six jobs) fails on every such page.

**A3. Case study template: no repeated summary, labelled story parts, a fixed rhythm, an h1 that stays the largest heading (CASES).** (1) The separate summary section goes. `summary` stays in the data for `llms.txt`; the intro already says it on the first screen (KeyFoby's and Stoneworks' intro and summary are close to word for word, so the page printed the same paragraph twice in a row). (2) The owner's words (the quote, or its placeholder outside production) and the video move into section 1, columns 1 to 8 under the byline; under 1024 they follow the facts. (3) The story is a `<div id="story">` with the bone tone and L bottom padding (top padding 0, it continues the header), and each part is its own ``<section id={part.id} aria-labelledby={`${part.id}-title`}>`` with its h2: a HomeSection around several h2s had nothing to be labelled by. (4) Sources become the story's last part (only with stats), so no section appears or disappears mid-page: study (bone), story (bone), FAQ (paper), more (bone, or paper when a study has no FAQ), band. (5) Every h2 on a study page uses the `homeType.h3` classes and the band uses `headingSize="section"` (A4), so the h1 (34 to 52px) is never smaller than a heading under it. (6) The facts sit label above value at every width (values such as "The website and the Google and AI search work" do not fit beside a label in four columns). (7) Source links use `ExternalLink` as it is: it takes no `rel`, and a cited survey needs no nofollow.

**A4. `CallBand` takes a heading size (SITE, S0.6).** `headingSize?: "band" | "section"`, default `"band"` (`homeType.bandH2`); `"section"` uses `homeType.h2`. Case study pages pass `"section"`. Why: A3 (5).

**A5. Case study copy (CASES; OWNER CALL for the disc wording).** KeyFoby: the `before` body drops "Before the website" (section 6 dates nothing; the heading says where he started); the `reviews` body and FAQ 3 call his Review Magnet a round tap disc, as its photo and alt show, never a stand and never with a QR code (owner confirms, section 6 #17); FAQ 1 becomes "How is KeyFoby related to Tekmadev?" (a "client?" question answered with "family business" reads as a dodge); `for-you` says "a website built to rank" (not "a website that ranks", a result). Stoneworks: the `for-you` answer no longer says the landing page "decides" conversions. Hub: the lede no longer promises an "up against" part (only Fixible has one); each row's industry and location line moves under the title (above it, it was a kicker); "More builds" moves to the foot of the studies section under a 1px rule, as on the homepage, instead of a paper band holding one line. Share card: `alt` is the constant `Case study by ${business.name}` (`alt` is a static export; a per-study alt needs `generateImageMetadata`, which moves the image URL the Article JSON-LD points at). Exact strings in 3.3 and 3.4.

**A6. `ledgerSectionClass` for two or three items is `"py-3 md:py-3 lg:py-0"` (SITE, S0.5).** `cn` merges per breakpoint, so `"py-3 lg:py-0"` left the ledger size's `md:py-10` in place (40px plus the rows' own padding from 768 to 1023).

**A7. /webline mechanics (WEBLINE).** (1) The sticky bar and its spacer render only when `money` is set and `product.purchasable` is true: the not-purchasable label ("Book a call to get started") does not fit beside the price at 360px. (2) `CheckoutButton` gains `wrapperClassName` (default today's `inline-flex flex-col items-start gap-2`); the buy card passes `flex w-full flex-col gap-2`, because the inline-flex wrapper shrinks to the button and `w-full` cannot fill the card. (3) With the new variants, the not-purchasable link uses ArrowRight and `buttonLabelClass` and reports `book_call_click` with the button's `location` (every "Book a call" is tracked, 2.2); the old variants keep their glyph for the admin. (4) `CheckoutNotice` sits at the top of section 1, above the grid: under the grid, a buyer back from Stripe on a phone found "Payment received" a screen and a half down. (5) While Plus is on sale, the three Care statements follow both cards as one fine-print paragraph (columns 1 to 8); the body only placed them for the no-Plus case. (6) `compare.intro` ends "Here is how the four usually compare." ("what each one usually leaves to you" is untrue of the agency column). (7) `config/products.ts`: also add `"/llms.txt"` to `webline_plus.revalidate` and `review_magnet.revalidate` (llms.txt now prints both prices; `webline` already lists it). (8) Delete `webline.stack.careNote` only once `grep -rn "careNote" app components` lists nothing outside `components/webline` (GROW's current welcome page reads it until GROW's rewrite lands); otherwise leave it and report it waiting. (9) The sticky bar's root carries `data-sticky-bar` (A8).

**A8. Focus never lands under the /webline sticky bar (SITE, `app/globals.css`).** Under 1024px, `html:has([data-sticky-bar])` gets `scroll-padding-bottom: calc(80px + env(safe-area-inset-bottom))`, as `[data-home-page]` has (WCAG 2.4.11).

**A9. /grow and /grow/welcome (GROW).** (1) `growPage.meta.description` gains the ad-spend sentence (spec 5: say it wherever Grow is described). (2) The welcome page also reads `getDisplayProduct(WEBLINE_ID)` in the same `Promise.all` (`.catch(() => null)`) for `monthly?.trialDays ?? 30`: `HomePrices` carries no start delay and the price line prints `{days}`. (3) `<WelcomeGreeting />` is its own line (a block, one line tall) at the start of the lede, so the name arriving after hydration never re-wraps the sentence (a layout shift). (4) "Best fit for you" sits on the first card's label row (right side, 14px ink-2), not as a second label above the label. (5) `WelcomeBooking` renders the shared `CalendarSlot` (A10) once the session is read, with `embed={{ prefill, metadata }}` and `fallbackLocation="welcome_fallback"`: the fallback's 15 seconds start when the calendar starts loading (box within 1200px, or `#book`), never at mount, and the loading skeleton matches the homepage. (6) The header phone pill gets `aria-label` "Call 1-866-966-1988" (`navCopy.callPrefix` and `business.phone.display`), since under 640px its text is only "Call".

**A10. `CalendarSlot` takes the embed's props (SITE, S0.11).** `CalendarSlot({ children, embed, fallbackLocation })`: `embed?: BookingEmbedProps` is spread on `LazyBookingEmbed`, `fallbackLocation?: string` becomes `CalendarFallback`'s `location`. The homepage passes neither and renders exactly as today. Why: A9 (5).

**A11. /tools demo and calculator controls (TOOLS).** `ToolsDemo` also copies the hero behaviour the body left out (from `components/home/Hero.tsx`, read only; its hooks are private, so copy, never import or edit them): on a chip change and on the button, bring the figure into view when under 60% of it is visible (`scrollIntoView({ block: "nearest" })`, smooth unless reduced motion); with reduced motion or no `data-motion`, a chip change announces the new conversation at once (no run to wait for); `demo_engaged` fires once per chip change and once per press. The calculator restyle covers every control: number wrappers, selects and text inputs all drop `outline-none`, `focus:border-gold` and the gold ring (the global ring, or a `focus-within` outline on wrappers); the consent checkbox uses `accent-[var(--color-ink)]`; Lock and Check icons are ink-3; the result panel's line reads `c.plan.panel` (it reads `c.plan.heading` today, which becomes the section h2).

**A12. /about (ABOUT).** (1) Each result row prints the result's `body` (`config/home.ts` `results`) between the title and the facts: Stoneworks' "We built the site. The owner ran his own ads to it." lives only there; a facts table alone paraphrases it. (2) `metaDescription` is rewritten (the old one mixed tenses). (3) "We put in writing only what we control" takes its last sentence from `writingItems(goLive)[1].title` and the first two from `brand.promises`, so it follows D1 and D2 with the homepage. (4) The band's secondary link shows only while the calculator is live (`toolById("revenue-leak")?.live`).

**A13. llms.txt (SITE).** (1) Also read `getDisplayProduct("webline")` (`.catch(() => null)`) for `monthly?.trialDays ?? 30` ("starting {days} days after you buy"). (2) "Selected results" prints a result's case study line only while that study is published. (3) "What we put in writing" prints `brand.promises[0]`, `brand.promises[1]` and `writingItems(goLive)[1].title`.

**A14. D1 and D2 do not flip everywhere (record and owner checklist).** 1.1 #2 said the switch flips the go-live wording "everywhere at once". It does on every Phase 4 page, `llms.txt` and the homepage. Four places outside Phase 4 keep their own words and change by hand when D1 or D2 is decided: the Webline checkout message Stripe shows (`config/products.ts` `webline.checkout.submitMessage`), the Webline welcome email (`lib/mail/welcome.ts`), the portal onboarding page and the portal lead home. Section 6 #15.

**A15. Deviation recorded (1.5 #6).** Webline Plus appears on `/webline` only while it is on sale; the spec bullet says "add Webline Plus". Layout and code ship now (1.4 #3).

**A16. Share cards are judged as rendered (SITE S0.13, WEBLINE, CASES).** `next/og` bundles only Geist Regular (`node_modules/next/dist/compiled/@vercel/og/Geist-Regular.ttf`) and no other font file is in the repo, so `fontWeight: 800` renders at 400. Keep the code as written; open `/opengraph-image`, `/webline/opengraph-image` and each `/case-studies/{slug}/opengraph-image` with the capture tool (a GET to localhost) and read them: no headline line may wrap (Stoneworks' first line is the longest) and the footer must fit on one line. A bold face needs a font file and the `fonts` option, a later decision.

**A17. Deletions that wait on another package (all).** Where 4.9 says a deletion waits (`components/webline/Reveal.tsx`, `webline.stack.careNote`, `proofResultSentence`, the rail keyframes), its owner leaves it and reports it waiting; the integrator makes it after all six packages have handed back. SITE lands first and cannot delete what others still import.

**A18. KeyFoby is a client, and we helped build his ads (owner decisions, 2026-11-29; added by the integrator).** Every KeyFoby line in this body that says "Family business" or "He ran his own ads" (1.3, 2.2, 3.2, 3.4.3, 3.5.2, sections 6 and 7) is superseded: he is a client, shown as "Client" wherever a relationship is shown, and his line is "We built the website and its search rankings, and helped build his ads. He ran the ads himself." The rule and its reasons are `docs/3.5/PLAN.md` 4.20; what changed in the code is under "Integration (as built)" at the end of this file. The body keeps the old rows as the plan the builders worked from.

---

## 1. Scope and decisions

### 1.1 The spec's Phase 4 bullets

| # | Spec bullet (section 7, Phase 4) | Package | How |
|---|---|---|---|
| 1 | `/webline`: remove payment plans | WEBLINE | Phase 1 removed them. Phase 4 keeps it that way and verifies (grep gate, page text, JSON-LD `acceptedPaymentMethod` card only) |
| 2 | `/webline`: replace "ready before you are" with the go-live line | WEBLINE | Already gone. Every go-live sentence on the Phase 4 pages and in `llms.txt` comes from `config/home.ts` (`weblineGoLiveBullet(goLive)`, `writingItems(goLive)`), so owner decisions D1 and D2 flip them with the homepage. Four texts outside Phase 4 keep their own words (A14) |
| 3 | `/webline`: add Webline Plus | WEBLINE | A Webline Plus card inside the Care section and one FAQ item, shown only while Plus is on sale (same rule as the homepage), prices from the products table. Recorded as deviation 1.5 #6 (A15) |
| 4 | `/webline`: add the included Review Magnet | WEBLINE, SITE | In the buy card, in "What you get", in the FAQ, in the share card, in the Product JSON-LD features, and in the Terms' Webline package (SITE, for counsel) |
| 5 | `/webline`: label prices CAD | WEBLINE | Every price is `formatMoney(cents, currency, { code: true })` through `getHomePrices()`; nothing printed from code |
| 6 | `/webline`: keep the real refund terms, drop "zero risk" | WEBLINE | The design approval text stays word for word with Terms 5A; "zero risk" is already gone |
| 7 | `/webline`: reframe from "startup website" to any business that needs to be found | WEBLINE | New h1, meta, keywords, share card, fit list; "startup" leaves the title, description, h1 and share card |
| 8 | `/about`: developers first, since 2019, Hamilton and Ottawa; the engineering and marketing-technology framing belongs here | ABOUT | New h1 and "What does Tekmadev build?" section; the only page that may say "marketing technology" |
| 9 | `/about`: founders photo and co-founder name are placeholders | ABOUT, SITE | Superseded by Phase 3: the founder's real portrait and the owner-confirmed name "Rafi" are in `config/home.ts` `founders`. Rafi has no photo; the shared founders card is complete without it (no bracket text needed) |
| 10 | `/case-studies`: one page each for KeyFoby, Fixible and Stoneworks to the standard of the Fixible page, each with the three facts | CASES | New template in the Phase 3 world; two new entries; Fixible restyled and its copy fixed |
| 11 | `/case-studies`: Down2Detail and Dessert Shot appear as builds only | CASES | "More builds" row on the index, names only, no result |
| 12 | `/grow`: stripped-navigation landing page for paid traffic, rewritten to the new Grow; asks for a business that books jobs, can take on more work and will fund its own ad spend; no guarantee | GROW | New copy and layout, the "Who Grow is for" list, the form unchanged in its mechanics |
| 13 | `/tools`: list all three tools | TOOLS | Deviation (1.5 #1): only live tools are listed, plus the missed-call demo as a working section |
| 14 | Move Guides, Blog and the newsletter out of the top navigation into the footer | SITE | Phase 3 already took them out of the desktop nav; Phase 4 takes Guides and Blog out of the phone menu too, so they live in the footer only. The newsletter already lives only in the footer |
| 15 | Keep `llms.txt` and `sitemap.ts` in step | SITE | Section 4.4 and 4.5 |

### 1.2 Follow-ups from Phase 3, PLAN and the owner checklist

| Source | Item | Package |
|---|---|---|
| PHASE3_DESIGN 5.4 and the comment in `components/home/Results.tsx` | KeyFoby and Stoneworks result cards link to their case studies once the pages exist | SITE (`config/home.ts` `caseStudySlug`) |
| PHASE3_DESIGN 5.6 | `config/webline.ts` `webline.home` is dead copy | WEBLINE deletes it |
| PHASE3_DESIGN 5.6, 3 | `app/llms.txt` reads the loop and the FAQ from `config/home.ts`; then `systemSteps` and `faqs` leave `config/site.ts` | SITE |
| PHASE3_DESIGN 6 and 13 | Skip links on the other pages | SITE (shared `SkipLink`, Nav) and every layout owner (`<main id="main">`) |
| PHASE3_DESIGN 13 | `<main>` is not focusable at rest; the skip link sets `tabindex=-1` for its jump | SITE (`SkipLink`), every layout owner |
| PLAN 5, claim 3 | `components/webline/Hero.tsx` runs `useScroll`/`useTransform`; the brand rule says no parallax | WEBLINE (rewrite, no scroll-linked motion) |
| PLAN 6.3 risks | Fixible is the strongest proof for a website product; the Webline stack did not list the included Review Magnet | WEBLINE |
| PLAN 6.4 risks | Stoneworks owner quote is a placeholder until supplied | CASES (through `<Placeholder>`) |
| PLAN 6.2 rows 30, 32 to 49 | `/grow` and `/grow/welcome` copy: off-canon h1s, "12 automatic follow-ups", "The Growth System", gold gradient headlines | GROW |
| OWNER_CHECKLIST, "Counsel: the included Review Magnet" | `/webline` mentions it in Phase 4; the Terms' Webline package lists it; counsel reviews | WEBLINE, SITE, integrator (checklist) |
| OWNER_CHECKLIST, "Does KeyFoby's disc have a QR code?" | Still open: no Phase 4 page says his disc has a QR code | CASES, WEBLINE (rule in 3.1 and 3.4) |
| OWNER_CHECKLIST, "Free tools" | Review link generator and AI search checker stay `live: false` until Phase 5 | TOOLS (no change to the flags) |
| PHASE2_DESIGN item 7 | The Webline Stripe description does not mention the included magnet | WEBLINE (`config/products.ts`, one string) |
| PHASE2_DESIGN line 471 | "Phase 4 prints the Plus line on /webline" | WEBLINE (and the comment in `config/products.ts`) |

### 1.3 Release lead decisions, built in

| Decision | Where it lands |
|---|---|
| `/tools` lists only live tools (`config/tools.ts` `live`); the missed-call demo is a short standalone section on `/tools` reusing the homepage phone demo; nothing names or links to an unbuilt tool in production | TOOLS 3.6; SITE S0.7, S0.10, S0.12 |
| Every public page gets `<main id="main">` and one shared "Skip to content" link, homepage pattern | SITE S0.1, 4.1; every layout owner |
| Guides, Blog and the newsletter live in the footer only, on every page | SITE 4.2 |
| Homepage KeyFoby and Stoneworks result cards link to their new studies | SITE S0.12; CASES publishes the studies |
| `llms.txt` reads the loop and the FAQ from `config/home.ts` and covers every Phase 4 page; the sitemap lists every new indexable page | SITE 4.4, 4.5 |
| `/for/*` and `/grow` in the sitemap | Decided in 4.5: both stay out |
| `/start` noindexed and out of the sitemap | Unchanged (SITE checks) |
| Terms' Webline package lists the 1 included Review Magnet; on the owner checklist for counsel | SITE 4.8; section 6 |
| `config/webline.ts` `webline.home` removed | WEBLINE |
| KeyFoby's relationship is "Family business."; on a study the facts are labelled; never claim his disc has a QR code; founder captions from `config/home.ts` `founders` | CASES, ABOUT, WEBLINE, SITE |
| `/grow` form keeps its mechanics exactly (honeypot `website`, real field `site_url`, session and welcome routing, booking attached to the lead, tracking, the sending state) | GROW 3.5 |
| Webline checkout (`CheckoutButton` and `/api/checkout`) keeps working unchanged | WEBLINE 3.1 |

### 1.4 Decisions this plan takes, and why

1. **One shared toolkit, built first by SITE (section 2.4, "S0").** Every page reuses the homepage's parts: `HomeSection`, `SectionHead`, `ButtonLink`, `Money`, `MonoLabel`, the ledger, the result cards' `Facts`, the founders card, the FAQ disclosure, a dark closing band. Pages that copy classes drift; pages that import do not.
2. **Prices on `/webline` come from `getHomePrices()`** (`components/home/ui/prices.ts`), the same reader the homepage uses. It never prints the config fallback, and while serving it keeps the last good page if the table cannot be read. `/webline` stops printing the config default amount when the row is missing (today it does).
3. **Webline Plus shows only while it is on sale** (the care levels list it), exactly like the homepage Plus line. Until the owner settles D3 and ticks "Offered at the care step", `/webline` shows no Plus card in production. The code and the layout ship now.
4. **The client rail is retired.** `components/ClientRail.tsx` draws a gold viewfinder that advances on its own: gold as decoration and motion nobody asked for, both outside the Phase 3 world. Its only consumer is `/grow` (through `components/sections/Clients.tsx`). `/grow` shows the homepage's three result cards instead, and GROW deletes `Clients.tsx`, `ClientRail.tsx` and `config/clients.ts` (all three move to GROW's ownership for that reason). The logos stay in `public/` untouched. Reversible from git (commit 9c9c894).
5. **`components/FounderCard.tsx` moves to SITE.** After Phase 4 only the guides use it (`components/GuideArticle.tsx`); `/about` and `/grow/welcome` use the homepage founders card. SITE makes its caption come from `founders.people[0]`, so every page reads the founder's caption from one place.
6. **Copy lives in config.** Strings now hardcoded in pages move to their config file: `/grow` and `/grow/welcome` into `config/grow.ts`, the `/tools` hub into `config/tools.ts`, the not-found page into `config/site.ts`, the Webline checkout notices into `config/webline.ts`. The demo section's copy goes into `config/home.ts` next to `demo` (SITE), because SITE's `llms.txt` and TOOLS' page both read it.
7. **The missed-call demo is not added to `config/tools.ts` `items`.** That list feeds the homepage "Free tools" section, and the homepage's own hero is the demo. `/tools` shows the live tools list and then the demo section.
8. **Share cards move into the world** (bone paper, ink type, one rule; no glows, no gradient text, no fake gradient logo square). One frame, `lib/og-frame.tsx` (SITE), used by the root card, the `/webline` card and the case study cards. Every one of those files has to change for content anyway.
9. **Inner page h1s get one role, `pageH1`** (40 to 72px). Case study h1s are long sentences and use the section h2 scale (34 to 52px); on a study page every h2 then uses the `homeType.h3` classes and the closing band `headingSize="section"`, so no heading is larger than the h1 (A3, A4).
10. **No new motion.** Hover and focus feedback (M4), the FAQ open animation (M5) through the shared disclosure, the `/webline` sticky bar (M6 pattern) and the reused phone demo (M1, M2) on `/tools`. Every `Reveal`, `whileInView`, `useScroll`, entrance slide and glow goes.
11. **Stoneworks has no city.** Section 6 gives none, so its study prints none and its schema has no address. The owner is asked (section 6).
12. **KeyFoby's and Stoneworks' "what we built" details are owner gaps.** The studies print only section 6 facts plus what is true by definition; one bracket placeholder per study asks for the site details. Placeholders never render in production.
13. **"Is Tekmadev an agency?" stays in the About FAQ.** It asks the question people type and answers "No. We are a team of developers." It never calls Tekmadev an agency. Phase 1 kept it.
14. **`/grow` keeps a slim header and footer** (logo, phone, theme toggle; legal links and cookie settings). It is the one page without the site nav and the site footer, so Guides, Blog and the newsletter are not on it. A stripped-navigation landing page (spec) wins over "footer on every page".

### 1.5 Deviations from the spec

| # | Spec | This plan | Reason |
|---|---|---|---|
| 1 | `/tools`: list all three tools | Live tools only (the calculator today), plus the working missed-call demo section | Release lead decision; the review link generator and the AI search checker have no pages until Phase 5, and nothing may link to a page that does not exist |
| 2 | `/about`: founders photo and co-founder name are placeholders | Real founder portrait, "Rafi" by name, no photo for Rafi, no bracket text | Phase 3 already has the photo and the owner-confirmed name; the card is designed to work with one photo |
| 3 | Move Guides, Blog and newsletter to the footer | Also removed from the phone menu; `/grow` has neither the nav nor the site footer | Release lead decision (footer only); `/grow` is the stripped landing page |
| 4 | (Not asked) | Share cards restyled | Each touched card must follow the rules; one frame keeps them consistent |
| 5 | `/grow` copy lives in the page today | Moved to `config/grow.ts` | Spec 2: copy lives in config |
| 6 | `/webline`: add Webline Plus | The Plus card and the Plus FAQ show only while Plus is on sale (the care levels list it); until then `/webline` prints no Plus line in production | Plus is paused until counsel and D3 (owner checklist); printing an offer and a price nobody can buy would advertise what is not for sale. The homepage follows the same rule (A15) |

### 1.6 Out of scope for Phase 4 (named so nobody builds it)

The review link generator and the AI search checker (Phase 5); the tracking map, `track()`, Google and the Ads page (Phase 6); imagery generation of any kind (Phase 7); the content security policy in `next.config.ts` (Phase 6); `app/loading.tsx` (owner decision pending, do not touch); the Review Magnet's own public buy path and order confirmation page (owner checklist, before it goes on sale); emails (`lib/mail/*`, including the "growth system" wording in `lib/mail/grow.ts`); the guides and blog page bodies (only their layouts change); `/unsubscribe` (no nav to skip; its token page stays as is); the admin, the portal and `app/api/*`.

---

## 2. Shared foundation

### 2.1 How every builder works

- Load the skills `impeccable:impeccable` and `ui-ux-pro-max` with the Skill tool before any UI work, and apply them at full strength inside the Phase 3 world.
- Read section 0 (the amendments), your section of this file, section 2 in full, sections 4 and 5, and the files your section names. Builders do not need anyone else's page section.
- Copy comes only from `config/*.ts`. Components hold no marketing copy. Aria labels and other functional strings live in config too.
- Before node, npx or npm: `export PATH="$HOME/.nvm/versions/node/v22.12.0/bin:$PATH"`. Run from the repo root. `npx tsc --noEmit` and `node docs/3.5/grep-gate.mjs` are safe at any time. Do not run `npm run build` (the integrator builds). Do not install packages. Do not start or stop the dev server.
- Never submit a form, never click a checkout, buy or subscribe button, never POST anything, never write to the database, never commit, stage, push or change branches.
- Other builders edit files at the same time. A page that fails to compile for a moment may be someone else's work in progress: wait and retry before you blame your own code. A missing S0 export means SITE has not landed it yet: do other work and retry; never create it yourself.
- **Fixtures.** To see a state the database will not give you (Plus on sale, no prices, a magnet price, a KeyFoby video), pass a fixture object in your own page temporarily, marked with the comment `// PHASE4-FIXTURE` on the line, screenshot it, and remove it before you hand back. The integrator greps for `PHASE4-FIXTURE`.
- **Screenshots.** Use only the capture tool `node /private/tmp/claude-501/-Users-shajeed-Coding-Projects-NextJS-tekmadev3/a2886596-b124-47b7-ac95-be09b3cffcec/scratchpad/fix/cdp.mjs jobs.json outDir`. Job files and images go under `/private/tmp/claude-501/-Users-shajeed-Coding-Projects-NextJS-tekmadev3/a2886596-b124-47b7-ac95-be09b3cffcec/scratchpad/phase4/<package>/`. Check every page you change at 1440x900 and 390x844, light and dark, plus reduced motion where you have motion. Read every image you take. A typical job:

```json
[
  { "name": "about-1440-light", "url": "http://localhost:3000/about", "width": 1440, "height": 900, "theme": "light", "settle": 2500,
    "actions": [ { "type": "prescroll" }, { "type": "checks" }, { "type": "perf" }, { "type": "shot", "full": true, "scale": 0.5, "format": "jpeg" } ] },
  { "name": "about-390-dark", "url": "http://localhost:3000/about", "width": 390, "height": 844, "theme": "dark", "settle": 2500,
    "actions": [ { "type": "prescroll" }, { "type": "checks" }, { "type": "shot", "full": true, "scale": 0.5, "format": "jpeg" } ] }
]
```

  Full-page images are tall: crop them into parts of about 1100px before reading (as the planner did with Python and PIL) so text stays legible. `checks` reports horizontal overflow and targets under 44px; `perf` reports layout shifts and LCP.
- **Hand back** (your final message is data for the integrator): every file you created, changed or deleted; what you did not do and why; owner checklist items you need (exact wording); any change you need in a file you do not own (exact edit); the screenshots you took and what each shows; the output of `npx tsc --noEmit` and the grep gate.

### 2.2 The world every page inherits (PHASE3_DESIGN 1 to 1.8, 13)

**Paper and ink.** Bone paper (`bg-bg`), paper bands (`bg-bg-2` with a 1px rule top and bottom), ink type, ink rules. Cards are `bg-surface` with `border border-line-strong`, radius 24px, padding 24px (phones) and 32px (1024 and up). No shadows on anything but the phone in the demo. No nested cards. No gradients, glows, blur, grain, aurora, count-ups, marquees or pulsing dots. Dark mode is the same tokens flipped (class `dark` on `<html>`); check every page in both themes. The dark band (`HomeSection tone="band"`) is ink by day and the warm gold tint at night, never bone.

**Grid and spacing.** `Container` (`components/home/ui/Container.tsx`): content 1152px, side padding 20px under 640px and 32px from 640px. Columns: 12 from 1024px (gap 24px), 8 at 768 to 1023, 4 under 768 (gap 16px). Spacing scale (px): 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 72, 104, 136; nothing off the scale. Section padding through `HomeSection` sizes: `L` 80 / 104 / 136, `M` 64 / 88 / 104, `ledger` 32 / 40, and the new `top` (S0.2) 104 / 120 / 136 on top and 48 / 56 / 72 below (under 768 / 768 to 1023 / 1024 and up). More space above a heading than below it: 48px from a section head to its content from 1024, 32px under. To drop or change a section's padding, pass every breakpoint in `className` (for example `pt-0 md:pt-0 lg:pt-0`): `cn` merges per breakpoint, so `pt-0` alone leaves the `md:` and `lg:` values in place.

**Section rhythm.** The first section of every inner page is bone (`size="top"`). Then alternate bone and paper; never two paper sections touching (their rules would double). A page ends with its closing band (`CallBand`, S0.6, or its own band) directly above the footer, except `/tools` and the calculator (their last section carries "Book a call"), `/grow/welcome` (its booking section is the close) and the 404 (A1). A page that ends in a band renders `<Footer newsletter="after" />`: the newsletter sits under the footer links as one compact row, so the band stays the page's last call to action (the homepage rule, PHASE3_DESIGN 13). Every other page with the site footer keeps the default (`"first"`).

**Type roles** (`components/home/ui/type.ts`, `homeType`):

| Role | Class | Size | Use |
|---|---|---|---|
| Page h1 (new, S0.3) | `homeType.pageH1` | 40 to 72px, 800, leading 0.95, tracking -0.04em, balance | The h1 of every page but the homepage and the case studies |
| Section h2 | `homeType.h2` | 34 to 52px, 800, 0.98 | Section heads; also the case study h1 |
| Band h2 | `homeType.bandH2` | 40 to 72px | Inside a dark band only |
| h3 | `homeType.h3` | 26 / 30px, 700 | Offer cards, the case study section h2s |
| h3 small | `homeType.h3Small` | 24 / 26px | Result cards, rows |
| Lede | `homeType.lede` | 18 / 20px, ink-2, max 34em | Under a page h1 |
| Intro | `homeType.intro` | 16 / 17px, ink-2 | Section intros |
| Body | `homeType.body` | 16px, 1.6, ink-2, max 65ch | Paragraphs (FAQ answers 62ch) |
| Fine print | `homeType.fine` | 15px, 1.45, ink-3 | Notes, price lines, captions |
| Fact label / value | `homeType.factLabel` / `factValue` | 14 / 15px 600 | Fact tables, the three facts |
| Figure | `homeType.figure` | per use, tabular | Ledger figures, prices (through `Money`) |
| Mono label | `MonoLabel` | 11.5px, 0.16em, uppercase by CSS | Only the list below |
| Sequence number | `homeType.seq` | 12px mono, gold-deep | "What we put in writing" 01 to 03 only |

Headings `text-wrap: balance`, paragraphs `pretty`. Tabular numerals on every figure, price, phone number and date. Nothing smaller than 14px carries text; ink-3 is the lightest text colour (ink-4 and ink-5 never carry text or meaningful icons: they fail contrast).

**Mono labels, the complete Phase 4 list.** The offer card labels (Webline, Webline Care, Webline Plus, Convert, "Grow · the full system", Custom work), "More builds", the tool labels from `config/tools.ts` ("60 seconds", "New"), the "Show me this for" legend (inside `IndustryChips`) and the phone's missed-call line (inside `PhoneDemo`). Nothing else is mono. No kicker or eyebrow above any heading, anywhere. The `.eyebrow` class and `Eyebrow` component are not used on any Phase 4 page.

**Gold has six jobs and no others** (PHASE3_DESIGN 1.3): "ready" and "to book." (the homepage h1, and the last line of the root share card); the booked card in the phone; the loop; the Grow card's 1px `border-gold-mid` (`/60` in dark) and its gold-deep label; sequence numbers (writing 01 to 03); focus rings and inline text links (gold-deep light, gold dark). Never: gold gradient text (`gold-gradient-text`), gold tints behind table columns, gold selected states, gold check icons, gold icon tiles, gold glows.

**Buttons and links.** `ButtonLink` and `Button` (`components/home/ui/ButtonLink.tsx`): `primary` (ink pill), `secondary` (outline), `onBand` (inside a band); `md` 44px, `lg` 56px; icons `arrow`, `play`, `replay`. One filled button per section. Inline links: gold-deep (gold in dark), underline 1px, offset 3px. External links: `ExternalLink` (new tab, ArrowUpRight, "(opens in a new tab)" for screen readers). Internal route links that need tracking: `TrackedLink`. Standalone links and buttons are at least 44x44px; inline links inside sentences are exempt but sit on 1.45 line height or more. Focus: the global `:focus-visible` ring (2px `--color-focus`, offset 2px; `--color-band-focus` inside a band); never remove it, never replace it with a gold border.

**Tracking.** Every tracked click goes through `homeTrack` (`components/home/ui/track.ts`), either by the `track` prop of `ButtonLink`, `Button`, `TrackedLink`, `LocalLink` and `ExternalLink`, or by calling `homeTrack` in a client component. Events: `book_call_click` (any "Book a call"), `phone_click` (any `tel:`), `cta_click` (other internal or external links worth counting), `demo_engaged` (the demo only). Locations are short, stable snake case (`{page}_{place}`), listed per page in section 3. `CheckoutButton`, `GrowForm` and `RevenueLeakCalculator` keep their own events exactly. No new event names (Phase 6 owns the map); never report a click as a lead.

**Icons.** `lucide-react` only, stroke 2, 16px in buttons and rows, 20px in the nav, always `aria-hidden` with the meaning in text. ArrowRight (internal actions), ArrowUpRight (external and row links), Phone, Plus (FAQ), Play and RotateCcw (demo), Check and Minus (fit lists, ink and ink-3). No icon in a coloured circle or tile.

**Imagery.** Only existing assets: `public/images/hero/*.jpg` (not used outside the homepage in Phase 4), `public/images/review-magnet/review-magnet.jpg` (owner decision: keep it, never replace it, never report it as a problem; its alt is `reviewMagnet.image.alt` in `config/home.ts`), `public/images/assets/kazi.webp` (through `next/image` only, never the original), the logos in `public/images/logo/`. No generated images in Phase 4. Every image through `next/image` with `sizes`, lazy unless it is the LCP.

**Motion.** Phase 4 adds no new motion. Allowed: M4 hover and press feedback (the icon moves 2px, the label sinks 1px, colours 150ms; the control never moves), M5 the FAQ open (through `FaqDisclosure`), the `/webline` sticky bar (M6 pattern), the phone demo (M1, M2) on `/tools` through the existing components. No text or section animates in; everything is visible on first paint and without JavaScript; reduced motion leaves colour changes only.

**Accessibility floors.** One h1 per page; h2 per section; no skipped levels; every section is `<section id aria-labelledby>`. Touch targets 44px. Text contrast 4.5:1 (body and fine print), 3:1 for large text and meaningful icons. No horizontal scroll at 390. Body measure 65 to 75ch at most. No layout shift (CLS under 0.01 on load). Keyboard order matches the eye at 390 and 1440.

**Voice and truth.** Section 2 of the task brief and PLAN 3 apply to every string, alt text, title, description, JSON-LD field and share card. In particular: no U+2014 em dash and no en dash in prose; no "!"; no emoji; no "agency" or "marketing company" for Tekmadev; no vendor behind the service; no three-fragment headlines; no "not X, but Y"; "marketing technology" and "MarTech" on `/about` only; "Book a call" is the call to action; a customer's result is a booking; "Shajeed I." and "Rafi"; prices only from the tables, always with CAD; no payment plan wording; no retired guarantee wording; no delivery day count; KeyFoby always with "We built the website and its search rankings. He ran his own ads. Family business." (its review numbers with "Family business."), Fixible always with "our own repair shop", Stoneworks always with "We built the site. The owner ran his own ads to it." and "Client"; Down2Detail and Dessert Shot are names only.

### 2.3 Components to import (read only unless you own them)

| Path | Export and signature | Use |
|---|---|---|
| `components/home/ui/Container.tsx` | `Container({ className, children })` | Page width |
| `components/home/ui/HomeSection.tsx` | `HomeSection({ id, labelledBy, tone?: "bone" \| "paper" \| "band", size?: "L" \| "M" \| "ledger" \| "top", aliasIds?, contained?, className?, containerClassName?, children })` | Every section (`top` arrives in S0.2) |
| `components/home/ui/SectionHead.tsx` | `SectionHead({ id, title, intro?, layout?: "split" \| "stack", className? })` | h2 plus intro |
| `components/home/ui/PageHeader.tsx` (S0.4) | `PageHeader({ id?, title, lede?, children?, className? })` | First section of an inner page |
| `components/home/ui/ButtonLink.tsx` | `ButtonLink({ href, variant?, size?, icon?, track?: { event, location, props? }, id?, className?, children })`, `Button(...)` | Pills |
| `components/home/ui/button-styles.ts` | `buttonClass(variant, size, className)`, `buttonLabelClass` | Plain `<a>` or `<button>` in server code, and `CheckoutButton` |
| `components/home/ui/MonoLabel.tsx` | `MonoLabel({ as?, tone?: "muted" \| "gold", id?, className?, children })` | The 2.2 list only |
| `components/home/ui/Money.tsx` | `Money({ value, size?: "lg" \| "md", className? })` | A live price, "$997 CAD" split |
| `components/home/ui/ExternalLink.tsx` | `ExternalLink({ href, children, className?, iconClassName?, track? })` | Off-site links |
| `components/home/ui/TrackedLink.tsx` | `TrackedLink({ href, track, className?, children })` | Internal links with tracking |
| `components/home/ui/LocalLink.tsx` | `LocalLink({ href, track?, ...anchor })` | `tel:` links with tracking from server components |
| `components/home/ui/track.ts` | `homeTrack(event: "book_call_click" \| "phone_click" \| "demo_engaged" \| "cta_click", props)` | Every tracked click (Phase 6 re-points it) |
| `components/home/ui/type.ts` | `homeType` | Type roles |
| `components/home/ui/prices.ts` | `getHomePrices(): Promise<HomePrices>` (server only) | Live prices |
| `components/home/ui/Ledger.tsx` (S0.5) | `Ledger({ items, className? })`, `ledgerSectionClass(count)`, type `LedgerEntry` | Figure, label, source note |
| `components/home/ui/CallBand.tsx` (S0.6) | `CallBand({ id?, heading, body?, location, secondary?, headingSize?: "band" \| "section" })` | Closing band, "Book a call" to `/#book`; case studies pass `headingSize="section"` (A4) |
| `components/home/ui/ToolList.tsx` (S0.7) | `ToolList({ tools, location, className? })` | Ruled tool rows |
| `components/home/ui/FaqDisclosure.tsx` (S0.8) | `FaqDisclosure({ items, className? })` | Native details FAQ, first open |
| `components/home/a/ResultCards.tsx` | `Facts({ facts, labels, layout: "feature" \| "card", className? })`, `FeatureResultCard({ copy, video, labels, titleHref? })`, `ResultCard({ copy, labels, titleHref?, after? })` | The three facts and result cards |
| `components/home/b/FoundersCard.tsx` | `FoundersCard({ profiles?: boolean })` (prop in S0.9) | Founder portrait, both captions, the statement |
| `components/home/b/CalendarFallback.tsx` | `CalendarFallback({ location?: string })` (prop in S0.11) | Calendar failure line |
| `components/home/b/CalendarSlot.tsx` | `CalendarSlot({ children?, embed?: BookingEmbedProps, fallbackLocation?: string })` (props in S0.11, A10) | The calendar box with its skeleton, 15s fallback and `#calendar` region (GROW's welcome page) |
| `components/home/Placeholder.tsx` | `Placeholder({ text, className? })` (server only) | The only way bracket text reaches a page |
| `components/home/PhoneDemo.tsx` | `PhoneDemo({ variant, replayToken, onFinished? })` | The demo phone (TOOLS) |
| `components/home/IndustryChips.tsx` | `IndustryChips({ value, onChange, prefetch?: boolean })` (prop in S0.10) | "Show me this for" (TOOLS) |
| `components/home/hero/ConversationText.tsx`, `components/home/hero/conversation.ts` | `ConversationText({ variant })`, `conversationAnnouncement(v)` | Screen-reader copy of the demo (TOOLS) |
| `components/SkipLink.tsx` (S0.1) | `SkipLink()` | The skip link (Nav, `/grow` layout) |
| `components/Nav.tsx`, `components/Footer.tsx` | `Nav()`, `Footer({ newsletter?: "first" \| "after" })` | Site chrome; `newsletter="after"` on every page that ends in a band (2.2, A1) |
| `components/JsonLd.tsx` | `JsonLd({ data })` | JSON-LD |
| `lib/seo.ts` | `crumbsJsonLd`, `faqPageJsonLd`, `aboutPageJsonLd`, `productJsonLd`, `caseStudyJsonLd`, `socialMeta`, `itemListJsonLd` (S0.14) | Metadata and schema |
| `lib/og-frame.tsx` (S0.13) | `OgFrame(props)`, `OG_SIZE` | Share cards |
| `config/home.ts` | `results`, `start`, `writing`, `faqItems`, `faq`, `goLive`, `weblineGoLiveBullet`, `plusLine`, `booking`, `founders`, `reviewMagnet`, `demo`, `hero`, `variants`, `variantById`, `ledgerItems` (S0.5), `toolsDemo` (S0.12), `NO_PRICES`, `fill`, `homeA11y` | Shared copy |
| `config/site.ts` | `business`, `canadian`, `brand`, `heroStat`, `proofWins`, `portfolioBuilds`, `navCopy` | Company facts |

### 2.4 S0: what SITE builds first

SITE lands these before anything else, in this order, and tells nobody (there is no channel): other packages code against the signatures here. Each item keeps the homepage rendering exactly as it does today (screenshot `/` at 390, 768 and 1440 before and after S0; the integrator compares).

**S0.1 `components/SkipLink.tsx` (new) and `components/Nav.tsx`.**

```tsx
"use client";

import { navCopy } from "@/config/site";

/**
 * "Skip to content", first in the tab order on every public page (WCAG 2.4.1).
 * <main id="main"> is not focusable at rest (a click on plain text must never
 * move the Tab start point to the top), so it takes tabindex=-1 for this one
 * jump and gives it back when focus moves on. The link's own #main navigation
 * still scrolls and updates the address. Rendered by Nav on every page that
 * has the site header, and by the /grow layout.
 */
function focusMain() {
  const main = document.getElementById("main");
  if (!main) return;
  main.setAttribute("tabindex", "-1");
  main.focus({ preventScroll: true });
  main.addEventListener("blur", () => main.removeAttribute("tabindex"), { once: true });
}

export function SkipLink(): React.JSX.Element {
  return (
    <a
      href="#main"
      onClick={focusMain}
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[70] focus:inline-flex focus:h-11 focus:items-center focus:rounded-full focus:bg-ink focus:px-5 focus:text-[15px] focus:font-medium focus:text-bg"
    >
      {navCopy.skip}
    </a>
  );
}
```

In `components/Nav.tsx`: delete `focusMain` and the `{home ? (<a href="#main" ...>) : null}` block; render `<SkipLink />` as the first element of the fragment on every page. Nothing else in Nav changes in S0.

**S0.2 `components/home/ui/HomeSection.tsx`.** Add `"top"` to `SectionSize` and to `SIZE`: `top: "pt-[104px] pb-12 md:pt-[120px] md:pb-14 lg:pt-[136px] lg:pb-[72px]"`. It clears the fixed 64px and 72px header.

**S0.3 `components/home/ui/type.ts`.** Add, after `bandH2`:

```ts
  /** The h1 of every page but the homepage (Phase 4): 40 to 72px. */
  pageH1: "font-display text-[clamp(40px,5.6vw,72px)] font-extrabold leading-[0.95] tracking-[-0.04em] text-balance",
```

**S0.4 `components/home/ui/PageHeader.tsx` (new).**

```tsx
import { cn } from "@/lib/cn";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { homeType } from "@/components/home/ui/type";

/**
 * The first section of every page but the homepage (Phase 4): the page's one
 * h1, its lede and its actions, clear of the fixed site header. Columns 1 to 9
 * from 1024px, one column under. Bone, like every first section.
 */
export function PageHeader({
  id = "page",
  title,
  lede,
  children,
  className,
}: {
  /** Section id; the h1 is `${id}-title`. */
  id?: string;
  title: string;
  /** Inline content only: it renders inside a <p>. */
  lede?: React.ReactNode;
  /** Actions or a fine-print line, under the lede. */
  children?: React.ReactNode;
  className?: string;
}): React.JSX.Element {
  return (
    <HomeSection id={id} labelledBy={`${id}-title`} size="top" className={className}>
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-9">
          <h1 id={`${id}-title`} className={cn(homeType.pageH1, "text-ink")}>
            {title}
          </h1>
          {lede ? <p className={cn(homeType.lede, "mt-6 max-w-[34em] lg:mt-7")}>{lede}</p> : null}
          {children ? <div className="mt-8 lg:mt-10">{children}</div> : null}
        </div>
      </div>
    </HomeSection>
  );
}
```

**S0.5 The ledger.** In `config/home.ts`: add `export type LedgerId = "keyfoby-leads" | "keyfoby-reviews" | "fixible" | "built";`, give `LedgerItem` a required `id: LedgerId`, set the four ids on `proof.items` in their current order (keyfoby-leads, keyfoby-reviews, fixible, built; no text changes), and add:

```ts
/** Ledger items by id, in the order asked. Throws on an unknown id, so a renamed item fails the build. */
export function ledgerItems(ids: readonly LedgerId[]): LedgerItem[] {
  return ids.map((id) => {
    const item = proof.items.find((x) => x.id === id);
    if (!item) throw new Error(`config/home: no proof item with id "${id}"`);
    return item;
  });
}
```

New `components/home/ui/Ledger.tsx`: `export type LedgerEntry = { figure: string; label: string; note: string };` and `export function Ledger({ items, className }: { items: readonly LedgerEntry[]; className?: string }): React.JSX.Element`, the `<ul role="list">` and `<li>` markup moved out of `components/home/ProofLedger.tsx`. Behaviour: four items render exactly as the homepage ledger does today (rows under 640, 2x2 from 640, one row of four from 1024); two or three items render as rows under 1024 and one row of two or three columns from 1024, with the same rules between cells, figure 44px (56px from 640), label 17px 600 ink, note `homeType.fine` max 34ch. No links, icons or motion. `ProofLedger` keeps its `HomeSection` and its visually hidden h2 and renders `<Ledger items={proof.items} />`. Also export `ledgerSectionClass(count: number): string`, the section padding override a ledger band needs because its cells carry the vertical padding: four items `"py-3 sm:py-0 md:py-0"` (today's ProofLedger value), two or three items `"py-3 md:py-3 lg:py-0"` (A6: every breakpoint the ledger size sets must be overridden, or `md:py-10` survives the merge). Other pages render `<HomeSection id=... labelledBy=... tone="paper" size="ledger" className={ledgerSectionClass(items.length)}>` around a visually hidden h2 and the `Ledger`.

**S0.6 `components/home/ui/CallBand.tsx` (new).**

```tsx
import { booking } from "@/config/home";
import { business } from "@/config/site";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { ButtonLink } from "@/components/home/ui/ButtonLink";
import { LocalLink } from "@/components/home/ui/LocalLink";
import { TrackedLink } from "@/components/home/ui/TrackedLink";
import { homeType } from "@/components/home/ui/type";

const BAND_LINK =
  "-mx-2 inline-flex min-h-11 items-center rounded-[12px] px-2 text-[16px] font-medium text-on-band underline decoration-on-band/45 transition-[text-decoration-color] duration-150 hover:decoration-on-band";

/**
 * The closing call to action on every page but the homepage (Phase 4): the
 * homepage's dark band, without the calendar. "Book a call" goes to the
 * homepage booking band (/#book), where the calendar is. `location` is the
 * tracking location of every control in the band. `headingSize="section"`
 * sets the h2 at the section scale, for pages whose h1 is smaller than the
 * band scale (the case studies), so the h1 stays the largest heading.
 */
export function CallBand({
  id = "call",
  heading,
  body = booking.body,
  location,
  secondary,
  headingSize = "band",
}: {
  id?: string;
  heading: string;
  body?: string;
  location: string;
  secondary?: { label: string; href: string };
  headingSize?: "band" | "section";
}): React.JSX.Element {
  return (
    <HomeSection id={id} labelledBy={`${id}-title`} tone="band" size="M">
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-8">
          <h2 id={`${id}-title`} className={headingSize === "section" ? homeType.h2 : homeType.bandH2}>
            {heading}
          </h2>
          <p className="mt-6 max-w-[30em] text-[18px] leading-[1.5] text-on-band-2 text-pretty lg:mt-7 lg:text-[20px]">{body}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2 lg:mt-10">
            <ButtonLink href="/#book" variant="onBand" size="lg" icon="arrow" track={{ event: "book_call_click", location }}>
              {booking.cta.label}
            </ButtonLink>
            <LocalLink href={`tel:${business.phone.tel}`} track={{ event: "phone_click", location }} className={BAND_LINK}>
              {booking.phoneLead}&nbsp;<span className="whitespace-nowrap tabular-nums">{business.phone.display}</span>
            </LocalLink>
            {secondary ? (
              <TrackedLink href={secondary.href} track={{ event: "cta_click", location }} className={BAND_LINK}>
                {secondary.label}
              </TrackedLink>
            ) : null}
          </div>
        </div>
      </div>
    </HomeSection>
  );
}
```

**S0.7 `components/home/ui/ToolList.tsx` (new).** `export function ToolList({ tools, location, className }: { tools: readonly HomeTool[]; location: string; className?: string }): React.JSX.Element | null`: the `<ul>` under the 2px ink rule, the `ToolItem` rows and the one/two/three layout logic, moved out of `components/home/FreeTools.tsx` unchanged; the tracking becomes `{ event: "cta_click", location, props: { tool: tool.id } }`. Returns `null` for an empty list. `FreeTools` renders `<ToolList tools={live} location="tools" />` (the homepage keeps its tracking location `tools`).

**S0.8 `components/home/ui/FaqDisclosure.tsx` (new).** `export function FaqDisclosure({ items, className }: { items: readonly { q: string; a: string }[]; className?: string }): React.JSX.Element`: the `FaqList` wrapper and the `<details>` markup moved out of `components/home/HomeFAQ.tsx` unchanged (first item open with `data-initial`, summary 18 / 20px 600, Plus icon turning 45 degrees, answer 17px ink-2 max 62ch, `faq.module.css` M5), keyed by `q`. The answer renders exactly the string it is given (the FAQPage JSON-LD must match it character for character). `HomeFAQ` renders `<FaqDisclosure items={items} className="border-t border-line-strong lg:col-span-8 lg:col-start-5" />`.

**S0.9 Founder profiles.** New `components/home/ui/ProfileMark.tsx`: `export function ProfileMark({ network }: { network: FounderProfile["network"] }): React.JSX.Element`, the LinkedIn and Instagram SVG paths moved out of `components/FounderCard.tsx` (viewBox 0 0 24 24, stroke currentColor, width 2, `aria-hidden`). In `config/home.ts` add `profileLabel: "{name} on {network}"` to `founders` (and to its type). `components/home/b/FoundersCard.tsx` becomes `FoundersCard({ profiles = false }: { profiles?: boolean })`: with `profiles`, a row of 44x44 round outline links follows the captions (one per `business.privacyOfficer.profiles` entry; `target="_blank"`, `rel="me noopener noreferrer"`, `aria-label` = `fill(founders.profileLabel, { name: business.privacyOfficer.name, network: p.label })` + " " + `homeA11y.externalSuffix`; icon 16px ink-3, hover ink). Without `profiles` the card renders exactly as today.

**S0.10 `components/home/IndustryChips.tsx`.** Add `prefetch = true` to the props; when `false`, `onPointerEnter` and `onFocus` do not call `prefetchHeroImage` (the `/tools` demo has no photos to warm).

**S0.11 `components/home/b/CalendarFallback.tsx` and `components/home/b/CalendarSlot.tsx`.** `CalendarFallback`: add `location = "band_fallback"` to the props and use it for both tracked links. `CalendarSlot` (A10): add two optional props, `embed?: BookingEmbedProps` (type from `components/BookingEmbed.tsx`), spread on `<LazyBookingEmbed {...embed} />`, and `fallbackLocation?: string`, passed as `<CalendarFallback location={fallbackLocation} />` (undefined keeps the default). Nothing else changes: same box, skeleton, timer (it starts when the box comes within 1200px or on `#book`), `id="calendar"` region and label. The homepage passes neither prop and renders exactly as today. GROW's welcome page uses it (3.5.2).

**S0.12 `config/home.ts` copy.** Set `results.keyfoby.caseStudySlug: "keyfoby"` and `results.stoneworks.caseStudySlug: "stoneworks"` (the cards link only while `getCaseStudy(slug)?.published`, so this is safe before CASES lands). Add the demo section's copy, after `demo`:

```ts
/** The missed-call demo as a section of its own on /tools (Phase 4). Also llms.txt. */
export const toolsDemo = {
  id: "missed-call-demo",
  /** Its name in lists (the /tools ItemList JSON-LD, llms.txt). */
  name: "Missed-call demo",
  heading: "Watch a missed call turn into a booking.",
  body: "Pick your kind of business and press play. When you miss a call, the system texts the caller back, answers the question, offers two times and books the one they pick. Every call, form and message gets a reply in under a minute, day or night.",
  book: "Book a call",
  /** One sentence for llms.txt. */
  summary: "A sample conversation on the free tools page: pick a kind of business and watch a missed call get a text back, two times offered and a booking made. A client's own conversation is written around their services, prices and hours.",
} as const;
```

**S0.13 `lib/og-frame.tsx` (new).** The one share card frame. Satori needs `display: flex` on every element with children.

```tsx
import { business, theme } from "@/config/site";

export const OG_SIZE = { width: 1200, height: 630 } as const;

/**
 * The share card frame (Phase 4): bone paper, ink type, one rule. No glows,
 * gradients or gradient text. `lines` is one sentence set on up to three
 * lines; `accentLast` sets the last line in gold-deep (the root card only,
 * where it says "to book.").
 */
export function OgFrame({
  label,
  lines,
  accentLast = false,
  note,
  footerLeft,
  footerRight,
}: {
  label: string;
  lines: readonly string[];
  accentLast?: boolean;
  note?: string;
  footerLeft: string;
  footerRight?: string;
}): React.JSX.Element {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: theme.bg,
        color: theme.ink,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        fontFamily: "Geist, Inter, system-ui, sans-serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", fontSize: 34, fontWeight: 800, letterSpacing: -0.8 }}>{business.name}</div>
        <div style={{ display: "flex", fontSize: 22, color: theme.ink3 }}>{label}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 84, fontWeight: 800, letterSpacing: -3.2, lineHeight: 0.98 }}>
          {lines.map((line, i) => (
            <span key={i} style={{ color: accentLast && i === lines.length - 1 ? theme.goldDeep : theme.ink }}>
              {line}
            </span>
          ))}
        </div>
        {note ? <div style={{ display: "flex", fontSize: 26, color: theme.ink3, lineHeight: 1.3, maxWidth: 980 }}>{note}</div> : null}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: `1px solid ${theme.lineStrong}`,
          paddingTop: 24,
          fontSize: 20,
          color: theme.ink3,
        }}
      >
        <span>{footerLeft}</span>
        {footerRight ? <span>{footerRight}</span> : null}
      </div>
    </div>
  );
}
```

The face (A16): `next/og` bundles only Geist Regular, so the 800 weights above render at 400 until a bold font file and the `fonts` option are added (a later decision). Keep the code; judge `/opengraph-image` as it renders (capture tool, a GET to localhost): the three headline lines and the footer each stay on one line, and the letter spacing may loosen for the regular weight.

**S0.14 `lib/seo.ts`.** Add:

```ts
/** A list of pages (the case study index, the free tools page). Names and URLs only: no offer, no rating. */
export function itemListJsonLd(name: string, items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, url: it.url })),
  };
}
```

and change `caseStudyJsonLd` for the new `CaseStudy` type (3.4.2): `headline: [study.h1, study.h1Accent].filter(Boolean).join(" ")`; inside `about`, emit `address` only when `study.about.address` is not null (`{ "@type": "PostalAddress", addressLocality: a.locality, addressRegion: a.region, addressCountry: a.country }`); everything else as today (no rating, no review, `parentOrganization` only with `ownedByCompany`). Between this change and CASES' type change `npx tsc --noEmit` may fail; whichever lands second makes it pass. Neither package edits the other's file.

### 2.5 The ownership rule

Every file has exactly one owner (section 5). A builder never edits, renames, formats or deletes a file it does not own, even for a one-character fix. A change you need in someone else's file goes in your hand-back as an exact edit; the plan already lists every cross-package change it expects (S0 and section 4). Reading and importing any file is fine.

---

## 3. Pages

### 3.1 `/webline` (WEBLINE)

**Reader and action.** A business owner who needs a website that gets found: a new business, a business with a site that brings nothing in, a startup. Arrives from the homepage "Get Webline", `/grow/welcome`, ads and search. The action is to buy now (`CheckoutButton`), or to book a call.

**Sections in order.**

| # | Id (aliases) | Tone, size | 1440 | 390 |
|---|---|---|---|---|
| 1 | `top` | bone, `top` | Columns 1 to 7: h1 (`pageH1`), lede, the "See what's included" secondary button (`md`, to `#included`). Columns 8 to 12: the buy card, top-aligned with the h1 | h1, lede, the buy card, then the "See what's included" button |
| 1b | (none) | inside section 1, at its top, above the grid (A7) | `CheckoutNotice` line when `?checkout=` is present (role `status`, paper tone rule box, 16px ink), 32px above the h1, columns 1 to 8. It appears after hydration and pushes the hero down in that state only; accepted, because a buyer back from Stripe must read it without scrolling | same, full width |
| 2 | `proof` | paper, `ledger` | Visually hidden h2; `Ledger` of three: `ledgerItems(["fixible", "keyfoby-leads", "built"])`; under it, a row after a 1px rule: `MonoLabel` "More builds", the `portfolioBuilds` names (Down2Detail as `ExternalLink`, Dessert Shot plain ink-2), then a `TrackedLink` "See the case studies" to `/case-studies` | Ledger rows; the builds row wraps |
| 3 | `included` | bone, `L` | `SectionHead` split; the ten items as a ruled list in two columns (each item an h3 17px 600 ink and a 16px ink-2 body, 20px vertical padding, 1px rules) | One column |
| 4 | `process` | paper, `L` | `SectionHead` stack; four steps in four columns under a 2px ink rule; each: the "when" label (`factLabel`), h3 `h3Small`, body | One column, steps as rows with 1px rules |
| 5 | `care` | bone, `L` | `SectionHead` split (heading, the care body as intro); the Care card (columns 1 to 6) and, while Plus is on sale, the Plus card (7 to 12), equal height, then the three Care statements as one fine-print paragraph under both cards (columns 1 to 8, 24px below, A7); without Plus the Care card takes columns 1 to 7 and the three Care statements sit in 9 to 12 as a ruled list | Cards stacked, then the statements |
| 6 | `compare` (`problem`) | paper, `L` | `SectionHead` split; the four-column table; then the WordPress and Wix h3, intro and table (`id="wordpress-or-wix"` kept) | Each row as a block, Webline first (today's phone pattern, restyled) |
| 7 | `writing` (`guarantee`) | bone, `M` | Columns 1 to 6: h2 and the three writing items (gold-deep 01 to 03, `homeType.seq`); columns 8 to 12: `FoundersCard` | List, then the card |
| 8 | `fit` | paper, `M` | h2; two columns: "Webline is for" (Check icons, ink) and "Webline is not for" (Minus icons, ink-3) | Stacked |
| 9 | `faq` | bone, `M` | h2 in columns 1 to 4, `FaqDisclosure` in 5 to 12 | Stacked |
| 10 | `get-started` | band, `L` | Columns 1 to 8: band h2, body, the buy button (`CheckoutButton` variant `band`, `pillLg`), the pay line, the reassurance line, then "or call {phone}" and "Book a call" links | Same, stacked |

Then `<Footer newsletter="after" />` (A1) and, only when the sticky bar renders (`money` set and `product.purchasable`, A7), the spacer `<div aria-hidden className="h-[calc(72px+env(safe-area-inset-bottom))] lg:hidden" />` and the sticky bar.

**The buy card (section 1).** `article` with `aria-labelledby`, surface, 1px line-strong, radius 24, padding 32 (24 on phones). Contents in order: `MonoLabel` "Webline"; the price block (`Money size="lg"` with `weblinePrice`, then `homeType.fine` "once, then {careMonthly} a month for hosting and care, starting {days} days after you buy"; with no care price "once, then a monthly plan for hosting and care"; with no Webline price no block at all); the five bullets as rows with 1px rules (`hero.bullets` plus `weblineGoLiveBullet(goLive)` last); the buy control in `<div id="webline-buy" className="mt-6">` (`CheckoutButton` variant `ink`, size `pillLg`, full width through `wrapperClassName="flex w-full flex-col gap-2"` plus `className="w-full"` (A7), location `hero`, label "Get Webline for {price}", or "Get Webline" with no price); then two fine-print lines.

**Copy sheet** (`config/webline.ts`; keys are paths in `webline`; "keep" means the current string, unchanged).

| Id | Exact string | Rests on |
|---|---|---|
| `meta.title` | Webline: a website that gets your business found | Spec 7 Phase 4 (reframe) |
| `meta.description` | A custom website for your business with SEO, GEO and AEO built in: up to 5 pages, copy written for you, launched on your domain, 1 Review Magnet included. | Spec 5 (Webline, 1 magnet included); Terms 5A scope |
| `meta.keywords` | website for small business; local business website; website design Canada; SEO website; AI search optimized website; GEO AEO website; Webline; Tekmadev | Reframe |
| `hero.title` (h1) | A website that gets your business found. | Spec 5 promise "A website that gets found"; reframe |
| `hero.ogLines` | "A website that" / "gets your business" / "found." (joined they must equal `hero.title`; the card throws at build if not) | Same |
| `hero.lede` | We design and write a custom website for your business, set it up so Google and AI search can find it and cite it, and launch it on your domain. After launch, Webline Care keeps it fast, secure and up to date. | Terms 5A; PLAN 3.1 |
| `hero.included` | See what's included | Existing secondary |
| `hero.cardLabel` | Webline | PHASE3 1.7 offer label |
| `hero.once` | once, then {monthly} a month for hosting and care, starting {days} days after you buy | PLAN 3.6 |
| `hero.onceNoCare` | once, then a monthly plan for hosting and care | PHASE3 2.7 rule (no price, no number) |
| `hero.bullets` | Custom site of up to 5 pages, copy written for you / Set up for Google and AI search / Launched on your domain, with SSL / 1 Review Magnet included | Terms 5A; spec 5; homepage bullets |
| go-live bullet | `weblineGoLiveBullet(goLive)`: today "Live as soon as your onboarding is finished" | Spec 5 guarantees 3; D1 |
| `hero.cta` / `hero.ctaWithPrice` | Get Webline / Get Webline for {price} | Existing CTA |
| `hero.fine` | Paid in full by card at checkout. / Approve the design concept, or get a full refund. | PLAN 3.6; spec 5 guarantees 1 |
| `checkoutNotice.success` | Payment received. Your client portal invite is on its way to your inbox, so give it a few minutes. Set your password and fill in the 15-minute intake. {goLive}. | Existing text; go-live from the switch |
| `checkoutNotice.cancelled` | Checkout cancelled, and no charge was made. Webline is here whenever you are ready. | Existing, without the "build slot" promise |
| `proof.srHeading` (visually hidden h2) | Proof | PHASE3 2.4 |
| proof cells | `ledgerItems(["fixible", "keyfoby-leads", "built"])` from `config/home.ts`, verbatim | Spec 6 rows Fixible, KeyFoby, Company |
| `proof.buildsLabel` | More builds | PHASE3 1.7 |
| `proof.caseStudiesLink` | See the case studies | New UI copy |
| `stack.heading` (h2) | Everything your website needs to get found, built and launched for you. | Reframe of the existing h2 |
| `stack.intro` | One price covers the design, the writing, the search setup and the launch. You fill in a 15-minute form about your business, and we do the rest. | Existing "15 min" fact |
| `stack.items[0]` | Custom modern design / Designed around your brand from a blank page, with dark mode, motion and type that looks the part. | Existing |
| `stack.items[1]` | Up to 5 pages, copy written for you / Home, about, services, contact and one more. Headlines and pages that say what you do and why it matters. You answer a short form, and we write. | Terms 5A |
| `stack.items[2]` | SEO foundation / Keyword-mapped pages, titles and descriptions, schema markup, a sitemap and Search Console: the groundwork Google needs to index and rank you. | Terms 5A |
| `stack.items[3]` | GEO and AEO layer / Generative engine optimization and answer engine optimization: llms.txt, FAQ markup and entity-rich copy, so ChatGPT, Perplexity and Google AI can find you and cite you when someone asks. | Terms 5A |
| `stack.items[4]` | Fast and mobile-first / Made with a modern web framework, served from a fast global network and built to pass Core Web Vitals, so pages load quickly on any phone. | Existing |
| `stack.items[5]` | Lead capture built in / A contact form to your inbox, click-to-call, a booking link and analytics, so visits turn into conversations. | Terms 5A |
| `stack.items[6]` | Launched on your domain / DNS, SSL and redirects from your old site if you have one, plus a walkthrough video so you can edit anything. | Terms 5A |
| `stack.items[7]` | 1 Review Magnet included / A custom-branded stand with a tap chip and a QR code that opens your Google review page. We make it with your business name and ship it to you in Canada or the United States. | Spec 5; `config/products.ts` review_magnet `includes` |
| `stack.items[8]` | 30 days of post-launch fixes / Send us a typo, a broken link or a photo to swap, and we fix it at no charge for 30 days after launch. | Terms 5A; agreement summary |
| `stack.items[9]` | Google Business Profile setup guide / The step-by-step we use with every local client, so your map listing and your website work together. | Existing bonus |
| `process.heading` (h2) | What happens after you pay. | New, no day count |
| `process.steps[0]` | Today / Pay and brief / Checkout takes two minutes, and your portal invite lands in your inbox. You set up hosting and care (nothing more is charged that day), fill in a 15-minute form about your business and upload your logo. | Existing |
| `process.steps[1]` | Next / We write and design / We map your keywords, write your pages and design your homepage. You get on with running your business. | Existing, "startup" removed |
| `process.steps[2]` | Your call / You approve the concept / The homepage design lands in your portal. Approve it, or tell us exactly what to change, and we revise it once, free. | Terms 5A |
| `process.steps[3]` | After onboarding / You are live / Pages built, search set up, submitted to Google and Bing and launched on your domain, with a walkthrough video so you can edit anything. | Existing |
| `care.heading` (h2) | Once it is live, Webline Care looks after it. | PLAN 3.6 |
| `care.intro` | keep `care.body` (Software goes out of date. ... and make your small edits when you ask.) | Existing |
| `care.label` | Webline Care | Offer label |
| `care.priceNote` | a month, starting {days} days after you buy. | Existing |
| Care includes | `getProductMeta("webline")?.care?.includes` (config/products.ts), verbatim | One source |
| `care.points` | keep the three: Webline Care is required for as long as we host your site. / It is month to month. / If you cancel, we move the site to hosting in your name when you ask. | PLAN 3.6 |
| `care.plus.label` | Webline Plus | Offer label |
| `care.plus.lead` | Pick Webline Plus instead of Webline Care when you want missed calls and reviews handled too. | Spec 5 (Plus) |
| `care.plus.priceNote` | a month | |
| `care.plus.setup` | plus a one-time {plusSetup} setup | PHASE3 2.15 #13 (setup beside the monthly) |
| Plus includes | `getProductMeta("webline_plus")?.care?.includes`, verbatim | One source |
| `care.plus.note` | You choose your care plan at the care step in your client portal, after you buy Webline. | `config/products.ts` (care level, portal only) |
| `compare.heading` (h2) | How Webline compares. | New |
| `compare.intro` | A template builder, a freelancer or an agency can each build you a website. Here is how the four usually compare. | Replaces the "Problem" section ("agency" names other firms); A7 |
| `compare.columns`, rows | keep, except: the Webline "Time to live" cell is `weblineGoLiveBullet(goLive)`; the Webline "Price" cell is "{price} once, then {monthly} a month", or "One payment, then a monthly plan" with no price | Existing; D1; price rule |
| `platforms` | keep every string (owner-added, sourced) except the Price cell rule above | Commit 74619aa |
| `writing.heading` (h2) | What we put in writing. | PHASE3 2.10 |
| `writing.items[0]` | 01 / Approve the design concept, or get a full refund. / You see your homepage design before we build anything else. If you do not love it, we revise it once at no charge. If you still do not want to go ahead, we refund the build fee in full. Once you approve it, we build the rest, and from then on the build fee is non-refundable. | Terms 5A, word for word in substance |
| `writing.items[1]` | 02 / Webline Care is month to month. / It is required for as long as we host your site. If you cancel, we move the site to hosting in your name when you ask. | PLAN 3.6 |
| `writing.items[2]` | 03 / The site is yours. / Once it is paid for, the website, its design and its copy are yours, and your domain stays in your name. | Terms 5A ownership |
| `guarantee.headline` | Approve the design concept, or get a full refund. (kept: the portal Plans page reads it) | Portal dependency |
| `fit.heading` (h2) | Is Webline right for you? | Existing eyebrow, as the h2 |
| `fit.yes.title` / items | Webline is for / A business that needs to be found by people searching for what it does / A new business that needs a real website before its first customers / Anyone with a template site that has never brought in a lead / Owners who want to show up on Google and in AI answers | Reframe |
| `fit.no.title` / items | Webline is not for / Online stores with hundreds of products / Web apps, portals or anything with logins / Sites of 20 pages or more, which we scope on a call / Anyone who wants to skip the 15-minute intake form | Existing |
| `faqs.heading` (h2) | Straight answers. | Homepage `faq.heading` |
| FAQ 1 | What exactly is included in Webline? / A custom-designed website of up to 5 pages with the copy written for you, the SEO foundation (metadata, schema markup, sitemap, Search Console), the GEO and AEO layer for AI search (llms.txt, FAQ markup, entity-rich copy), lead capture (contact form, click-to-call, booking link, analytics), launch on your domain with SSL, a walkthrough video, 30 days of post-launch fixes and 1 Review Magnet. After launch, Webline Care hosts and maintains it for {monthly} a month, starting {days} days after you buy. With no care price (`aNoCare`): the same, ending "...Webline Care hosts and maintains it for a monthly fee, starting {days} days after you buy." | Terms 5A |
| FAQ 2 (new) | What is the Review Magnet? / A custom-branded stand for your counter or van, with a tap chip and a QR code. A customer taps it with their phone, or scans it, and lands on your Google review page. One comes with Webline, made with your business name. | Spec 5; products config |
| FAQ 3 | keep "Why not just build it on WordPress or Wix?"; `aNoCare` replaces "and look after it for {monthly} a month." with "and look after it on a monthly plan." | Existing, sourced |
| FAQ 4 | keep "What do SEO, GEO, and AEO mean?" | Existing |
| FAQ 5 | When will my site be live? / {goLive}. We start as soon as we have your intake form, your logo and access to your domain, and how long onboarding takes depends on your business. You follow every step in your portal, and nothing goes live until you have approved the design. | D1 switch; existing |
| FAQ 6 to 8 | keep "I don't have copy, photos, or a logo...", "Do I own the website?", "What is the {monthly} a month for, and can I cancel?" (`qNoCare`: "What is the monthly fee for, and can I cancel?") | Existing |
| FAQ 9 (only while Plus is on sale) | What is Webline Plus? / A care plan you can pick instead of Webline Care, at the care step in your client portal. It includes everything in Webline Care, a text back for missed calls, a review request after every job and monthly search upkeep for Google and AI search, for {plusMonthly} a month{plusSetupClause}. (`{plusSetupClause}` is ", plus a one-time {plusSetup} setup" when the setup is set, else empty) | Spec 5; products config |
| FAQ 10 to 12 | keep "What if I need more pages...", "What is the refund policy?", "Can I pay in US dollars?" | Existing |
| `finalCta.heading` (band h2) | Get your business found on Google and in AI search. | Reframe of the existing |
| `finalCta.body` / `bodyNoCare` | Two minutes at checkout and fifteen minutes on the intake form. Then a website built to rank, get cited and capture leads, with a team keeping it that way for {monthly} a month. / ...with a team keeping it that way, month to month. | Existing |
| `finalCta.payLine` / `payLineNoCare` | One payment, then {monthly} a month for hosting and care. / One payment. | PLAN 3.6 |
| `finalCta.reassurance` | Approve the design or get a full refund · Paid in full by card at checkout · Hosting and care, month to month (one line, middle dots, fine print on band) | Existing |
| `finalCta.phoneLead` / `finalCta.book` | or call / Book a call | PLAN 3.5 |
| `sticky.label` / `sticky.cta` | Webline / Get Webline | Existing |
| `sticky.line` / `sticky.lineNoCare` | Then {monthly} a month for care / One payment | PLAN 3.6 ("one payment" is on the card above; this line must fit one line at 360px) |

"startup" appears nowhere on the page. Every `{monthly}` with no care price reads "a monthly fee" (the `fillWebline` fallback) or uses its no-care variant.

**Data model (`config/webline.ts`).** Keep exported: `WEBLINE_ID`, `webline` (as const), `WeblineCompareValue`, `WeblineMoney`, `fillWebline`. Keep `webline.stack.items[].title` and `webline.guarantee.headline` (the portal Plans page reads both). Delete `webline.home`, `webline.problem`, `webline.bonuses`, `webline.proof.basisLabels`, `webline.proof.buildNote`, `hero.eyebrow`, `hero.lines`, `hero.accent`, `hero.sub`, `hero.secondary`, `hero.priceLine`, `hero.stats`, `stack.eyebrow`, `stack.priceLabel`, `stack.priceNote`, `stack.careNote` (only once `grep -rn "careNote" app components` lists nothing outside `components/webline`: GROW's current welcome page reads it until GROW's rewrite lands; otherwise leave it and report it waiting, A7, A17), every `eyebrow`/`cardEyebrow`, `guarantee.body`/`display`/`points` (their text moves to `writing.items[0]`), `faqs` becomes the shape below. New and changed shapes:

```ts
export type WeblineMoney = {
  price: string;            // "$997 CAD"
  currency: string;
  monthly: string | null;   // Webline Care, "$77 CAD"
  trialDays: number;
  plusMonthly?: string | null; // only while Plus is on sale
  plusSetup?: string | null;   // only when Plus has a setup above 0
};
// fillWebline also replaces {plusMonthly} and {plusSetup} ("" when missing) and {goLive} is NOT handled here:
// the page passes the resolved go-live sentence with fill() from config/home.ts.
export type WeblineFaq = { q: string; a: string; qNoCare?: string; aNoCare?: string; onlyWithPlus?: true };
// Every entry whose q or a holds {monthly} carries qNoCare / aNoCare for when no care price is printed.
// webline.faqs: readonly WeblineFaq[]
// webline.hero: { title; ogLines: readonly [string, string, string]; lede; included; cardLabel; once; onceNoCare; bullets: readonly string[]; cta; ctaWithPrice; fine: readonly string[] }
// webline.proof: { srHeading; buildsLabel; caseStudiesLink; ledger: readonly LedgerId[] }
// webline.care: { heading; body; label; priceNote; points: readonly string[]; plus: { label; lead; priceNote; setup; note } }
// webline.process: { heading; steps: readonly { when; title; body }[] }
// webline.writing: { heading; items: readonly { n: "01" | "02" | "03"; title; body }[] }
// webline.fit: { heading; yes: { title; items }; no: { title; items } }
// webline.compare: { heading; intro; firstHeader; columns; rows; priceNoPrice: "One payment, then a monthly plan" }
// webline.finalCta: { heading; body; bodyNoCare; cta; ctaWithPrice; payLine; payLineNoCare; reassurance: readonly string[]; phoneLead; book }
// webline.sticky: { label; cta; line; lineNoCare }
// webline.checkoutNotice: { success; cancelled }
```

Add a resolver used by both the FAQ and its JSON-LD: `export function weblineFaqItems(m: { monthly: string | null; trialDays: number; plusMonthly: string | null; plusSetup: string | null }, goLiveSentence: string): { q: string; a: string }[]`. The page always builds `m` (from `prices` and `product.monthly?.trialDays ?? 30`), even when no Webline price prints. The resolver drops `onlyWithPlus` items when `plusMonthly` is null, uses `qNoCare` / `aNoCare` when `monthly` is null, fills `{monthly}`, `{days}`, `{plusMonthly}`, `{plusSetupClause}` and `{goLive}`, and never leaves a token or the phrase "a monthly fee a month" in the output.

`config/products.ts` (these edits, nothing else): `webline.stripe.description` becomes "Custom-designed website with the SEO, GEO, and AEO foundation built in. Up to 5 pages, copy written for you, launched on your domain, and 1 Review Magnet included. You own the site, its design and its copy."; `webline_plus.revalidate` becomes `[...HOME_FAMILY_PATHS, "/llms.txt"]` and `review_magnet.revalidate` the same (A7: `llms.txt` now prints the Plus line and the magnet price; `webline` already lists it); the comment above `webline_plus.revalidate` says the homepage family, `/webline` (its `path`, always revalidated) and `llms.txt` print Plus.

**Components.**

- `app/webline/page.tsx`: server. `const [product, prices] = await Promise.all([getDisplayProduct(WEBLINE_ID), getHomePrices()]);` `notFound()` when `product` is null. Build `money: WeblineMoney | null` only when `prices.weblinePrice` is set (`price: prices.weblinePrice`, `monthly: prices.careMonthly`, `trialDays: product.monthly?.trialDays ?? 30`, `plusMonthly: prices.plusMonthly`, `plusSetup: prices.plusSetup`). `const goLiveSentence = weblineGoLiveBullet(goLive)`; `const faqMoney = { monthly: prices.careMonthly, trialDays: product.monthly?.trialDays ?? 30, plusMonthly: prices.plusMonthly, plusSetup: prices.plusSetup }`. Render `JsonLd`s, `<Nav />`, `<main id="main" className="relative bg-bg text-ink outline-none">` with the ten sections, `</main>`, `<Footer newsletter="after" />` (A1), then, only when `money && product.purchasable` (A7), the spacer and `<StickyBar ... />`. Keep `export const revalidate = 600`.
- `components/webline/Hero.tsx`: rewrite as a server component (no `"use client"`, no Motion, no `useScroll`, no glow or grain); props `{ productId, purchasable, money, goLiveSentence }`.
- `components/webline/Sections.tsx`: rewrite into the sections above (split into several files under `components/webline/` if clearer). No `Reveal`, no `Section`, no `Eyebrow`, no gold tints, no `ShieldCheck`. Comparison tables: Webline column highlighted with `bg-ink/[0.04]` and `font-semibold text-ink`, header in ink; tick `Check` in ink, cross `X` in ink-3, each with its sr-only "Yes"/"No" (keep that pattern); the table keeps its horizontal scroll container from 640 only, with the phone block pattern under 640.
- `components/webline/CheckoutButton.tsx`: behaviour unchanged (the fetch to `/api/checkout`, attribution, `trackMeta("InitiateCheckout")`, `captureEvent("begin_checkout")`, the redirect, the loading state "Opening secure checkout" with `BlackHole`, the error text with `role="alert"`, the not-purchasable fallback link). The admin Test mode page uses `variant="outline" size="sm"`, so the existing variants and sizes stay exactly as they are. Add variants `ink` (`BUTTON_VARIANT.primary`), `line` (`BUTTON_VARIANT.secondary`), `band` (`BUTTON_VARIANT.onBand`) and sizes `pill` (`BUTTON_SIZE.md`) and `pillLg` (`BUTTON_SIZE.lg`) from `components/home/ui/button-styles.ts`; for the new keys the arrow is lucide `ArrowRight` 16px and the label sits in `buttonLabelClass`; the error line becomes 14px. Add `wrapperClassName?: string` for the wrapper `div` (default today's `inline-flex flex-col items-start gap-2`), so a caller can make the button fill its container (A7). The not-purchasable fallback keeps its text "Book a call to get started" and `/#book`; with the new variant keys it also uses ArrowRight and `buttonLabelClass` and calls `homeTrack("book_call_click", { location })` on click (A7). The old keys render exactly as today.
- `components/webline/StickyBar.tsx`: under 1024 only; rendered only when `money` is set and `product.purchasable` is true (A7); its root carries `data-sticky-bar` (A8). Visible when `#webline-buy` has scrolled above the top of the viewport (IntersectionObserver with `rootMargin: "0px 0px 100000px 0px"`, the `StickyBookBar` technique), `#get-started` is not in view, the consent banner is closed (`getConsent`, `globalPrivacyControl`, `CONSENT_EVENT`, `CONSENT_OPEN_EVENT` from `lib/consent.ts`, as `StickyBookBar` does) and no text field has focus. No scroll listener, no blur. Fixed bottom, `bg-bg`, 1px line-strong top rule, height 72px plus `env(safe-area-inset-bottom)`, z 40; left: "Webline · {price}" 15px 600 tabular over the `sticky.line` 14px ink-3 (both lines fit on one line each at 360px wide; never truncated with an ellipsis); right: `CheckoutButton` `ink`, `pill`, location `sticky`. In 240ms ease-out from `translateY(100%)`, out 180ms ease-in; reduced motion: opacity 150ms. Hidden state: `inert` and `aria-hidden`.
- `components/webline/CheckoutNotice.tsx`: keep the `?checkout=` reading and `captureEvent("checkout_success", ...)`; take `successText` and `cancelledText` as props (resolved on the server); restyle: a 1px line-strong box, radius 16, `bg-bg-2`, 16px ink, `role="status"`.
- `components/webline/Reveal.tsx`: delete once `grep -rn "webline/Reveal" app components` prints nothing (TOOLS removes its import). If TOOLS has not finished when you hand back, leave the file and say so.
- `app/webline/opengraph-image.tsx`: `OgFrame` with `label` "Webline", `lines` `webline.hero.ogLines` (assert that `lines.join(" ") === webline.hero.title`, throw otherwise), `note` "{price}, one payment. Then {monthly} a month for hosting and care." only when the products row exists (`product.inDb`), else no note; `footerLeft` `${business.domain}/webline`; `footerRight` "Up to 5 pages · copy written for you · 1 Review Magnet". `alt` = `Webline by ${business.name}: ${webline.meta.description}`. `app/webline/twitter-image.tsx` unchanged. Open `/webline/opengraph-image` with the capture tool and read it (A16): the three lines and the footer each stay on one line.

**States.** Price present; price missing (no price block, "Get Webline", the button falls back to "Book a call to get started" because `purchasable` is false, no Product JSON-LD, no sticky bar); price present but not purchasable, sales paused (price block, the fallback button, no sticky bar, A7); care price missing; Plus on sale (Plus card, Plus FAQ) and not on sale (neither); checkout loading and error; `?checkout=success` and `?checkout=cancelled`; sticky bar hidden at the top, shown after the card's button, hidden over the final band and while the cookie banner is open; reduced motion; dark.

**Metadata.** `title` `webline.meta.title`; `description` `webline.meta.description`; `keywords` `webline.meta.keywords`; `alternates.canonical` `https://www.tekmadev.com/webline`; `openGraph` `{ type: "website", url, title, description, siteName: "Tekmadev", locale: "en_US" }` (the image comes from the route's `opengraph-image`); `twitter` `{ card: "summary_large_image", title, description }`.

**JSON-LD.** `productJsonLd({ id, name: "Webline by Tekmadev", description: meta.description, path: "/webline", priceCents: prices.cents.webline, currency: prices.currency, image: "https://www.tekmadev.com/webline/opengraph-image", features: webline.stack.items.map(i => i.title), monthly: prices.cents.care !== null ? { amountCents: prices.cents.care, name: "Webline Care" } : null })` only when `prices.cents.webline !== null`; `faqPageJsonLd(weblineFaqItems(faqMoney, goLiveSentence))` (the same call the visible FAQ renders); `crumbsJsonLd([Home, Webline])`. No rating, review or Plus offer here.

**Tracking.** `CheckoutButton` (its own events, locations `hero`, `final`, `sticky`; its not-purchasable fallback link `book_call_click` with the same location, A7); "See what's included" no event; "See the case studies" `cta_click` `webline_case_studies`; Down2Detail `cta_click` `webline_builds` with `{ build: "down2detail" }`; band phone `phone_click` `webline_final`; band "Book a call" `book_call_click` `webline_final`.

**Placeholders.** None.

**Acceptance.** The h1 reads "A website that gets your business found."; "startup" is in no title, description, h1, heading or share card; every visible price ends in "CAD" and comes from `getHomePrices()` (a fixture with prices null shows no number anywhere on the page); "1 Review Magnet included" is in the buy card and in "What you get"; the Plus card and the Plus FAQ appear with a `PHASE4-FIXTURE` that sets `plusMonthly` and disappear without it; `grep -nE "useScroll|useTransform|whileInView|Reveal|motion/react|gold-gradient-text|eyebrow|grain|backdrop-blur|text-ink-4|text-ink-5" components/webline app/webline` prints nothing; the sticky bar has no `scroll` listener, is absent when the product is not purchasable, and keyboard focus never lands under it (A8); the buy card's button fills the card; `?checkout=success` shows its notice above the h1; JSON-LD has a Product only with a price, `acceptedPaymentMethod` card only, FAQPage equal to the visible FAQ; at 390 no horizontal scroll (both comparison tables included) and every control 44px; CLS under 0.01; the portal Plans page still type-checks (`webline.stack.items`, `webline.guarantee.headline`); the admin Test mode button still renders as before; the grep gate passes.

### 3.2 `/about` (ABOUT)

**Reader and action.** An owner checking who is behind the offer, and search and AI engines resolving the entity. The action is to book a call, or to read the case studies.

**Sections in order** (`app/about/page.tsx`, every string from `config/about.ts` unless named):

| # | Id | Tone, size | 1440 | 390 |
|---|---|---|---|---|
| 1 | `about` | `PageHeader` | h1, lede (`business.description`), actions: "Book a call" (primary, `lg`) and "See the case studies" (secondary, `lg`) | Stacked, buttons full width |
| 2 | `facts-ledger` | paper, `ledger` | Visually hidden h2; `Ledger` of three | Rows |
| 3 | `who` | bone, `M` | Columns 1 to 6: h2 and answer; columns 8 to 12: `<FoundersCard profiles />` | h2, answer, card |
| 4 | `why` | paper, `M` | `SectionHead` stack; answer (17px ink, 600) then two paragraphs (`homeType.body`), columns 1 to 8 | Stacked |
| 5 | `what` | bone, `L` | `SectionHead` split (h2, intro); five groups as a ruled list in two columns (title 17px 600 ink, text 16px ink-2) | One column |
| 6 | `different` | paper, `M` | `SectionHead` stack (h2, answer as intro); three rows (h3 17px 600, text 16px; the second ends with the inline link "Read our Terms") | Stacked |
| 7 | `results` | bone, `L` | `SectionHead` stack (h2, answer); three rows under a 2px ink rule, in `results.order`: the title (`h3Small`, plain text), the result's `body` from `config/home.ts` (`homeType.body`, 62ch; it carries Stoneworks' "We built the site. The owner ran his own ads to it.", A12), `Facts` (`layout="card"`, labels `results.factLabels`), then "Read the case study" as a `TrackedLink` with an ArrowRight (only while that study is published; one link per row); after the rows, the note (`homeType.fine`) | Rows, facts as label-value rows |
| 8 | `facts` | paper, `M` | h2; a ruled table of label (14px ink-3) and value (15px 600 ink), columns 1 to 8 | Label above value |
| 9 | `faq` | bone, `M` | h2 in 1 to 4, `FaqDisclosure` in 5 to 12 | Stacked |
| 10 | `call` | `CallBand` | heading, body, secondary link | Stacked |

**Copy sheet** (`config/about.ts`).

| Id | Exact string | Rests on |
|---|---|---|
| `metaTitle` | About Tekmadev: the developers who build it and run it | Spec 4 reason to believe |
| `metaDescription` | A team of developers in Hamilton and Ottawa, Ontario. Since 2019 we have built and run websites that get found and the systems that answer and book every lead. | Spec 6 Company; `brand.subhead` wording (A12) |
| `h1` | We are developers who build marketing technology, and we run what we build. | Spec 7 (developers first; the MarTech framing belongs here) |
| `lede` | `business.description` (verbatim) | PLAN 3.1 long description |
| `actions.book` | Book a call | PLAN 3.5 |
| `actions.cases` | See the case studies | New UI copy |
| `ledger.srHeading` | Company facts | New UI copy |
| `ledger.founded` | 2019 / Founded / Tekmadev Innovations Inc., an Ontario company. | Spec 6 Company; legal name |
| ledger, cells 2 and 3 | `ledgerItems(["built", "fixible"])` from `config/home.ts`, verbatim | Spec 6 Company and Fixible |
| `who.heading` (h2) | Who runs Tekmadev? | Existing |
| `who.answer` | Tekmadev was founded in 2019 by Shajeed I., and is run today by its two co-founders from Hamilton and Ottawa, Ontario. (the template with `business.foundingYear`, `business.privacyOfficer.name`, `canadian.teamPlaces`) | Existing; team rule |
| founders card | `FoundersCard` with `profiles`: captions and statement from `config/home.ts` `founders` | One source |
| `why.heading` (h2) | Why does Tekmadev exist? | Existing |
| `why.answer` | keep | Existing |
| `why.body[0]` | keep | Existing |
| `why.body[1]` | We built Tekmadev to own it: one team runs one system, and the number that matters is bookings on your calendar. | Fixes the fragment list |
| `what.heading` (h2) | What does Tekmadev build? | Existing, shortened |
| `what.answer` (intro) | We are an engineering team, and what we build is marketing technology: the website, the search work, the ads, and the system that answers, books and follows up with every lead. We build it, connect it and keep it running. | Spec 7 (MarTech framing on /about) |
| `what.groups[0]` | Get found / Websites built to rank on Google and to be recommended by AI search such as ChatGPT and Gemini (SEO, AEO and GEO), with online booking and a blog that answers what your buyers ask. | Existing |
| `what.groups[1]` | Get leads / Google and Meta ads, and the landing pages that turn a click into an inquiry. You pay the ad spend directly to Google and Meta. | Spec 5 Grow |
| `what.groups[2]` | Never miss one / An AI receptionist that answers every call around the clock, a text back on missed calls, and email and SMS follow-up that keeps going until they book or say no. | Spec 4 capabilities |
| `what.groups[3]` | Close and keep them / keep the current text | Existing (owner item on Grow scope stays open) |
| `what.groups[4]` | Build what is missing / Web apps, mobile apps, e-commerce, custom AI integrations and design, for when the business needs something that does not exist yet. | Spec 5 Scale |
| `different.heading` (h2) | How is Tekmadev different from hiring five separate vendors? | Existing |
| `different.answer` | keep | Existing |
| `different.points` | keep all three; point 2 text is `[brand.promises[0], brand.promises[1], writingItems(goLive)[1].title].join(" ")` (today word for word the same as `brand.promises.join(" ")`, and it follows D1 and D2 with the homepage, A12), link "Read our Terms" to `/terms` | PLAN 3.3 |
| `results.heading` (h2) | What results has Tekmadev produced? | Existing |
| `results.answer` | keep (Since 2019 ... KeyFoby ... Family business.) | Spec 6 |
| result rows | titles and facts from `config/home.ts` `results.keyfoby`, `.fixible`, `.stoneworks`; labels `results.factLabels` | One source |
| `results.readLink` | Read the case study | New UI copy |
| `results.note` | Every result we print names what we built, what the owner did himself, and our relationship to the business. Your numbers depend on your market, your offer and your close rate. | Existing `results.body` |
| `factsHeading` (h2) | Tekmadev at a glance | Existing |
| facts rows | Legal name / Founder / Founded / Head office / Address / Team ("Hamilton and Ottawa, Ontario", `canadian.teamPlaces`) / Phone (tel link) / Email (mailto) / Ownership (`canadian.label`) / Serves (`business.areasServed` names) | Existing `FACTS`, moved into config |
| `faq.heading` (h2) | Questions people ask about Tekmadev | Existing |
| `faq.items` | keep all seven, then add: Can you show it working for a local business? / Yes. Fixible is our own repair shop in Hamilton, and it runs on the same system we sell. It gets calls every day with $0 in ads, through Google and AI search, and customers say ChatGPT and Gemini sent them. | Spec 6 Fixible; replaces the old proof block |
| `cta.heading` (band h2) | Want to see where your leads are leaking? | Existing |
| `cta.body` | Book a call and we will map it with you. Or run the numbers yourself first with the free calculator. | Existing, shortened |
| `cta.secondary` | Run the Revenue Leak Calculator (to `/tools/revenue-leak-calculator`); passed to `CallBand` only while `toolById("revenue-leak")?.live` (A12) | Live tool |

Delete from `config/about.ts`: `eyebrow`, `definition` (use `business.description`), `results.stats`, `results.link`, `proof`. Remove the import of `heroStat` when nothing uses it. The shape after Phase 4:

```ts
export const ABOUT_PATH = "/about";
export const about: {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  actions: { book: string; cases: string };
  ledger: { srHeading: string; founded: { figure: string; label: string; note: string }; fromHome: readonly LedgerId[] }; // fromHome: ["built", "fixible"]
  who: { heading: string; answer: string };
  why: { heading: string; answer: string; body: readonly string[] };
  what: { heading: string; answer: string; groups: readonly { title: string; text: string }[] };
  different: { heading: string; answer: string; points: readonly { title: string; text: string; link?: { href: string; label: string } }[] };
  results: { heading: string; answer: string; readLink: string; note: string; order: readonly ("keyfoby" | "fixible" | "stoneworks")[] };
  factsHeading: string;
  facts: readonly { label: string; value: string; href?: string; track?: "phone" }[]; // built from business and canadian, as FACTS is today
  faq: { heading: string; items: readonly { q: string; a: string }[] };
  cta: { heading: string; body: string; secondary: { label: string; href: string } };
};
```

**Components.** `app/about/layout.tsx`: `<><Nav /><main id="main" className="relative bg-bg text-ink outline-none">{children}</main><Footer newsletter="after" /></>` (the page ends in its band, A1). `app/about/page.tsx`: the sections above with the shared components; no `Section`, no `CanadianBadge` pill, no `FounderCard`. Optional `components/about/*` for the result rows and the facts table.

**States.** Rafi without a photo (card shows one portrait and both captions; a `PHASE4-FIXTURE` second photo shows two portraits); a case study not published (its row shows no "Read the case study" link); dark; reduced motion (FAQ only).

**Metadata.** `title: { absolute: about.metaTitle }`, `description`, canonical `https://www.tekmadev.com/about`, robots inherited from the root layout (index, follow), `...socialMeta({ title, description, url })` (the root share card for Open Graph and Twitter).

**JSON-LD.** `aboutPageJsonLd("/about", metaTitle, metaDescription)`, `crumbsJsonLd([Home, About])`, `faqPageJsonLd(about.faq.items)` equal to the visible FAQ.

**Tracking.** Header "Book a call" `book_call_click` `about_header`; "See the case studies" `cta_click` `about_header`; "Read the case study" links `cta_click` `about_results` with `{ study: slug }`; facts phone `phone_click` `about_facts`; `CallBand` location `about_call`; profile links no event.

**Placeholders.** None.

**Acceptance.** One h1; "marketing technology" appears here and on no other page or share card (grep the rendered HTML of every page); the founder's portrait through `next/image` (never `/images/assets/kazi.webp` at full size); the profile links have `rel` containing `me`; the three results each show their body and the three facts; FAQPage equals the visible FAQ; no `text-ink-4`, `eyebrow`, `gold-gradient-text`; 390 and 1440 in both themes clean.

### 3.3 `/case-studies` index (CASES)

**Reader and action.** A prospect comparing proof. Action: read a study, then book a call.

**Sections in order.**

| # | Id | Tone, size | 1440 | 390 |
|---|---|---|---|---|
| 1 | `case-studies` | `PageHeader` | h1 and lede | Stacked |
| 2 | `studies` | bone, `L` with `className="pt-0 md:pt-0 lg:pt-0"` (it follows the header) | Visually hidden h2; three rows under a 2px ink rule, each a block: the title as h3 (`h3`, 26 / 30px) linking to the study (`TrackedLink`, the whole row clickable through the title's stretched hit area, focus ring around the row), then the industry and location line under it (14px ink-3, 8px below the title; never above it, where it would be a kicker, A5), the blurb (`homeType.body`, 62ch), `Facts` (`layout="card"`, labels from `PROOF_BASIS_FIELDS`), then "Read the case study" with an ArrowRight that moves 2px on hover, as an `aria-hidden` visual cue (the title is the row's only link; its hit area stretches over the row, as in `ToolList`). Rows separated by 1px rules, 32px vertical padding. After the rows, 40px down (48px from 1024), a 1px line rule and the "More builds" line exactly as on the homepage results: `MonoLabel` "More builds" and the names (`portfolioBuilds`: Down2Detail `ExternalLink` with `min-h-11`, Dessert Shot plain ink-2), no placeholders (A5) | Same, one column; the builds line wraps |
| 3 | `call` | `CallBand` | | |

**Copy sheet** (`config/case-studies.ts` `caseStudiesHub`).

| Id | Exact string | Rests on |
|---|---|---|
| `metaTitle` | Case studies: what Tekmadev built and what happened | Existing |
| `metaDescription` | What we built for KeyFoby, Fixible and Stoneworks Interlock, what each owner did himself, and what happened. Fixible is our own repair shop. We print no projections. | Spec 6 |
| `title` (h1) | What we built for real businesses, and what happened next. | Existing |
| `lede` | Each study says what we built, what the owner did himself, how we know the business and what changed. We print no projections, and nothing we could not show you. | Existing, full sentences; only Fixible's study has an "up against" part (A5) |
| `listHeading` (visually hidden h2) | The case studies | New UI copy |
| row line | {industry} · {location} (just {industry} when location is null) | Data |
| row title, blurb | `card.title`, `card.blurb` of each study | 3.4 |
| `readLink` | Read the case study | Existing |
| `buildsLabel` | More builds | PHASE3 1.7 |
| `call.heading` | Find out what we would build for your business. | New |
| call body | `booking.body` (CallBand default) | PHASE3 2.12 |
| `itemListName` | Tekmadev case studies | JSON-LD |

**Components.** `app/case-studies/layout.tsx`: Nav, `<main id="main" ...>`, `<Footer newsletter="after" />` (as in 3.2; the index and every study end in a band, A1). `app/case-studies/page.tsx` rewritten; delete the "More results" section (every result now has a study), `ProofBasisFacts` and the `proofResultSentence` import.

**Metadata.** `title`, `description`, canonical `https://www.tekmadev.com/case-studies`, robots inherited (index, follow), `socialMeta` (root share card).

**JSON-LD.** `crumbsJsonLd([Home, Case studies])`; `itemListJsonLd("Tekmadev case studies", studies.map(c => ({ name: c.card.title, url: https://www.tekmadev.com/case-studies/{slug} })))`.

**Tracking.** Row links `cta_click` `case_studies` with `{ study: slug }`; Down2Detail `cta_click` `case_studies_builds`; `CallBand` location `case_studies_call`.

**Acceptance.** Three rows in the order KeyFoby, Fixible, Stoneworks, each with its three facts; Down2Detail and Dessert Shot carry no number and no result; no link to a study that is not published.

### 3.4 The case study template and its three entries (CASES)

#### 3.4.1 Template (`components/CaseStudyArticle.tsx`, `app/case-studies/[slug]/page.tsx`)

**Reader and action.** Someone who wants the whole story behind one result; also search and AI engines quoting it. Action: book a call, or see Webline.

**Sections in order.**

| # | Id | Tone, size | 1440 | 390 |
|---|---|---|---|---|
| 1 | `study` | bone, `top` | Breadcrumb (Home / Case studies / {client}; 14px ink-3, links `min-h-11`, the last item `aria-current="page"`); then columns 1 to 8: h1 (`homeType.h2` classes; `h1` and `h1Accent` in one ink run), intro (`homeType.lede`, 60ch), byline (`homeType.fine`: "By Shajeed I., founder · {long date}"), then the owner's words when there are any (A3): the quote block when `quote` is set (a `<figure>`, 32px below the byline: 24px ink text, the attribution 15px ink-3), else `<Placeholder text={quotePlaceholder} className="mt-8 inline-block" />` when set (the margin sits on the placeholder itself, so production, where it renders nothing, keeps no empty gap), then the video when `video` is set (16:9, radius 16, `controls preload="none" playsInline`, poster, English captions track, no autoplay, 32px below). Columns 9 to 12, top-aligned with the h1: the facts, each label above its value (`factLabel` over `factValue`, 1px rules between, at every width, A3): the three facts first (labels from `PROOF_BASIS_FIELDS`), then `facts` (Live at as `ExternalLink`) | Breadcrumb, h1, intro, byline, facts, then the quote (or placeholder) and the video. One DOM order; grid placement from 1024 |
| 2 | `story` | bone, a `<div id="story">` (not `HomeSection`: it holds several labelled sections) with `className="relative bg-bg text-ink pb-20 md:pb-[104px] lg:pb-[136px]"` and a `Container`; no top padding, it continues the header (A3) | Columns 1 to 8. Each part is ``<section id={part.id} aria-labelledby={`${part.id}-title`}>``: h2 (`homeType.h3` classes, id `${part.id}-title`), the answer (18px 600 ink, 62ch), paragraphs (`homeType.body`, 65ch, 16px apart), bullets (a plain list, ink-3 markers, 65ch), the image when set (`next/image`, radius 24, 1px line-strong, max 520px wide, lazy, `sizes="(min-width: 1024px) 520px, calc(100vw - 40px)"`), the placeholder when set (`<Placeholder className="mt-4 inline-block" />` with no wrapper of its own, so production keeps no empty element). 56px between parts. When `stats` is not empty, a last part `id="sources"`: h2 "Sources", each statement (`homeType.body`) followed by its source as `ExternalLink` (as it is: no `rel` prop, no nofollow, A3) | Same, one column |
| 3 | `faq` | paper, `M` | h2 "Frequently asked questions" (`homeType.h3` classes, A3) in 1 to 4; `FaqDisclosure` in 5 to 12 | Stacked |
| 4 | `more` (only when another study is published) | bone, `M`; paper when the study has no FAQ, so the page still changes tone after the story (A3) | h2 "More case studies" (`homeType.h3` classes); the other published studies as ruled rows: title (`TrackedLink`, h3Small) and its facts line "{industry} · {relationship}" | Stacked |
| 5 | `call` | `CallBand` with `headingSize="section"` (A4), `cta.heading`, `cta.body` (or the default), `cta.link` as secondary | | |

No side bars (no `border-l` stripes), no gold dots, no gold gradient, no pills. The h1 has no accent colour. `summary` is not printed on the page (the intro says it on the first screen; it is `llms.txt`'s paragraph, A3). Every h2 on a study page is set in `homeType.h3` classes, so the h1 is the largest heading. `CaseStudyArticle` stays a server component (it renders `<Placeholder>`).

#### 3.4.2 Data model (`config/case-studies.ts`)

```ts
import type { ProofBasis } from "@/config/site";
import { results, reviewMagnet, type ResultVideo } from "@/config/home";

export const CASE_STUDIES_PATH = "/case-studies";
export const PROOF_BASIS_FIELDS; // unchanged: What we built / What the owner did / Relationship

export type CaseStudyFact = { label: string; value: string; href?: string };
export type CaseStudyImage = { src: string; width: number; height: number; alt: string };
export type CaseStudySection = {
  /** Anchor id, kebab case, unique in the study. */
  id: string;
  heading: string;
  answer: string;
  body: string[];
  bullets?: string[];
  image?: CaseStudyImage;
  /** Bracket text for a fact only the owner can give; rendered only through <Placeholder>. */
  placeholder?: string;
};
export type CaseStudyStat = { text: string; source: string; sourceUrl: string };
export type CaseStudyFaq = { q: string; a: string };

export type CaseStudy = {
  slug: string;
  client: string;
  url: string;
  industry: string;
  /** "Hamilton, Ontario". null when the owner has not confirmed where the business is. */
  location: string | null;
  services: string[];
  published: boolean;
  datePublished: string;
  dateModified: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  /** A second sentence of the h1, same ink. "" for none. Also the Article headline. */
  h1Accent: string;
  intro: string;
  basis: ProofBasis;
  facts: CaseStudyFact[];
  /** The whole study in one quotable paragraph, for llms.txt. Not printed on the page: the intro says it there (A3). */
  summary: string;
  /** The owner's words, once supplied. Printed in section 1 under the byline. */
  quote: { text: string; attribution: string } | null;
  /** Shown in dev and previews only, while `quote` is null. */
  quotePlaceholder?: string;
  /** The owner's video (KeyFoby: results.keyfoby.video, one source). null hides it. */
  video: ResultVideo | null;
  sections: CaseStudySection[];
  stats: CaseStudyStat[];
  faqs: CaseStudyFaq[];
  /** The closing band. "Book a call" is always its main action. */
  cta: { heading: string; body?: string; link?: { label: string; href: string } };
  /** The index row. */
  card: { title: string; blurb: string };
  /** Share image: one sentence on three lines, and the must-appear words in the footer. */
  og: { lines: [string, string, string]; footer: string };
  about: {
    types: string[];
    name: string;
    url: string;
    address: { locality: string; region: string; country: string } | null;
    ownedByCompany: boolean;
  };
};

export const caseStudiesHub; // 3.3 copy, plus byline: "By {name}, founder", breadcrumbHome: "Home",
                             // breadcrumbIndex: "Case studies", sourcesHeading: "Sources",
                             // faqHeading: "Frequently asked questions", moreHeading: "More case studies",
                             // shareAlt: "Case study by {name}" (the constant share card alt, A5)
```

Removed: `eyebrow`, `card.highlights`, `cta.primary`/`cta.secondary`, `about.locality`/`region`/`country`. `getCaseStudy` and `publishedCaseStudies` keep their signatures (the homepage `Loop` and `Results`, `llms.txt` and the sitemap read them). Array order: keyfoby, fixible, stoneworks.

#### 3.4.3 KeyFoby (new, `slug: "keyfoby"`)

| Field | Exact value | Rests on |
|---|---|---|
| client, url, industry, location | KeyFoby / https://keyfoby.com / Mobile car locksmith / Hamilton, Ontario | `proofWins` keyfoby; spec 6 |
| services | Website, SEO, Review Magnet | Spec 6; `reviewMagnet.image.alt` ("we made for KeyFoby") |
| published, dates | true / datePublished "2026-11-29" / dateModified "2026-11-29" | Owner may move them to the go-live day |
| metaTitle | KeyFoby, a Hamilton mobile locksmith: from 2 or 3 leads a week to more than 50 | Spec 6 |
| metaDescription | KeyFoby, a mobile car locksmith in Hamilton, went from 2 or 3 leads a week to more than 50. We built the website and its search rankings. He ran his own ads. Family business. | Spec 6 with its must-appear text |
| h1 / h1Accent | KeyFoby went from 2 or 3 leads a week to more than 50. / "" | Homepage `results.keyfoby.title` |
| intro | KeyFoby is a mobile car locksmith in Hamilton, Ontario. Its leads came from Facebook Marketplace, 2 or 3 a week, and went to more than 50 a week. We built the website and its search rankings. He ran his own ads. Family business. | Spec 6 verbatim |
| basis | The website and its search rankings / Ran his own ads / Family business | `proofWins` keyfoby |
| facts | Business: KeyFoby / Where: Hamilton, Ontario / Live at: keyfoby.com (https://keyfoby.com) | Data |
| summary | KeyFoby is a mobile car locksmith in Hamilton, Ontario, and a family business. It went from 2 or 3 leads a week, from Facebook Marketplace, to more than 50 a week. We built the website and its search rankings. He ran his own ads. | Spec 6 |
| quote | null (no placeholder; his video is the testimony) | Owner checklist (video) |
| video | `results.keyfoby.video` | One source |
| section `before` | Where KeyFoby started / 2 or 3 leads a week, and they came from Facebook Marketplace. / "KeyFoby is a mobile car locksmith: the locksmith comes to the car. His leads came from Facebook Marketplace, 2 or 3 a week." | Spec 6 (it dates nothing, so the body does not either, A5) |
| section `what-we-built` | What we built / The website and its search rankings. / "We built KeyFoby's website and did the search work that gets it found on Google." / placeholder "[WHAT THE KEYFOBY SITE INCLUDES: pages, services and areas, owner to confirm]" | Spec 6; owner gap |
| section `what-he-did` | What the owner did / He ran his own ads. / "KeyFoby ran its own advertising. We did not run his ads, so we do not count them as our work." | Spec 6 |
| section `what-happened` | What happened / Leads went from 2 or 3 a week to more than 50 a week. / "We cannot split those leads between search and his ads, so we credit the result to both: the website and its rankings, which we built, and the ads, which he ran." / "KeyFoby is a family business, and we say so wherever we print the number." | Spec 6 attribution |
| section `reviews` | 200 reviews took about 18 months. The next 50 took 2 weeks. / His first 200 Google reviews took about 18 months. The next 50 came in 2 weeks after he got a Review Magnet. / "His Review Magnet is a round tap disc we made for him. A customer taps it with their phone and lands on his Google review page, so asking for a review takes one tap at the end of the job." / `reviewMagnet.source` ("Those numbers are KeyFoby's. Relationship: family business.") / image: `reviewMagnet.image` (src, width, height, alt) | Spec 6 KeyFoby and the Review Magnet ("Family business."); his is the disc in the photo, never called a stand and never said to have a QR code (A5, OWNER CALL, section 6 #17) |
| section `for-you` | What this means for your business / If customers search for what you do, the work is the same: a website built to rank, and a quick way to ask every customer for a review. / "Webline is the website part: a site built to be found on Google and in AI search, with 1 Review Magnet included. Grow adds the rest: Google and Meta ads built and run for you, and a system that answers every lead and books the job. The ad spend is yours and goes straight to Google and Meta." | Spec 5 |
| stats | [] | |
| faqs | 1. How is KeyFoby related to Tekmadev? / KeyFoby is a family business. We built its website and its search rankings, and we made its Review Magnet. The owner ran his own ads. 2. Did KeyFoby run ads? / Yes. He ran his own ads. We built the website and its search rankings, so the result belongs to both, and we say so wherever we print it. 3. How did KeyFoby get 50 Google reviews in 2 weeks? / His first 200 Google reviews took about 18 months. After he got a Review Magnet, a round disc his customers tap with their phone to open his Google review page, the next 50 came in 2 weeks. KeyFoby is a family business. 4. Can you do the same for my business? / Every market is different, and nobody can promise a number of leads. What we can promise is the work: a website built to rank on Google and to be found in AI search, and a Review Magnet that makes asking for a review one tap. | Spec 6 |
| cta | Find out what we would build for your business. / (default body) / link: See Webline, /webline | |
| card | KeyFoby went from 2 or 3 leads a week to more than 50. / A mobile car locksmith in Hamilton who was getting by on Facebook Marketplace. We built the website and its search rankings. He ran his own ads to it. Family business. | Homepage results copy plus "Family business." |
| og | "KeyFoby went from" / "2 or 3 leads a week" / "to more than 50." / footer: We built the website and its search rankings. He ran his own ads. Family business. | Spec 6 |
| about | types LocalBusiness, Locksmith / KeyFoby / https://keyfoby.com / address Hamilton, ON, CA / ownedByCompany false | |

The reviews section's two numbers are covered by the go-live blocker on the owner checklist (the dated screenshot). If they come out, they come out of `sections` (id `reviews`) and FAQ 3 here too.

#### 3.4.4 Fixible (restyle and copy fixes, `slug: "fixible"`)

Keep every field and string except: drop `eyebrow` and `card.highlights`; `location` "Hamilton, Ontario"; `about.address` `{ locality: "Hamilton", region: "ON", country: "CA" }`; `quote: null`; `video: null`; `dateModified: "2026-11-29"`; section ids `up-against`, `what-we-built`, `what-happened`, `why`, `for-you`; and these strings:

| Id | Exact string | Why |
|---|---|---|
| `sections[for-you].body[1]` | This is exactly what Webline is: a website for any business that needs to be found, with the SEO, AEO and GEO work built in. And once the calls come, Convert and Grow answer every one of them and book the job. | Removes "startup", the old "Growth System" name and the hardcoded go-live phrase |
| `cta` | heading: Want to be the shop the assistant recommends? / body: Webline is the same build: a website with the SEO, AEO and GEO work done, for one fixed price in CAD. Or book a 30-minute call and we will show you what your current site is telling Google and ChatGPT about you. / link: See Webline, /webline | Removes the hardcoded go-live phrase |
| `og.footer` | keep "Fixible · Our own repair shop · Hamilton, Ontario" | |

`ownedByCompany` stays false (D6).

#### 3.4.5 Stoneworks Interlock (new, `slug: "stoneworks"`)

| Field | Exact value | Rests on |
|---|---|---|
| client, url, industry, location | Stoneworks Interlock / https://stoneworksinterlock.com / Interlock and hardscaping / null | `proofWins` stoneworks; spec 6 gives no city |
| services | Website | Spec 6 |
| published, dates | true / "2026-11-29" / "2026-11-29" | |
| metaTitle | Stoneworks Interlock: revenue from $8K to $31K a month in 5 months | Spec 6 |
| metaDescription | Stoneworks Interlock grew revenue from $8K to $31K a month in 5 months. We built the site. The owner ran his own ads to it. Stoneworks is a client. | Spec 6 with its must-appear text |
| h1 / h1Accent | Stoneworks Interlock grew revenue from $8K to $31K a month in 5 months. / "" | Homepage `results.stoneworks.title` |
| intro | Stoneworks Interlock is an interlock and hardscaping business and a Tekmadev client. Its revenue went from $8K to $31K a month in 5 months. We built the site. The owner ran his own ads to it. | Spec 6 |
| basis | The website / Ran his own ads to it / Client | `proofWins` stoneworks |
| facts | Business: Stoneworks Interlock / Live at: stoneworksinterlock.com (https://stoneworksinterlock.com) | Data |
| summary | Stoneworks Interlock, an interlock and hardscaping business, grew revenue from $8K to $31K a month in 5 months. We built the site. The owner ran his own ads to it. Stoneworks is a client. | Spec 6 |
| quote / quotePlaceholder | null / [OWNER QUOTE, in his words] | Spec 6 (the same owner item as the homepage) |
| video | null | |
| section `what-we-built` | What we built / The website. / "We built Stoneworks Interlock's website." / placeholder "[WHAT THE STONEWORKS SITE INCLUDES, owner to confirm]" | Spec 6; owner gap |
| section `what-he-did` | What the owner did / He ran his own ads to the site. / "The owner ran his own advertising and sent it to the site we built. We did not run his ads, so we do not count them as our work." | Spec 6 |
| section `what-happened` | What happened / Revenue went from $8K to $31K a month in 5 months. / "Revenue depends on more than a website: the offer, the ads and the work itself all play a part. So we print the number with what each side did: we built the site, and the owner ran his own ads to it." | Spec 6 attribution |
| section `for-you` | What this means for your business / If you already run ads, the site they land on is where each click turns into an enquiry or a lost visit. / "Webline is a website built to be found and to turn visits into enquiries. If you would rather we run the ads too, Grow adds Google and Meta ads built and run for you, with the ad spend paid by you straight to Google and Meta." | Spec 5 |
| stats | [] | |
| faqs | 1. Is Stoneworks Interlock a Tekmadev client? / Yes. Stoneworks Interlock is a client. We built the site, and the owner ran his own ads to it. 2. Did Tekmadev run the ads? / No. The owner ran his own ads to the site we built. We print the result with both facts, because both played a part. 3. Can you do the same for my business? / Every market is different, and nobody can promise a revenue number. What we can promise is the work: a website built to turn visits into enquiries and, if you want it, ads built and run by us with the spend paid by you straight to Google and Meta. | Spec 6 |
| cta | Find out what we would build for your business. / (default body) / link: See Webline, /webline | |
| card | Stoneworks Interlock grew revenue from $8K to $31K a month in 5 months. / We built the site. The owner ran his own ads to it. Stoneworks is a client. | Spec 6 |
| og | "Stoneworks grew revenue" / "from $8K to $31K" / "a month in 5 months." / footer: We built the site. The owner ran his own ads to it. Client. | Spec 6 |
| about | types LocalBusiness, HomeAndConstructionBusiness / Stoneworks Interlock / https://stoneworksinterlock.com / address null / ownedByCompany false | No invented address |

#### 3.4.6 Template details

- **Metadata** (`generateMetadata`): `title` metaTitle, `description` metaDescription, canonical `https://www.tekmadev.com/case-studies/{slug}`, `openGraph` `{ title, description, url, type: "article", siteName: "Tekmadev", locale: "en_US", publishedTime, modifiedTime }` (image from the route), `twitter` `{ card: "summary_large_image", title, description }`. `dynamicParams = false` and `generateStaticParams` from `publishedCaseStudies()` stay.
- **JSON-LD:** `caseStudyJsonLd(study, path)` (S0.14), `faqPageJsonLd(study.faqs)` when there are FAQs, `crumbsJsonLd([Home, Case studies, {client}])`. No rating, no review, no VideoObject.
- **Share card** (`app/case-studies/[slug]/opengraph-image.tsx`): `OgFrame` with `label` "Case study", `lines` `study.og.lines`, `note` `study.og.footer`, `footerLeft` `${business.domain}/case-studies/{slug}`, `footerRight` "No projections"; `export const alt` is the constant `Case study by ${business.name}` (A5: `alt` is a static export, the card itself names the business; no `generateImageMetadata`, which would move the image URL `caseStudyJsonLd` points at). `generateStaticParams` stays, and `twitter-image.tsx` keeps re-exporting it. Open all three cards with the capture tool and read them (A16): no headline line wraps (Stoneworks' "Stoneworks grew revenue" is the longest) and the note fits.
- **Tracking:** "Live at" `cta_click` `study_site` with `{ study: slug }`; "More case studies" rows `cta_click` `study_more` with `{ study: slug, to: otherSlug }`; `CallBand` location `study_{slug}` with `cta.link` as `secondary`.
- **States:** no quote (placeholder in dev only; nothing and no gap in production), quote set (`PHASE4-FIXTURE`), video set (`PHASE4-FIXTURE` with any local file name: the player must render in section 1 with no autoplay), no location (Stoneworks), no stats (no Sources part), stats (Fixible: Sources is the story's last part), one other study only, no FAQ (`more` turns paper).
- **Placeholders:** KeyFoby `what-we-built`, Stoneworks `what-we-built`, Stoneworks quote.
- **Acceptance:** three studies build statically (`/case-studies/keyfoby`, `/fixible`, `/stoneworks`), each 200; every page shows the three facts on the first screen at 1440 and directly under the intro at 390; KeyFoby's must-appear text is in its intro, facts and share card; Stoneworks' in its intro, facts and share card (and its `summary`, which `llms.txt` prints); Fixible says "our own repair shop" in its h1 and facts; no paragraph is printed twice on a page; no study says KeyFoby's disc has a QR code or calls it a stand; every section and story part is labelled by its own h2, and no h2 is larger than the h1; no address in Stoneworks' JSON-LD; the bracket texts appear only inside `[data-placeholder]` elements; FAQPage equals the visible FAQ.

### 3.5 `/grow` and `/grow/welcome` (GROW)

**Reader and action.** `/grow`: a business owner who clicked a paid ad. Action: fill in the form. `/grow/welcome`: the same person seconds later. Action: book the call.

#### 3.5.1 `/grow` sections

`app/grow/layout.tsx` (both pages): `<SkipLink />`, a slim `<header>` (not fixed: `Container`, 64px tall, 72px from 1024; left the logo mark and "Tekmadev" linking to `/` with `aria-label` "Tekmadev home"; right the phone as a 44px outline pill, the number from 640px and "Call" under 640px, `aria-label` `${navCopy.callPrefix} ${business.phone.display}` ("Call 1-866-966-1988", A9), tracked `phone_click` `grow_header` (through `LocalLink`, the layout is a server component), then `<ThemeToggle className="h-11 w-11" />`), `<main id="main" className="relative bg-bg text-ink outline-none">{children}</main>`, a slim `<footer>` (`Container`, 1px line top, 14px ink-3: "© {year} Tekmadev Innovations Inc.", `CanadianBadge variant="inline"`, a `nav` labelled "Legal" with Privacy, Terms, Cookies, Account deletion and `CookieSettingsButton`; every link 44px tall under 1024).

| # | Id | Tone, size | 1440 | 390 |
|---|---|---|---|---|
| 1 | `grow` | bone, `top` with `className="pt-12 md:pt-14 lg:pt-16"` (no fixed nav above it) | Columns 1 to 6: h1 (`pageH1`), lede, "Who Grow is for" (h2 17px 600 ink, three rows with Check icons in ink), "What happens next" (h2 17px 600, an ordered list of three: number 15px tabular ink-3, title 16px 600 ink, body 15px ink-2). Columns 8 to 12: the form card (`id="form"`, surface, 1px line-strong, radius 24, padding 24 / 32, no shadow): h2 `h3Small`, sub (`homeType.fine`), `<GrowForm />`. One DOM order (h1, lede, fit, form card, steps); from 1024 grid areas put the form card in columns 8 to 12 across every row, so the tab order stays h1, form, and nothing else focusable sits between | h1, lede, "Who Grow is for", the form card, "What happens next" |
| 2 | `results` | paper, `L` | `SectionHead` split with `results.heading` and `results.intro` from `config/home.ts`; `FeatureResultCard` (KeyFoby) then the Fixible and Stoneworks pair exactly as on the homepage (`components/home/Results.tsx` markup), with no `titleHref` (no exits from the page) and the Stoneworks `<Placeholder>`; under them the company line (`homeType.fine`) | Stacked |
| 3 | `includes` | bone, `M` | h2; two lists: "Everything in Convert:" with `start.convert.bullets`, "Then Grow adds:" with `start.grow.bullets` minus "Everything in Convert"; then `start.grow.note`; then a ruled block with `writing.monthly` (title 17px 600, body) and the price line | Stacked |
| 4 | `faq` | paper, `M` | h2 in 1 to 4, `FaqDisclosure` in 5 to 12 | Stacked |
| 5 | `close` | band, `M` | band h2, a `ButtonLink` `onBand` `lg` "Tell us about the business" to `#form`, "or call {phone}" | Stacked |

**Copy sheet** (`config/grow.ts`, new export `growPage`).

| Id | Exact string | Rests on |
|---|---|---|
| `meta.title` | More qualified leads, every one of them booked | Spec 5 Grow promise |
| `meta.description` | Grow is the full system: website and search work, Google and Meta ads built and run for you, and every lead answered and booked. You pay the ad spend directly to Google and Meta. | Spec 5 ("say that plainly wherever Grow is described", A9) |
| `header.homeLabel` | Tekmadev home | Existing |
| `header.callShort` | Call | Existing |
| `h1` | More qualified leads, every one of them booked. | Spec 5 Grow |
| `lede` | Grow is our full system. We build your website and the search work, run your Google and Meta ads, write the landing pages, and answer and book every lead. You pay the ad spend directly to Google and Meta. | Spec 5 Grow note ("say that plainly") |
| `fit.heading` | Who Grow is for | Spec 7 /grow |
| `fit.items` | Customers book a job, a visit or a consultation with you. / You have room to take on more work. / You will fund your own ad spend, paid straight to Google and Meta. | Spec 7 /grow (books jobs, more work, own ad spend) |
| `steps.heading` | What happens next | Existing steps |
| `steps.items[0]` | Tell us about the business / Two questions, then where to reach you. It takes about a minute. | Existing |
| `steps.items[1]` | See what fits / The next page lays out what we would do: Grow, a new website, or something custom. | Existing, offer renamed |
| `steps.items[2]` | Book a call with the builders / {minutes} minutes. We look at what is holding the business back and what we would build. If we are not the right fit, we will say so on the call. | `CALL_MINUTES`; booking band canon |
| `form.heading` | Tell us about the business | New UI copy |
| `form.sub` | Two questions and where to reach you. Then you can book your call. | New UI copy |
| results | `results.heading`, `results.intro`, the three result copies from `config/home.ts` | One source |
| `company` | {20+} {websites and systems built since 2019}, from Hamilton and Ottawa, Ontario. (`heroStat("built")` value and lowered label, `canadian.teamPlaces`) | Spec 6 Company |
| `includes.heading` | What Grow includes | Spec 5 |
| `includes.convertLead` / `includes.growLead` | Everything in Convert: / Then Grow adds: | |
| includes lists and note | `start.convert.bullets`, `start.grow.bullets`, `start.grow.note` from `config/home.ts` | One source |
| terms block | `writing.monthly.title` and `writing.monthly.body` from `config/home.ts` | Spec 5 guarantees 2 |
| `includes.price` | Grow is priced on a call. A smaller budget buys a smaller scope, and we tell you on the call which one fits. | Spec 5 notes |
| `faq.heading` | Straight answers. | |
| `faq` items | `faqItems(NO_PRICES, goLive)` filtered to ids `ads`, `own`, `live` in that order, then: How much does Grow cost? / Grow is priced on a call, because the scope depends on your market and your goals. The ad spend is separate: it is yours and goes straight to Google and Meta. Our fee covers building and running the system. | One source; spec 5 |
| `close.heading` | Find out what Grow would look like for your business. | New |
| `close.cta` | Tell us about the business | New UI copy |
| `close.phoneLead` | or call | |
| footer | © {year} {legalName} / Legal / Privacy / Terms / Cookies / Account deletion | Existing, plus the cookie policy link |

**Data model (`config/grow.ts`).** Every existing export keeps its name, type and values (section 5 lists the readers). New exports, shaped like this:

```ts
export const growPage: {
  meta: { title: string; description: string };
  header: { homeLabel: string; callShort: string };
  h1: string;
  lede: string;
  fit: { heading: string; items: readonly string[] };
  steps: { heading: string; items: readonly { title: string; body: string }[] }; // body may hold {minutes}
  form: { heading: string; sub: string };
  includes: { heading: string; convertLead: string; growLead: string; price: string };
  faq: { heading: string; ids: readonly ("ads" | "own" | "live")[]; extra: readonly { q: string; a: string }[] };
  close: { heading: string; cta: string; phoneLead: string };
  footer: { legalLabel: string; privacy: string; terms: string; cookies: string; accountDeletion: string };
};
export const growWelcome: {
  meta: { title: string };
  greeting: { named: string; plain: string }; // named holds {first}
  h1: string;
  lede: string;
  actions: { book: string; call: string };    // call holds {phone}
  offersHeading: string;
  bestFit: string;
  offers: Record<GrowPath, {
    label: string; title: string; lead: string; points: readonly string[];
    note?: string; proof?: string; priceLine?: string; priceLineNoCare?: string;
    cta: { label: string; href: string }; secondary?: { label: string; href: string };
  }>;
  book: { heading: string; body: string; points: readonly string[]; phone: string };
};
export const growForm: {
  needLegend: string; bandLegend: string;
  labels: { name: string; business: string; email: string; phone: string; site: string; message: string };
  hints: { business: string; site: string; message: string };
  sitePlaceholder: string; honeypot: string;
  messages: Record<"need" | "revenue_band" | "name" | "email" | "phone", string>;
  errors: { tooMany: string; generic: string; network: string }; // tooMany and generic hold {phone}
  consent: string; submit: string; sending: string; privacy: string; privacyLink: string;
};
```

The strings in `growForm` are today's strings, moved without a word changed.

**The form (`components/grow/GrowForm.tsx`).** Mechanics stay exactly as they are: the two radio groups and their codes, the fields and their names (`name`, `business_name`, `email`, `phone`, `site_url`, `message`, `consent_marketing`), the honeypot input named `website` inside the off-screen `aria-hidden` block with `tabIndex={-1}`, the client checks and `MESSAGES`, the POST to `/api/grow` with the attribution, `mctx` and `meta_event_id`, the session write (`GROW_SESSION_KEY`), `trackMeta("Lead", ...)` only when not a duplicate, `captureEvent("lead", ...)`, `router.push(GROW_WELCOME_PATH + "?for=" + path)`, the `?need=` preselect after mount, `router.prefetch`, the sending state (`BlackHole` plus "Sending", button disabled; the form posts with fetch, so `PendingSubmit`, which is for server actions, does not apply). What changes:

- Every string moves to `config/grow.ts` `growForm` with the same words: legends, labels, hints, `MESSAGES`, server-error lines (with `{phone}`), the honeypot label, the consent line, the submit label "Show me how you would grow it", "Sending", the privacy note (it names Meta as a disclosure; keep) and "Privacy policy".
- Styling: inputs `min-h-12 rounded-[12px] border border-line-strong bg-surface px-4 text-[16px] text-ink placeholder:text-ink-3 transition-colors duration-150 hover:border-ink/30 aria-[invalid=true]:border-signal`, no `outline-none` (the global focus ring shows); option rows `min-h-12 rounded-[12px] border border-line-strong bg-surface px-4 py-3 text-[15px] text-ink-2 hover:border-ink/30` with the checked row `border-ink text-ink shadow-[inset_0_0_0_1px_var(--color-ink)]` and the focus ring on the row through `has-[:focus-visible]`; radios `accent-[var(--color-ink)]`; labels 14px 500 ink; hints and the privacy note 14px ink-3; errors 14px `text-signal` with `role="alert"`; submit `buttonClass("primary", "lg", "w-full")`.
- The welcome copy, options and labels sent to the CRM (`growNeeds`, `revenueBands` labels and values) do not change.

#### 3.5.2 `/grow/welcome` sections

| # | Id | Tone, size | 1440 | 390 |
|---|---|---|---|---|
| 1 | `welcome` | bone, `top` with `className="pt-12 md:pt-14 lg:pt-16"` | Columns 1 to 9: h1 (`pageH1`), lede: `<WelcomeGreeting />` on a line of its own (a block span, one line tall, so the name arriving after hydration never re-wraps the sentence, A9), then the sentence; actions: "Book a call" (primary, `#book`), "Call {phone}" (secondary, tel) | Stacked, full width buttons |
| 2 | `offers` | paper, `L` | `SectionHead` stack; three offer cards in `pathOrder(first)` order on a subgrid, styled exactly like `components/home/WhereToStart.tsx` `OfferCard` (label, h3, lead, ruled points, note, proof, button); the first card shows "Best fit for you" on its label row, right-aligned (`factLabel` size, ink-2, no pill, no gold; the row is `flex flex-wrap justify-between gap-x-4 gap-y-1`, so on a narrow phone it drops under the label instead of overflowing; never a second label above the label, A9) and gets the only primary button; the Grow card always has the `border-gold-mid` (`/60` dark) border and the gold label | Stacked |
| 3 | `results` | bone, `L` | As `/grow` section 2, plus `<FoundersCard />` under the results | Stacked |
| 4 | `book` | paper, `L` | Columns 1 to 5: h2, body, the ruled points, the phone line; columns 6 to 12: `<WelcomeBooking />` | Text, then the calendar |

No closing slogan band.

**Copy sheet** (`config/grow.ts`, new export `growWelcome`).

| Id | Exact string | Rests on |
|---|---|---|
| `meta.title` | Here is how we would grow it | Existing |
| `greeting.named` / `greeting.plain` | You're in, {first}. / You're in. | Existing |
| `h1` | Here is how we would bring you customers who are ready to book. | PLAN 3.1 promise |
| `lede` | Below is what fits your answers, and the one step that matters now: pick a time for your call. | Existing |
| `actions.book` / `actions.call` | Book a call / Call {phone} | PLAN 3.5 |
| `offersHeading` | One team builds it, runs it and answers for the result. | Existing |
| `bestFit` | Best fit for you | Existing badge text, now a plain label |
| `offers.growth` | label: Grow · the full system / title: More qualified leads, every one of them booked. / lead: For established businesses that book jobs, visits or consultations and can take on more work. / points: An AI receptionist answers every call, around the clock / Missed calls get a text back / Follow-up until the lead books or says no / Google and Meta ads built and run for you / Every lead, booking and review on one dashboard / note: The ad spend is yours and goes straight to Google and Meta. Month to month, with 30 days' written notice. / proof: KeyFoby, a mobile car locksmith in Hamilton, went from 2 or 3 leads a week, from Facebook Marketplace, to more than 50 a week. We built the website and its search rankings. He ran his own ads. Family business. / cta: Book a call (`#book`) / secondary: See how the system works (`/#loop`) | Spec 5; spec 6; OWNER_CHECKLIST (follow-up line, not "12") |
| `offers.webline` | label: Webline / title: A website that gets you found. / lead: New business, or a website that is not bringing in work? A custom site built to be found on Google and in AI search. / points: Designed and written for your business from scratch / Set up for Google and AI search / Contact form, click-to-call and booking, so visits turn into conversations / Launched on your domain and looked after once it is live / 1 Review Magnet included / proof: Fixible is our own repair shop in Hamilton. We built its website, and it gets calls every day with $0 in ads, through Google and AI search. / price line: {price}, one payment. Then {monthly} a month for hosting and care, starting {days} days after you buy. (only with a printed price; "{price}, one payment." with no care price) / cta: See Webline (`/webline`) / secondary: Or talk it through on a call (`#book`) | Spec 5, 6; PLAN 3.6 |
| `offers.custom` | label: Custom work / title: Something else in mind? We build it. / lead: If it helps the business make money, we can probably build it. The call is where we scope it. / points: AI tools, agents and automations / Apps and custom software / Content and motion graphics videos / Strategy and consulting, if you just want to think it through / cta: Tell us on the call (`#book`) | Existing (owner item: confirm content and motion graphics) |
| results | as `/grow` | One source |
| `book.heading` | Pick a time for your call. | Existing |
| `book.body` | {minutes} minutes with the people who would build it. We look at what is holding the business back and show you what we would do about it. | Existing, "No pressure, no pitch deck" fragments removed |
| `book.points` | We look at your business before the call / You leave with a plan either way / A Canadian team, real people | Existing |
| `book.phone` | Rather call? {phone} | Existing |

**Components.** `app/grow/page.tsx`, `app/grow/welcome/page.tsx`, `app/grow/layout.tsx` rewritten; `components/grow/WelcomeClient.tsx`: `WelcomeGreeting` reads `growWelcome.greeting`; `WelcomeBooking` keeps the session read, `prefill` and `metadata: { lead_ref }` exactly; until the session is read it holds the box with the same placeholder the calendar uses (720px, `rounded-2xl border border-line-strong bg-surface`, `aria-hidden`), then renders `<CalendarSlot embed={{ prefill, metadata }} fallbackLocation="welcome_fallback" />` (S0.11, A10): the shared skeleton, the 15s fallback timed from when the calendar starts loading (never from mount) and the `#calendar` region, with nothing re-implemented. The welcome page reads `const [prices, product] = await Promise.all([getHomePrices().catch(() => NO_PRICES), getDisplayProduct(WEBLINE_ID).catch(() => null)])` (never fail the page a new lead lands on; `product?.monthly?.trialDays ?? 30` is `{days}`, which `HomePrices` does not carry, A9) and builds the Webline price line from `prices.weblinePrice`, `prices.careMonthly` and those days with `fillWebline` or `fill`; it stays `force-dynamic` and keeps reading `searchParams.for` through `isGrowPath`. Delete `components/sections/Clients.tsx`, `components/ClientRail.tsx` and `config/clients.ts` after `/grow` stops importing them (`grep -rn "ClientRail\|sections/Clients\|config/clients" app components lib config` must print nothing). Remove the imports of `proofResultSentence`, `PROOF_BASIS_FIELDS`, `publishedCaseStudies`, `FounderCard`, `webline.stack.careNote` (WEBLINE deletes `careNote` only after this, A7).

**States.** Form: idle, field error (each of the five), server field error, 429, generic error, network error, sending; `?need=website` preselects; welcome with a session (named greeting) and without (plain); `?for=growth|webline|custom` order; Webline price present and missing; calendar loading, loaded, failed (fallback); dark; reduced motion.

**Metadata.** Both pages keep `robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } }` and `alternates: { canonical: undefined }`; titles and description from config. No JSON-LD on either page (noindexed).

**Tracking.** Header phone `phone_click` `grow_header`; close band button no event (in-page), its phone `phone_click` `grow_close`; welcome "Book a call" `book_call_click` `welcome_hero`, offer buttons `book_call_click` `welcome_offer` with `{ path }` or `cta_click` `welcome_offer` with `{ path }` for "See Webline" and "See how the system works", phones `phone_click` `welcome_hero` / `welcome_book`. The form's own events stay.

**Placeholders.** The Stoneworks quote, through the shared result card (`after`).

**Acceptance.** `/grow` and `/grow/welcome` have no site nav, no site footer, a working skip link and `main#main`; `curl -s localhost:3000/grow | grep -c 'name="website"'` is 1 and `name="site_url"` is 1; the honeypot is off-screen and `aria-hidden`; the form's DOM names, the POST body keys and the welcome routing are unchanged (diff of `onSubmit` shows only string sources and classes); no "12 automatic follow-ups", no "Growth System", no "guarantee", no gold gradient, no client rail; the robots meta is noindex on both; every option row and input is 48px or more; at 390 the "Who Grow is for" list comes before the form.

### 3.6 `/tools`, the missed-call demo and the calculator chrome (TOOLS)

**Reader and action.** An owner who wants a number or a proof before talking to anyone. Actions: open the calculator; play the demo; book a call.

#### 3.6.1 `/tools` sections

| # | Id | Tone, size | 1440 | 390 |
|---|---|---|---|---|
| 1 | `free-tools` | `PageHeader` | h1, lede | Stacked |
| 2 | `tools` | bone, `M` with `className="pt-0 md:pt-0 lg:pt-0"` | Visually hidden h2 "Tools"; `<ToolList tools={liveTools()} location="tools_page" />` (one live tool: the full-width row) | Row stacked |
| 3 | `missed-call-demo` | paper, `L` | `<ToolsDemo />`: grid areas, one DOM order (heading and body, figure, chips, actions, phone line). From 1024: the text areas in columns 1 to 6, the figure in 8 to 12 spanning every row, the phone centred in its column at 312px | Heading and body, the figure (phone 300px or `100% - 40px`, centred), chips, actions (full width), phone line |

**Copy sheet.** `config/tools.ts` (new export `toolsPage`) and `config/home.ts` `toolsDemo` (S0.12).

| Id | Exact string | Rests on |
|---|---|---|
| `toolsPage.meta.title` | Free tools: see what missed calls and slow replies cost you | |
| `toolsPage.meta.description` | Work out what slow replies and missed calls cost you each month, and watch a missed call get answered and booked. Free, with no email needed to see the answer. | PHASE3 2.9 intro tail |
| `toolsPage.h1` | Free tools that show you the answer first. | Existing title, reworded |
| `toolsPage.lede` | Use one, see what it says, and decide for yourself whether a call is worth it. No email is needed to see the answer. | Replaces the "No demo, no discovery call, no email wall" triple |
| `toolsPage.listHeading` (visually hidden) | Tools | New UI copy |
| tool rows | `liveTools()` items verbatim (label, name, blurb, href) | `config/tools.ts` |
| `toolsDemo.heading` (h2) | Watch a missed call turn into a booking. | S0.12 |
| `toolsDemo.body` | Pick your kind of business and press play. When you miss a call, the system texts the caller back, answers the question, offers two times and books the one they pick. Every call, form and message gets a reply in under a minute, day or night. | Loop step 02 capability |
| legend | `hero.legend` ("Show me this for") through `IndustryChips` | PHASE3 2.2 |
| replay button | `hero.demoCta` ("Watch it answer a lead"), Play then RotateCcw after the first full run | PHASE3 2.2 |
| book button | `toolsDemo.book` ("Book a call"), to `/#book` | PLAN 3.5 |
| phone line | `hero.phoneLine.before` {phone} `hero.phoneLine.after` | Owner input 2026-11-28 |
| caption | `demo.caption` | PHASE3 2.2 |
| `toolsPage.itemListName` | Free tools from Tekmadev | JSON-LD |

Delete `toolsHub` from `config/lead-magnets.ts` (only `/tools` used it). New export in `config/tools.ts` (keep the file small; no other change to it):

```ts
export const toolsPage: {
  meta: { title: string; description: string };
  h1: string;
  lede: string;
  listHeading: string;
  itemListName: string;
};
```

**`components/tools/ToolsDemo.tsx` (new, `"use client"`).** Wraps its content in `<MotionConfig reducedMotion="user">`. State: `variant` (default `"any"`), a settled variant that follows a chip change after 250ms (the hero's rule, so arrowing through the radios never thrashes), `replayToken`, `played`, `announcement`. Renders: the h2 (`id="missed-call-demo-title"`, `homeType.h2`), the body (`homeType.intro`, max 34em), `<figure aria-labelledby="tools-demo-caption">` with the phone wrapper (`mx-auto w-[min(300px,calc(100%-40px))] lg:w-[312px]`) holding `<PhoneDemo variant={settled} replayToken={replayToken} onFinished={...} />`, `<ConversationText variant={settled} />` and the `<figcaption id="tools-demo-caption">` (`homeType.fine`, centred), then `<IndustryChips value={variant} onChange={onChip} prefetch={false} />`, the two buttons (`Button` `secondary` `lg` with the play/replay icon; `ButtonLink` `primary` `lg` to `/#book`), the phone line (`homeType.fine`, the number as a gold-deep inline tel link, `whitespace-nowrap`, with the hero's 44px hit area: reuse the class `styles.tel` from `components/home/hero/hero.module.css`, read only), and a polite live region that announces `conversationAnnouncement(settled)` once after a run the visitor asked for (chip or button), as the hero does. Also as the hero does (A11; copy the logic of `useSettled`, `useStill`, `showDemo`, `announce` and the reduced-motion effect from `components/home/Hero.tsx` into this file: they are private there, and `Hero.tsx` is SITE's): on a chip change and on the button, bring the figure into view when less than 60% of it is visible (`scrollIntoView({ block: "nearest" })`, smooth unless reduced motion), because under 1024 the chips and the button sit below the phone; with reduced motion or no `data-motion` on `<html>`, a chip change swaps the conversation and announces it at once (there is no run to wait for); `demo_engaged` fires once per chip change and once per press, never on the autoplay. Grid areas live in `components/tools/tools-demo.module.css`. Nothing else moves; the phone, the timings, the cookie-banner hold and the reduced-motion behaviour are the existing `PhoneDemo`.

#### 3.6.2 `/tools/revenue-leak-calculator` chrome and component

**Sections in order.**

| # | Id | Tone, size | Layout |
|---|---|---|---|
| 1 | `calculator-top` | `PageHeader` | h1, lede, a fine-print line under the lede |
| 2 | `calculator` | bone, `L` with `className="pt-0 md:pt-0 lg:pt-0"` | `<RevenueLeakCalculator />` (its own 7 / 5 grid from 1024; the result panel stays `lg:sticky lg:top-28`, plain CSS) |
| 3 | `plan` | paper, `L` | `SectionHead` stack; the four steps as a ruled two-column list (title 17px 600 ink, body 16px ink-2, no icon tiles); "Book a call" `ButtonLink` primary `lg` to `/#book`; the note (`homeType.fine`) |
| 4 | `assumptions` | bone, `M` | Columns 1 to 5: h2 and body; 6 to 12: the ordered list (numbers 15px tabular ink-3, text 16px ink-2, 1px rules) |
| 5 | `faq` | paper, `M` | h2 in 1 to 4, `FaqDisclosure` in 5 to 12 |

**Copy sheet** (`config/lead-magnets.ts` `revenueLeakCopy`; keep every other string as it is).

| Id | Exact string | Rests on |
|---|---|---|
| `title` (h1, replaces `headline` and `headlineAccent`) | Find the money already sitting in your pipeline. | Existing, one run |
| `sub` (lede) | keep | Existing |
| `fine` (replaces `eyebrow`) | Free. About 60 seconds, and no email needed to see the number. | Existing facts |
| `result.label` (replaces `result.eyebrow`) | Your leak | Existing |
| `gate.label` (replaces `gate.eyebrow`) | The breakdown | Existing |
| `plan.heading` (h2, replaces `plan.eyebrow` and the old heading) | What we would do about it. | Existing eyebrow, as the h2 |
| `plan.panel` (the line above the panel's button) | This is the leak we fix. | Replaces "install against" jargon |
| `plan.cta`, `plan.ctaHref`, `plan.ctaNote`, `plan.steps` | keep | Existing |
| `assumptions.*`, `faqs`, `fields`, `breakdown`, `gate` (other keys) | keep | Existing |

`leadMagnets[0]` (name, blurbs, meta, `published`) does not change. `lib/mail/lead-magnet.ts` and `lib/admin-api/tools/shape.ts` read `revenueLeakCopy.fields` and `revenueLeakCopy.breakdown`: keep both keys, their sub-keys and their meaning exactly.

**`components/tools/RevenueLeakCalculator.tsx`.** Behaviour unchanged: the inputs and their limits, `normalizeAnswers`, `calculateLeak`, the email gate, the POST to `/api/lead-magnet` with the honeypot, the attribution and the Meta context, `trackMeta("Lead", ...)`, the server result, the focus move to the breakdown, the `BlackHole` loading state, the messages. Styling only: every `text-ink-4` and `text-ink-5` becomes ink-3 (placeholders too); `.eyebrow` labels become `homeType.factLabel` (or 17px 600 ink for "Where the money goes"); gold check and lock icons become ink-3; the number input wrappers drop `focus-within:border-gold` and the gold ring for `focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus` with the input itself `outline-none`; the selects and the gate's text inputs drop `outline-none`, `focus:border-gold` and `focus:ring-gold/20` so the global focus ring shows (A11); the consent checkbox becomes `accent-[var(--color-ink)]`; the result panel's line above its button reads `c.plan.panel` (today it reads `c.plan.heading`, which becomes the plan section's h2, A11); the leak figure keeps `homeType.figure`; the signal box loses its tint (the TrendingDown icon stays in `text-signal`, the text ink-2); the panel's book link becomes `buttonClass("primary", "lg", "w-full")` with `homeTrack("book_call_click", { location: "calculator_result" })`; the submit button `buttonClass("primary", "lg", "w-full")`; every control 44px or more; help text 14px.

**Components.** `app/tools/layout.tsx` (Nav, `main#main`, `<Footer />` with the default newsletter: neither page ends in a band, 2.2, A1), `app/tools/page.tsx`, `app/tools/revenue-leak-calculator/page.tsx` (no `Reveal`, no `Section`, no `CanadianBadge` in the header).

**States.** One live tool (today), two, three (`PHASE4-FIXTURE` flipping `live` locally: the list switches to columns; revert); the demo idle (server HTML shows the full conversation without JS), playing, finished, switching, reduced motion (full static thread), the cookie banner open on a phone; calculator: default answers, a tight result, gate idle, sending, error, done.

**Metadata.** `/tools`: `title` and `description` from `toolsPage.meta`, canonical `https://www.tekmadev.com/tools`, robots inherited (index, follow), `socialMeta` (root share card). Calculator: unchanged (`magnet.metaTitle`, `magnet.metaDescription`, canonical, `socialMeta`, `force-static`).

**JSON-LD.** `/tools`: `crumbsJsonLd([Home, Free tools])`, `itemListJsonLd(toolsPage.itemListName, [...liveTools().map(t => ({ name: t.name, url: https://www.tekmadev.com{t.href} })), { name: toolsDemo.name, url: "https://www.tekmadev.com/tools#missed-call-demo" }])`. Calculator: unchanged (BreadcrumbList, WebApplication with a free Offer in CAD, FAQPage equal to the visible FAQ).

**Tracking.** Tool rows `cta_click` `tools_page` with `{ tool }`; chips `demo_engaged` `{ trigger: "chip", variant, location: "tools" }` once per change; replay `demo_engaged` `{ trigger: "button", variant, location: "tools" }` once per press; the autoplay sends nothing; book `book_call_click` `tools_demo`; phone `phone_click` `tools_demo_line`; calculator section button `book_call_click` `calculator_plan`; panel button `book_call_click` `calculator_result`; the gate's own events stay.

**Placeholders.** None.

**Acceptance.** `/tools` shows exactly the live tools and the demo; the rendered HTML of `/tools` contains no `review-link-generator` and no `ai-search-checker`; the demo plays once at half in view, replays on the button and on a chip, shows the full static thread with reduced motion and without JS, never asks for a phone number, and shows "Sample conversation." in its caption; no `Reveal`, `.eyebrow`, `gold-gradient-text`, `text-ink-4` in `app/tools` or `components/tools`; the calculator's numbers, gate and POST body are unchanged (compare the request payload keys in code); 390 no overflow; every control 44px.

---

## 4. Site-wide (SITE unless named)

### 4.1 Skip link and `main`

- S0.1 puts `<SkipLink />` first in `Nav`, on every page with the site header. `/grow` and `/grow/welcome` render it in their layout (GROW).
- Every public page has exactly one `<main id="main" className="relative bg-bg text-ink outline-none">`, after the header and before the footer (never wrapping them). Owners: `app/about/layout.tsx` (ABOUT), `app/case-studies/layout.tsx` (CASES), `app/tools/layout.tsx` (TOOLS), `app/grow/layout.tsx` (GROW), `app/webline/page.tsx` (WEBLINE), and SITE for `app/blog/layout.tsx`, `app/guides/layout.tsx`, `components/LegalLayout.tsx` (privacy, terms, cookies, account deletion), `app/not-found.tsx` and `app/start/page.tsx`. The homepage family already has it.
- Acceptance: on each of `/`, `/for/clinics`, `/about`, `/webline`, `/start`, `/tools`, `/tools/revenue-leak-calculator`, `/case-studies`, `/case-studies/keyfoby`, `/grow`, `/grow/welcome`, `/guides`, one guide, `/blog`, `/privacy`, a 404: the first Tab focuses "Skip to content"; Enter moves focus to `main#main` (which then has `tabindex="-1"` until blur); `document.querySelectorAll("main").length === 1`; no header or footer inside `main`.

### 4.2 Nav, menu and footer on every page

- `config/site.ts` `menuMoreLinks` becomes Webline (`/webline`), Case studies (`/case-studies`), About (`/about`), FAQ (`/#faq`). Guides and Blog leave the phone menu; they stay in the footer's Tekmadev column, which every page with the site footer shows. Update the comments on `navLinks` and `menuMoreLinks`.
- The newsletter is only in `components/Footer.tsx` (already true); every page with the site footer shows it: under the links (`newsletter="after"`) on every page that ends in a dark band (`/webline`, `/about`, `/case-studies` and every study, as on the homepage family), on top (`"first"`, the default) everywhere else (2.2, A1).
- SITE restyles the footer's small print (A2): `components/NewsletterSignup.tsx` (disclaimer 14px; success box with a 1px line-strong border on surface and an ink Check, no gold tint and no gold circle; the block Subscribe button hovers to `bg-ink-2`, not gold; `aria-hidden` on its ArrowRight) and `components/CanadianBadge.tsx` (the block tagline 14px). Styling only: the newsletter's fields, honeypot (`website`), POST, statuses and messages do not change, and nobody submits it. This changes the homepage footer's small print too (section 7, untouched contracts).
- Pages with the site nav and footer: every public page except `/grow`, `/grow/welcome` (slim chrome, 1.4 #14) and `/unsubscribe` (none, out of scope).

### 4.3 Not found, legal, blog, guides, `/start`

- `app/not-found.tsx` becomes a server component in the world: `<Nav />`, `main#main` with a `PageHeader` (`id="not-found"`): h1 `notFoundCopy.title`, lede `notFoundCopy.body`, actions `ButtonLink` primary `lg` "Back to the homepage" (`/`) and `ButtonLink` secondary `lg` "Book a call" (`/#book`, `book_call_click` `not_found`), then a fine-print line "Or call {phone}" (tel, `phone_click` `not_found`); `<Footer />`. No motion, no glow, no grain, no gradient "404". `config/site.ts` gains `notFoundCopy = { title: "We could not find that page.", body: "The link may be broken, or the page may have moved. Everything else on the site still works.", home: "Back to the homepage", book: "Book a call", phoneLead: "Or call" }`. No metadata export (Next marks the 404 noindex itself).
- `components/LegalLayout.tsx`, `app/blog/layout.tsx`, `app/guides/layout.tsx`: `<><Nav /><main id="main" ...>{children}</main><Footer /></>`. The page bodies do not change.
- `app/start/page.tsx`: the same structure around `<StartLadder ... />`; keep `force-dynamic`, the robots meta (noindex, nofollow, nocache) and `canonical: undefined`.
- `components/FounderCard.tsx` (guides author box): its caption line becomes `founders.people[0].caption` and its photo `founders.people[0].photo` (src, alt); the profile icons come from `ProfileMark`; remove "Founder of Tekmadev"; ink-3 instead of ink-4. Signature `FounderCard({ size })` unchanged.

### 4.4 `llms.txt` (`app/llms.txt/route.ts`)

Read prices with `const [prices, product] = await Promise.all([getHomePrices().catch(() => NO_PRICES), getDisplayProduct("webline").catch(() => null)])`; `product?.monthly?.trialDays ?? 30` is the care start delay (`HomePrices` has none, A13). Keep `revalidate = 3600` and the headers. Imports: `business`, `brand`, `canadian`, `heroStat`, `proofWins`, `portfolioBuilds` from `config/site`; `loop`, `start`, `reviewMagnet`, `faqItems`, `goLive`, `weblineGoLiveBullet`, `writingItems`, `plusLine`, `toolsDemo` from `config/home`; `liveTools` from `config/tools`; `CASE_STUDIES_PATH`, `getCaseStudy`, `publishedCaseStudies` from `config/case-studies`; `getDisplayProduct` from `lib/products-data`; `INSTALL_NAME` only if still used. The document, in this order (every `{x}` filled; the "{a} | {b}" pairs mean "a when the value exists, else b"):

```
# Tekmadev

> {brand.subhead}

{business.description}

{canadian.long}

## The loop

{loop.heading} {loop.intro}

1. {step.title}: {step.body}          (the four loop.steps, numbered 1 to 4)

"Under a minute" and "day or night" describe what the system is built to do for every lead. They are not a measured average.

## What we sell

- Webline: {start.webline.title} {weblinePrice} once, then {careMonthly} a month for hosting and care. | One payment, shown on the Webline page, then a monthly plan for hosting and care. Details below.
- Webline Plus: {plusLine(prices)} It is picked at the care step in the client portal.      (only when plusLine(prices) is not null)
- Convert: {start.convert.title} {start.convert.fit} It includes: {start.convert.bullets joined with "; "}.
- Grow: {start.grow.title} {start.grow.fit} It includes: {start.grow.bullets joined with "; "}. {start.grow.note}
- Pilot: {start.pilot.body}
- Scale: {start.scale.body}
- Review Magnet: {reviewMagnet.body} {each reviewMagnet.facts as "{figure} {label}."} {magnetPrice} each on its own.   (the price sentence only when magnetPrice is set)
- We do not promise a number of bookings or customers. What we put in writing is listed below.

## Webline

(the current bullets, with: "Product: Webline, a website that gets found. Build fee: {weblinePrice}, one payment." | "...Build fee: one payment, shown on the Webline page."; Hosting and care as today with {careMonthly} | "a monthly fee shown on the Webline page", and "starting {days} days after you buy" from the products row (A13); "Includes:" adds "1 Review Magnet" before "and 30 days of post-launch fixes"; "Timeline: {weblineGoLiveBullet(goLive)}. Work starts once the intake, logo and domain access are in, and the homepage design concept comes first, for your approval."; Design approval, Ownership and Page as today)

## Who it is for            (as today)
## What we put in writing   (brand.promises[0], brand.promises[1], then writingItems(goLive)[1].title, so the last line follows D1 and D2, A13)
## What the system includes (as today)
## Track record             (as today)
## Selected results         (as today; a result's "Case study:" line prints only while getCaseStudy(slug)?.published, A13)
## Other websites we built  (as today)
## About                    (as today)

## Case studies

- {client} ({industry}{location ? ", " + location : ""}): {summary} Full case study: https://www.tekmadev.com/case-studies/{slug}     (every published study)
- All case studies: https://www.tekmadev.com/case-studies

## Free tools

- {tool.name}: {tool.blurb} https://www.tekmadev.com{tool.href}     (every liveTools() item)
- {toolsDemo.name}: {toolsDemo.summary} https://www.tekmadev.com/tools#{toolsDemo.id}
- All free tools: https://www.tekmadev.com/tools

## Frequently asked questions

Q: {q}
A: {a}                     (faqItems(prices, goLive), all five, blank line between)

## Contact                  (as today)
## Citation                 (as today)
```

Then delete `systemSteps`, `SystemStep`, `faqs` and `FAQ` from `config/site.ts` (`grep -rn "systemSteps\|\bfaqs\b\|type FAQ" app components lib config` must show no importer first). "marketing technology" never appears in `llms.txt`.

### 4.5 Sitemap and robots

- `app/sitemap.ts`: replace the `publishedLeadMagnets()` block with `liveTools()` (`config/tools.ts`): one entry per live tool at `https://www.tekmadev.com{t.href}`, monthly, 0.7. Case studies already come from `publishedCaseStudies()`, so `/case-studies/keyfoby` and `/case-studies/stoneworks` appear with their `dateModified`. Nothing else changes.
- **`/for/*` stays out.** Each `/for/*` page canonicalises to `/`; a sitemap should list canonical URLs only, and listing them would ask Google to index four copies of the homepage.
- **`/grow` and `/grow/welcome` stay noindex and out of the sitemap.** `/grow` is a paid-traffic page that repeats the homepage's offer; indexing it would compete with `/` for the same searches and pull ad visitors' behaviour into organic results. `/start` stays noindex and out of the sitemap.
- `app/robots.ts`: no change. `/start` and `/grow` must stay crawlable (not disallowed) so crawlers can read their noindex.

### 4.6 Shared JSON-LD (`lib/seo.ts`)

S0.14 (`itemListJsonLd`, the new `caseStudyJsonLd`). Nothing else changes: the Organization, Person and WebSite graph stays; no builder emits `aggregateRating`, `Review` or a testimonial; the homepage builders stay as they are. Page JSON-LD per section 3.

### 4.7 Share cards

- `app/opengraph-image.tsx` (SITE): `OgFrame` with `label` "Built by developers", `lines` `HEADLINE` (keep the build-time check against `brand.slogan`), `accentLast`, `footerLeft` `business.domain`, `footerRight` "We build websites that get found, and the system that books every lead." Remove the radial gradients, the gradient square and the gradient text. `alt` unchanged. `app/twitter-image.tsx` stays a re-export.
- `/webline` card (WEBLINE) and the case study cards (CASES) per 3.1 and 3.4.6.

### 4.8 The Terms change (`config/legal.ts`, section 5A, first Webline paragraph)

Replace "a walkthrough video; and 30 days of post-launch fixes limited to defects and minor content edits." with "a walkthrough video; one Review Magnet, a custom-branded review stand with a tap chip and a QR code that opens the Client's Google review page, made with the Client's business name and shipped to one address in Canada or the United States; and 30 days of post-launch fixes limited to defects and minor content edits." Nothing else in the legal text changes, `termsLastUpdated` does not move (the whole 3.5 Terms version is dated by D7), and the release guard stays. SITE appends a "Phase 4" section to `docs/3.5/LEGAL_CHANGES.md` with the old text, the new text, the reason (spec 5: one magnet included with Webline; the site and the Stripe description now say so) and the counsel questions in section 6.

### 4.9 Dead code

| What | Who | When |
|---|---|---|
| `webline.home` and the other keys listed in 3.1 | WEBLINE | With the rewrite |
| `components/webline/Reveal.tsx` | WEBLINE | After TOOLS drops its import (guarded by grep) |
| `components/sections/Clients.tsx`, `components/ClientRail.tsx`, `config/clients.ts` | GROW | After `/grow` stops importing them |
| `rail-lock` and `rail-caption` keyframes in `app/globals.css` | SITE | After the rail is gone |
| `systemSteps`, `faqs` (and their types) in `config/site.ts` | SITE | After the `llms.txt` switch |
| `proofResultSentence` in `config/site.ts` | SITE | Only if grep shows no importer at the end |
| `toolsHub` in `config/lead-magnets.ts` | TOOLS | With the `/tools` rewrite |
| `ProofBasisFacts` and the "More results" logic | CASES | With the rewrite |
| `components/Section.tsx` | nobody | Still used by `LegalDoc`, the blog and guides pages |
| `webline.stack.careNote` | WEBLINE | After GROW's welcome page stops reading it (A7) |

A deletion whose "when" has not arrived by the time its owner hands back is left in place and reported as waiting; the integrator makes it after all six packages have handed back (A17).

### 4.10 Homepage links

S0.12 sets `caseStudySlug` on KeyFoby and Stoneworks; `components/home/Results.tsx` already links a title only while `getCaseStudy(slug)?.published`. SITE also sets `proofWins` `caseStudy: "/case-studies/keyfoby"` and `"/case-studies/stoneworks"` in `config/site.ts` (read by `llms.txt`). Acceptance: on `/` and every `/for/*`, the three result titles link to their studies and each target answers 200.

---

## 5. File ownership

| File | Owner | Change |
|---|---|---|
| `components/SkipLink.tsx` (new) | SITE | S0.1 |
| `components/Nav.tsx` | SITE | S0.1; no other change |
| `components/Footer.tsx` | SITE | None expected (pages pass `newsletter`, A1) |
| `components/NewsletterSignup.tsx`, `components/CanadianBadge.tsx` | SITE (A2; they had no owner) | Styling only, 4.2 |
| `components/PublicChrome.tsx` | SITE | None expected |
| `app/layout.tsx` | SITE | None expected |
| `components/LegalLayout.tsx` | SITE | 4.3 |
| `app/blog/layout.tsx`, other `app/blog/**` | SITE | Layout only |
| `app/guides/layout.tsx`, other `app/guides/**` | SITE | Layout only |
| `app/not-found.tsx` | SITE | 4.3 |
| `app/start/page.tsx` (and `app/start/**`) | SITE | 4.3 |
| `components/FounderCard.tsx` | SITE (moved from ABOUT: only the guides use it after Phase 4) | 4.3 |
| `config/site.ts` | SITE | 4.2, 4.3, 4.4, 4.10 |
| `config/legal.ts` | SITE | 4.8 |
| `config/home.ts` | SITE | S0.5, S0.9, S0.12 |
| `config/industries.ts` | SITE | None |
| `components/home/**` (all existing files, and new `ui/PageHeader.tsx`, `ui/Ledger.tsx`, `ui/CallBand.tsx`, `ui/ToolList.tsx`, `ui/FaqDisclosure.tsx`, `ui/ProfileMark.tsx`) | SITE | S0 |
| `lib/seo.ts` | SITE | S0.14 |
| `lib/og-frame.tsx` (new) | SITE | S0.13 |
| `app/opengraph-image.tsx`, `app/twitter-image.tsx` | SITE | 4.7 |
| `app/llms.txt/route.ts` | SITE | 4.4 |
| `app/sitemap.ts` | SITE | 4.5 |
| `app/robots.ts` | SITE | None |
| `app/globals.css` | SITE | Rail keyframes; the sticky bar `scroll-padding-bottom` (A8): under 1024px, `html:has([data-sticky-bar]) { scroll-padding-bottom: calc(80px + env(safe-area-inset-bottom)); }` |
| `docs/3.5/LEGAL_CHANGES.md` | SITE | Append the Phase 4 entry |
| `app/webline/page.tsx`, `app/webline/opengraph-image.tsx`, `app/webline/twitter-image.tsx` | WEBLINE | 3.1 |
| `components/webline/**` (Hero, Sections, StickyBar, CheckoutNotice, CheckoutButton, Reveal, any new file) | WEBLINE | 3.1 |
| `config/webline.ts` | WEBLINE | 3.1 |
| `config/webline-delivery.ts` | WEBLINE | None expected |
| `config/products.ts` | WEBLINE | The edits in 3.1 (the Stripe description, two `revalidate` lists, one comment), nothing else |
| `app/about/layout.tsx`, `app/about/page.tsx`, `components/about/**` (new, optional) | ABOUT | 3.2 |
| `config/about.ts` | ABOUT | 3.2 |
| `app/case-studies/layout.tsx`, `app/case-studies/page.tsx`, `app/case-studies/[slug]/page.tsx`, `app/case-studies/[slug]/opengraph-image.tsx`, `app/case-studies/[slug]/twitter-image.tsx` | CASES | 3.3, 3.4 |
| `config/case-studies.ts` | CASES | 3.4 |
| `components/CaseStudyArticle.tsx`, `components/case-studies/**` (new, optional) | CASES | 3.4 |
| `app/grow/layout.tsx`, `app/grow/page.tsx`, `app/grow/welcome/page.tsx` | GROW | 3.5 |
| `components/grow/GrowForm.tsx`, `components/grow/WelcomeClient.tsx`, `components/grow/session.ts` (no change) | GROW | 3.5 |
| `config/grow.ts` | GROW | New `growPage`, `growWelcome`, `growForm`; existing exports unchanged |
| `components/sections/Clients.tsx`, `components/ClientRail.tsx`, `config/clients.ts` | GROW (moved from CASES: `/grow` is their only consumer) | Delete |
| `app/tools/layout.tsx`, `app/tools/page.tsx`, `app/tools/revenue-leak-calculator/page.tsx` | TOOLS | 3.6 |
| `config/tools.ts` | TOOLS | New `toolsPage`; `items` and `live` flags unchanged |
| `config/lead-magnets.ts` | TOOLS | 3.6.2; `leadMagnets`, `getLeadMagnet`, `publishedLeadMagnets`, `REVENUE_LEAK_SLUG`, `TOOLS_PATH` unchanged |
| `components/tools/RevenueLeakCalculator.tsx`, `components/tools/ToolsDemo.tsx` (new), `components/tools/tools-demo.module.css` (new) | TOOLS | 3.6 |
| `docs/3.5/OWNER_CHECKLIST.md`, `docs/3.5/PHASE4_PLAN.md` section 0 | Integrator, critic | Not builders |
| `TEKMADEV_3_5_MASTER_PROMPT.md`, `docs/3.5/tekmadev-3.5-homepage-reference.html`, `docs/3.5/grm-keyfoby.jpg` | The owner | Never edited or committed |
| `app/loading.tsx`, `next.config.ts`, `app/api/**`, `app/admin/**`, `app/portal/**`, `lib/mail/**`, `components/GuideArticle.tsx`, `components/LegalDoc.tsx`, `components/Section.tsx`, `components/LazyBookingEmbed.tsx`, `components/BookingEmbed.tsx`, `components/ConsentBanner.tsx`, `lib/*` other than `lib/seo.ts` and `lib/og-frame.tsx` | Nobody | Not touched in Phase 4 |

Cross-package changes the plan already makes (nobody waits): S0.1 to S0.14 (SITE, for everyone); WEBLINE's `config/products.ts` edits (no other package touches it); CASES' type change against SITE's `caseStudyJsonLd` (2.4 S0.14); GROW's deletion of the rail against SITE's keyframe cleanup (harmless in either order); TOOLS dropping `Reveal` against WEBLINE's deletion (guarded by grep); GROW dropping `webline.stack.careNote` against WEBLINE's deletion (guarded by grep, A7); GROW's welcome calendar on SITE's `CalendarSlot` props (S0.11, A10); CASES' band on SITE's `CallBand` `headingSize` (S0.6, A4).

Imports other packages rely on, which their owners must keep stable: `webline.stack.items[].title`, `webline.guarantee.headline`, `fillWebline`, `WeblineMoney`, `WEBLINE_ID` (WEBLINE; the portal and GROW read them); `getCaseStudy`, `publishedCaseStudies`, `CASE_STUDIES_PATH`, `PROOF_BASIS_FIELDS` (CASES; the homepage, `llms.txt`, the sitemap read them); `growNeeds`, `revenueBands`, `GROW_LEAD_SOURCE`, `CALL_MINUTES`, `GROW_WELCOME_PATH`, `GROW_NEED_PARAM`, `isGrowNeed`, `isRevenueBand`, `isGrowPath`, `pathFor`, `pathOrder`, `needLabel`, `revenueBandLabel` (GROW; the admin, the API, the CRM outbox and mail read them); `liveTools`, `toolById`, `toolsIntro`, `tools`, `HomeTool`, `ToolId` (TOOLS; the nav, the homepage and the sitemap read them); `leadMagnets`, `getLeadMagnet`, `publishedLeadMagnets`, `revenueLeakCopy` keys read by `lib/mail/lead-magnet.ts` and `lib/admin-api/tools/shape.ts` (TOOLS: rename nothing those files read; grep before removing a key).

---

## 6. Owner checklist additions (builders return them; the integrator writes them)

1. **Counsel: the included Review Magnet in the Terms.** Terms 5A now lists one Review Magnet in the Webline package (exact text in `docs/3.5/LEGAL_CHANGES.md`). Questions for counsel: if a buyer takes the design-approval refund, what happens to a magnet already made or shipped (make it only after the concept is approved, or let the buyer keep it); whether the Webline Agreement summary in `config/agreements.ts` should list it too (it does not today).
2. **When is a Webline buyer's magnet made?** Decide: after the concept is approved (recommended, it avoids a refunded build with a made magnet) or at purchase.
3. **KeyFoby case study.** It repeats the review numbers (200 in about 18 months, the next 50 in 2 weeks) with "Family business."; the dated screenshot go-live blocker covers it. If those numbers come out, they also come out of the study's "reviews" section and its third FAQ (`config/case-studies.ts`). Also: the bracket "[WHAT THE KEYFOBY SITE INCLUDES ...]" shows on previews only; send the pages, services and areas the site covers, or approve the study without them.
4. **Stoneworks case study.** Where is Stoneworks Interlock (city)? The study prints no location and no address until you say. Send the site details for "[WHAT THE STONEWORKS SITE INCLUDES ...]", and keep evidence of the $8K to $31K a month figure on file. The owner quote placeholder is the same item as the homepage's.
5. **Case study dates.** KeyFoby and Stoneworks carry 2026-11-29 as their published date; move both to the go-live day if you want them to match.
6. **The client rail is retired.** The stepping logo rail under the old homepage hero (last used on `/grow`) is deleted; `/grow` shows the three result cards instead. It can be restored from git if you want it back.
7. **Webline Plus on `/webline`.** The Plus card and its FAQ appear only once Plus is on sale (D3, then "Offered at the care step" in Admin, Pricing), the same rule as the homepage.
8. **Webline ads and DMs.** `/webline` now speaks to any business, not only startups. Check that running Webline ads and the DM campaign still match the page; the anchors `#wordpress-or-wix`, `#compare`, `#included`, `#faq` still work, and `#guarantee` and `#problem` land on their new sections.
9. **Webline copy you may reverse:** the "Priority build slot" bonus is gone (it implied speed); the other two bonuses are now items in "What you get"; the "three bad options" section became the comparison's intro; the comparison still has a column headed "Agency" (other firms, never Tekmadev).
10. **Content and motion graphics.** The `/grow` form still offers it and the welcome page lists it under custom work. Confirm you still sell it, or say so and it comes off both (the CRM matches the form label by exact text).
11. **About page:** the h1 "We are developers who build marketing technology, and we run what we build." and the profile links (LinkedIn, Instagram) beside your portrait; approve or change.
12. **Approve the new interface wording:** "See the case studies", "Read the case study", "Tell us about the business", "Two questions and where to reach you. Then you can book your call.", "Company facts" and "The case studies" (screen readers), the 404 page text, the `/tools` page text and the demo section text, "{name} on {network} (opens in a new tab)" for the profile links.
13. **Share cards** now use the bone frame with no glow. After deploy, re-scrape `/`, `/webline`, `/about` and all three case studies in the Meta, LinkedIn and X sharing tools (adds `/about`, KeyFoby and Stoneworks to the existing item).
14. **Stripe description.** The Webline product description now mentions the included Review Magnet; press Save on Webline in Admin, Pricing (live and test) after deploy, as the existing item says.
15. **D1 and D2 also need four texts changed by hand (A14).** The site's pages, `llms.txt` and the homepage follow the `goLive` switches. These keep their own words and change by hand when you decide D1 or D2: the message Stripe shows at Webline checkout (`config/products.ts`, `webline.checkout.submitMessage`), the Webline welcome email (`lib/mail/welcome.ts`), the portal onboarding page and the portal lead home.
16. **Phase 4 design calls you may reverse, each one change:** on pages that end in a dark band the newsletter sits under the footer links, as on the homepage (A1); case study pages print the intro once and no second summary paragraph under it (the summary still goes to `llms.txt`), and the owner's quote or video sits in the header (A3); on the welcome page, "Best fit for you" sits on the first card's label row (A9).
17. **KeyFoby's Review Magnet, in his study (OWNER CALL, A5).** The study calls his "a round tap disc we made for him", matching its photo, and never says "stand" or "QR code" about his. If his is a stand, or has a QR code, say so and the two lines change (the open item "Does KeyFoby's disc have a QR code?" covers the homepage). His study's first FAQ now asks "How is KeyFoby related to Tekmadev?" and answers "a family business"; the open item "What is KeyFoby to us, exactly?" applies to it too.
18. **The portal Plans page now lists ten Webline items.** It reads the `/webline` list, so "1 Review Magnet included", "30 days of post-launch fixes" and "Google Business Profile setup guide" appear there too (no portal file changes). Clients who bought Webline before 3.5 can read it there: see the existing item about sending them a magnet.
19. **Share card lettering (A16).** The share cards render in Geist Regular, the only face the image generator ships with, so their headlines are not bold. A bold face needs a font file added to the repo; say if you want it.

---

## 7. Acceptance for the whole phase

The integrator and the reviewers check all of this on the integrated tree.

**Code health**
- `npx tsc --noEmit` passes. `node docs/3.5/grep-gate.mjs` prints `GREP GATE: PASSED`; `node docs/3.5/grep-gate.mjs --review` shows "agency" only for other firms (the Webline comparison) and the About FAQ question, and no vendor name in visitor text.
- `npm run build` passes (integrator only, one at a time; retry once on the Turbopack font glitch). The production build with `VERCEL_ENV=production` still stops on the D7 release guard by design.
- `grep -rn "PHASE4-FIXTURE" app components config lib` prints nothing.
- `grep -rnE "useScroll|useTransform|whileInView" app components | grep -v "app/admin\|app/portal\|components/admin\|components/portal\|components/LegalDoc.tsx"` prints nothing. (`components/LegalDoc.tsx` keeps its reading-progress bar on the legal pages: out of Phase 4 scope, flagged for a later pass.)
- `grep -rnE "gold-gradient-text|className=\"eyebrow|<Eyebrow|\bgrain\b|text-ink-4|text-ink-5" app/webline app/about app/case-studies app/grow app/tools app/start app/not-found.tsx components/webline components/grow components/tools components/CaseStudyArticle.tsx components/home` prints nothing (the homepage already passes).
- No U+2014 and no U+2013 in any changed file; no "!" in any string in a changed config; no emoji.
- Every deletion in 4.9 is done or explicitly reported as waiting.

**Truth and offers** (read the rendered text of every changed page, both themes)
- Only spec section 6 claims, each with its must-appear words; KeyFoby "Family business." wherever his numbers appear; Fixible "our own repair shop"; Stoneworks "We built the site. The owner ran his own ads to it." and "Client"; Down2Detail and Dessert Shot without numbers.
- No other client and no trust logo anywhere; no rating or review markup (`grep -c aggregateRating` on every page's HTML is 0).
- Prices only from the tables, always with "CAD"; with a `PHASE4-FIXTURE` that empties `HomePrices`, no price prints on `/webline`, `/grow/welcome` or `llms.txt` (the care start delay, "starting 30 days after you buy", is not a price and may print).
- Every place that describes Grow says the client pays the ad spend directly to Google and Meta (including `/grow`'s meta description, A9).
- No payment-plan wording, no retired-guarantee wording, no delivery day count, no "first month free".
- "marketing technology" and "MarTech" only on `/about`.
- The bracket texts appear only inside `[data-placeholder]` elements in the dev HTML (`document.querySelectorAll("[data-placeholder]")` lists exactly: the Stoneworks quote on `/`, `/grow`, `/grow/welcome` and its study; the best builds on the homepage; the two "what the site includes" lines on the two new studies).

**Links and routes**
- Crawl every link on the changed pages (and the homepage) with GET and HEAD only: every internal target answers 200 or 308. No link to `/start`, `/tools/review-link-generator` or `/tools/ai-search-checker` in any rendered page.
- `/case-studies/keyfoby`, `/case-studies/fixible`, `/case-studies/stoneworks` answer 200; any other slug 404s.
- `/sitemap.xml` lists the three studies, `/tools`, `/tools/revenue-leak-calculator`, `/about`, `/webline`, and does not list `/for/*`, `/grow`, `/grow/welcome` or `/start`. `/robots.txt` unchanged.
- `/llms.txt` has the loop from `config/home.ts`, the five homepage FAQ items, all three case studies, the live tools and the demo, the Webline section with "1 Review Magnet", prices with CAD or the no-price wording.

**Accessibility and craft** (1440x900 and 390x844, light and dark, every changed page; reduced motion where there is motion)
- Section 4.1 skip link checks pass on every page listed there.
- `checks` reports no horizontal overflow and no standalone control under 44px.
- CLS under 0.01 from load to 9s on `/webline`, `/about`, `/case-studies/keyfoby`, `/grow`, `/grow/welcome` (with a session greeting set), `/tools`.
- Text contrast 4.5:1 or more (ink-3 is the lightest text); nothing under 14px carries text, footer included (A2); gold only in its six jobs.
- One h1 per page and no heading larger than it; headings in order; every section labelled.
- Pages that end in a dark band show the newsletter under the footer links; the others show it first (A1).
- Every share card (`/opengraph-image`, `/webline/opengraph-image`, the three `/case-studies/{slug}/opengraph-image`) read as rendered: no headline line wraps, the footer fits (A16).
- Under 1024px on `/webline`, tabbing through the page never puts focus under the sticky bar (A8).
- Keyboard order matches the eye; the FAQ opens with Enter and Space; the `/tools` chips move with the arrow keys.
- No text animates in; with reduced motion nothing moves except colour, and the demo shows its full conversation.

**Untouched contracts**
- The Webline checkout still works in code: `CheckoutButton` posts the same body to `/api/checkout` and the admin Test mode button renders as before (nobody clicks it).
- The `/grow` form's field names, honeypot, POST body, session key, welcome routing and booking metadata are unchanged.
- The homepage at 390, 768 and 1440 looks the same as before S0, except the KeyFoby and Stoneworks titles now link (with the arrow) to their studies and the footer's small print follows A2 (14px, no gold).
- The newsletter form and the homepage calendar behave as before: same fields and honeypot, same POST (nobody submits it), same calendar box, skeleton and fallback with no props passed (A2, A10).
- `app/loading.tsx`, `next.config.ts`, `app/api/**`, the admin and the portal are unchanged (`git diff --stat` shows none of them). With no admin edit in Phase 4, no "Prompt for the Tekmadev Admin app" is needed and `docs/mobile-admin/PROMPT.md` does not change.

---

## Integration (as built)

Written 2026-11-29 by the integrator, after all six packages had handed back
(ABOUT and TOOLS in the first run; WEBLINE, CASES, GROW and SITE by finishers
who picked up the builders the usage limit cut off). It records where the
integrated tree goes past or against this plan, and why. Each builder's own
report lists its smaller deviations; the ones that change what a visitor sees
are summarised here.

### Owner decisions of 2026-11-29: KeyFoby

Recorded in `docs/3.5/PLAN.md` 4.20 (with the canon rows in 3.2) and pointed
to from A18. Two decisions override spec section 6 and every KeyFoby row in
this plan: KeyFoby is a client (he paid for the work like any client), so
"Family business" never appears with him and his relationship reads "Client",
as Stoneworks' does; and his line is "We built the website and its search
rankings, and helped build his ads. He ran the ads himself.", because we
helped build his ads and he ran them. Short forms keep both halves.

What changed:

- `config/home.ts`: the two ledger notes ("KeyFoby, mobile locksmith. Our
  website and rankings, and help building his ads. He ran them.
  Relationship: client." and "... His first 200 took about 18 months.
  Relationship: client."), the result card body, its facts ("Website, search
  rankings and help building his ads" / "The ads himself" / "Client"), the
  Review Magnet source line ("Those numbers are KeyFoby's. Relationship:
  client.") and the comments that stated the old rule.
- `config/site.ts` `proofWins` (read by `llms.txt`): built "The website, its
  search rankings and help building his ads", owner did "Ran the ads
  himself", relationship "Client".
- `config/case-studies.ts`, the KeyFoby study: meta description (now "KeyFoby,
  a mobile car locksmith in Hamilton and a client, went from ..."), intro and
  summary ("... and a Tekmadev client"), the three facts, `services` ("Help
  building his ads" added), the "what we built", "what the owner did" and
  "what happened" parts, FAQ 1 ("A client. We built its website and its
  search rankings, and we made its Review Magnet. We also helped build his
  ads, and he ran the ads himself."), FAQ 2 and 3, the index blurb ("...
  KeyFoby is a client.") and the share card note, which now ends "Client."
  like Stoneworks' card (it renders on two balanced lines; the headline still
  does not wrap).
- `config/about.ts` (the results answer), `config/grow.ts` (the Grow offer's
  proof on `/grow/welcome`), `content/guides.json` (three guides; their
  `updatedAt` moved to 2026-11-29, so they show "Updated November 29, 2026";
  edited by JSON path, round trip checked byte for byte first; in the
  growth-partner guide Stoneworks became "also a client" so "client" is not
  repeated twice in a row).
- The nurture-3 marketing email: its source,
  `docs/email-templates/marketing/build-marketing.mjs`, then the project's own
  generator, which writes only local files (it reproduced the committed output
  byte for byte before the change). Only `nurture-3.html`,
  `_preview-nurture-3.html` and `lib/email-templates.generated.ts` changed.
- The one published blog post (`/blog/ai-renamed-si`) does not mention
  KeyFoby, so nothing in the database needed the owner.
- `docs/3.5/grep-gate.mjs`: a new rule reads the text after every "KeyFoby"
  (up to 700 characters, stopping at the next business's name) in `app`,
  `components`, `config`, `content`, `lib` and `docs/email-templates`, and
  fails on "family business" or "his/its own ads/advertising". It caught every
  old form when run against the Phase 3 `config/home.ts` (7 hits) and passes
  on the current tree; `--self-test` runs it on built-in good and bad samples
  (5 bad caught, 4 good passed, Stoneworks' "ran his own ads to it" after a
  KeyFoby sentence included).
- Docs: PLAN 3.2, 4.20 and a note over section 6; dated notes in
  PHASE3_DESIGN 2.4, 2.6, 2.8, 2.15 and 13; A18 here; the owner checklist
  (the open item answered, the counsel item added word for word under a new
  Counsel heading). The Phase 0 inventories in `docs/3.5/_inventory/` and
  the Phase 3 direction drafts are left as the record of the code they
  described.

### Requests between packages

| Request | From | Done | Why |
|---|---|---|---|
| Delete `proofResultSentence` | CASES | Already done by SITE | No importer |
| `components/webline/Reveal.tsx`, `webline.stack.careNote`, the rail keyframes, `systemSteps`/`faqs`, `toolsHub`, `ProofBasisFacts`, the client rail files | 4.9, A17 | All done by their owners | `grep` finds no reference |
| Fixible `about.types` `["LocalBusiness", "ElectronicsRepair"]` | SITE | Changed to `["LocalBusiness"]` | "ElectronicsRepair" is not a schema.org type, and validators flag the Article's `about`. Not in 3.4.4's list of Fixible changes; it changes no visible text |
| The homepage calendar skeleton overflows its 720px box from about 606 to 1023px wide (the third time slot was cut off) | GROW | Fixed in `components/home/b/CalendarSlot.tsx`: under 1024 a day cell's height stops at 68px | The skeleton fits at 640, 768 and 1023, light and dark; at 390 and from 1024 nothing changes (the cells are under 68px or the rule does not apply), so the homepage at 390 and 1440 is as before |
| Dark `--color-signal` from `#d8503f` to `#e0604f` | GROW | Not done | No public signal text sits on the dark surface any more (GROW's and WEBLINE's error lines are ink-2 words with a signal icon); the calculator's error line is 4.50:1 on the dark paper panel and the newsletter's 4.75:1 on dark bone, so both pass. A lighter token would also change the homepage's dark rendering and lower the admin test-mode bar's white text to 3.5:1. A later pass could give every error line one pattern (the calculator and the newsletter still use red words) |
| `productJsonLd` availability parameter | WEBLINE | Not done | 4.6 keeps `lib/seo.ts` as S0.14 left it; WEBLINE's guard (no Product while sales are paused) never claims "in stock" for something that cannot be bought |
| Uneven word gaps on the share cards | WEBLINE, CASES | Checked, no code change | The renderer sets Geist Regular with the -3 tracking; the gaps sit around diagonal letters ("KeyFoby went"). No line wraps and every note and footer fits (A16). The owner item on share card lettering covers a bold font file |
| Desktop header and footer links are 31px tall; "Cookie settings" 21px | ABOUT, WEBLINE | Kept as Phase 3 built them | They meet WCAG 2.5.8 (24px, with the spacing exception); the Phase 3 design gives them 44px rows under 1024, where every control measures 44px or more. The integrator's 44px check covers `main` and the sticky bars from 1024 and everything under 1024 |
| The ToolList name link measures 267x31 | TOOLS | Kept | Its hit area is a pseudo-element over the whole row; the check measures the anchor's own box |
| Webline's Product offer lists Europe while the included magnet ships to Canada and the United States | WEBLINE | Owner checklist (D8) | A market decision, not code |

### Where the packages went past the plan

- WEBLINE: the sticky bar's line is "Then {monthly} a month" (the planned "...
  for care" measured 201px against 164px at 360 wide); the Care head stacks;
  the Plus card's lead sits under its list; Product JSON-LD needs a printed
  price and a purchasable product; `components/webline/typeset.ts` keeps
  figures with their words; the band drops its second "Book a call" while
  Webline cannot be bought; `CheckoutButton` gained `errorClassName` for the
  sticky bar.
- ABOUT: `results.readLinkContext` (screen readers hear "Read the case study
  about KeyFoby") and `cta.bodyNoTool`; desktop rails for the "different" and
  results rows; the fifth "what" group spans both columns.
- CASES: "More case studies" repeats each other study's full index row
  (blurb and facts) instead of a title and one line, so no number appears
  without its must-appear words; Fixible's "for you" text says the ad spend
  sentence wherever Grow is described; `PROOF_BASIS_LABELS`,
  `caseStudyPlaceLine()`, the breadcrumb and share strings moved to config;
  the index's "More builds" line is its own copy of the homepage markup.
- GROW: the welcome page's portrait card sits beside the calendar (section
  4), and the calendar is capped at 564px under 1024 (now that the skeleton
  fits at any width, the cap could go; left as built); offer cards use a
  four-row subgrid; "What happens next" is sticky beside the form from 1024;
  form errors are ink-2 words with a signal icon; the form uses container
  queries; `components/grow/GrowResults.tsx` is new.
- TOOLS: `revenueLeakCopy.faqHeading`; calculator semantics (h3s, a valid
  `dl`, `role="alert"` with `aria-describedby`); the sending button keeps full
  opacity; the result panel keeps the paper tone; the last paper section
  drops its bottom rule above the footer; `ToolsDemo` takes `titleId`.
- SITE: the phone menu's Client login icon lost its gold circle; the 404 h1
  is held to 8em from 1024 (it moved the page by 0.044 on a cold font load);
  the root share card's strings live in `config/site.ts`; `Ledger` shares one
  figure column for two or three items; the share card headline tracking is
  -3 (the gate's "3.2" rule).

### Checks on the integrated tree

- `npx tsc --noEmit` exits 0; `node docs/3.5/grep-gate.mjs` prints GREP GATE:
  PASSED (710 files) with the KeyFoby rule; `--review` shows "agency" only
  for other firms, the About FAQ question, the legal clause and a key name.
- `npm run build` exits 0 (52 static pages; the three studies and their
  share cards prerender). The built `llms.txt` carries the new KeyFoby lines.
  The dev server kept serving the `llms.txt` it had cached before the change
  (it was identical to a copy taken at 22:20); a production build renders it
  fresh, and production revalidates it hourly.
- GET-only crawl: every sitemap URL, `/start`, `/grow`, `/grow/welcome` (also
  `?for=webline`), the four `/for/*` routes and the homepage answer 200; a
  two-segment unknown path answers 404. Every internal link and every `#`
  target on those pages resolves; no page links to `/start` or an unbuilt
  tool. Every page has one `main#main`, the skip link, the site header (none
  on the two `/grow` pages, by design) and a footer outside `main`; Tab then
  Enter moves focus to `main` on `/webline`, `/about`, a study, `/grow`,
  `/grow/welcome`, `/tools` and `/`. `aggregateRating` appears nowhere;
  "marketing technology" only on `/about`; no rendered page carries old
  KeyFoby wording; placeholders appear exactly where 7 lists them. The six
  share card routes and their Twitter twins answer `image/png`.
- Captures at 1440x900 and 390x844, light and dark, of the homepage, `/for/clinics`,
  every Phase 4 page, `/start`, the 404, `/privacy`, `/guides`, a guide and
  `/blog`: no horizontal overflow, CLS 0 everywhere except the 404 at 1440
  light (0.004, the footer heading re-wrapping on the font swap), no control
  under 44px in `main` or the sticky bars, no text under 14px other than the
  allowed mono labels, no contrast failure on the Phase 4 pages, FAQPage
  equal to the visible FAQ wherever there is one. The guides, blog and legal
  bodies and `/start` keep their pre-3.5 details (owner checklist, later
  pass).

### Not done, and why

- Nothing was submitted, bought, posted or written to the database; no
  checkout, subscribe or form button was pressed. The form, checkout and
  calculator error and sending states rest on the builders' fixture and
  DOM-injection captures.
- The FAQ's Enter key was not pressed by the capture tool (it sends no
  character event); the FAQ is native `details`, and Space was tested by the
  builders.
- Placeholders were not rendered in production mode: a local build with
  `VERCEL_ENV=production` stops on the D7 release guard by design. They go
  through the shared `Placeholder`, proven on the homepage in Phase 3.

## Review fixes and go-live check (as built, 2026-11-30)

The design, truth and engineering reviews ran on the integrated tree, an
adversarial verifier checked each finding, and three fixers applied the
confirmed ones inside their packages. The go-live checker then made the last
pass. Where this section and the body differ, this section wins.

- **Case studies index JSON-LD (E1).** The `ItemList` names each item by the
  business (`c.client`: KeyFoby, Fixible, Stoneworks Interlock), not by
  `c.card.title` as 3.3 says: a title carries a number, and a number may not
  travel without its must-appear words.
- **Not found (E5).** `app/not-found.tsx` exports metadata after all (4.3 said
  none): the title "Page not found" (`notFoundCopy.metaTitle`) and robots
  `noindex, follow`, which replaces the stray "index, follow" the root layout
  printed. Next adds its own `noindex` as well.
- **`llms.txt` keeps `getHomePrices().catch(() => NO_PRICES)` (E4, decided).**
  Dropping the catch would let a failed background regeneration keep the last
  priced file, but a request that waits on the render would get a 500 instead
  of a truthful file. The no-price wording ("One payment, shown on the Webline
  page") is true, and the file revalidates hourly, so 4.4 stands.
- **`/webline` share card (E3).** `app/webline/opengraph-image.tsx` and its
  twitter twin revalidate every 600 seconds, like the page, so a price change
  reaches the card (also the Stripe product image) within 10 minutes. The
  admin's price save revalidates page paths only.
- **Measure.** FAQ answers (`FaqDisclosure`, shared, the homepage included) cap
  at 32em, about 62 to 73 characters a line; case study story text at 34em,
  about 71.
- **Copy fixes.** The `/webline` refund answer (page and FAQPage) follows
  Terms 5A (written cancellation, refund within 10 business days, non-refundable
  on approval or once the build goes ahead with the buyer's knowledge); the
  welcome page's Grow card lists the search work and landing pages; "No fluff."
  left the newsletter blurb; small fixes on `/about` and the studies.
- **Welcome page.** "Best fit for you" stays on the first card's label row (A9)
  and wraps under the Grow label when Grow is the best fit; accepted. The
  calendar spans the container under 1024 now that the skeleton fits.
- **Placeholders, belt and braces.** `components/home/Results.tsx` keys the
  best-build placeholders by position, so the bracket text is never a React
  key in the page data. `Placeholder` returns null in production and every user
  is a server component (`components/home/Results.tsx`,
  `components/grow/GrowResults.tsx`, `components/CaseStudyArticle.tsx`); no
  config object that holds bracket text is passed to a client component (the
  built HTML carries no `quotePlaceholder` or `placeholder` field).
- **Dead CSS.** `.display-xxl`, `.gold-gradient-text` and `.grain` left
  `app/globals.css`; nothing used them. The shared `ToolList` list has
  `role="list"`.

Go-live checks on 2026-11-30 (GET only, against the dev server and the
production build): `npx tsc --noEmit` exits 0; the grep gate passes; `npm run
build` exits 0; every sitemap URL, `/start`, `/grow`, `/grow/welcome` and the
four `/for/*` routes answer 200 and a two-segment unknown path 404; no internal
link fails; no page links to `/start` or an unbuilt tool; every JSON-LD block
parses and none carries a rating or review; the built HTML under
`.next/server/app` (public routes) holds none of the gate's terms; `/start`,
`/grow` and `/grow/welcome` are `noindex`; `public/images/review-magnet` and
`app/loading.tsx` are untouched. The owner's go-live order is at the top of
`docs/3.5/OWNER_CHECKLIST.md`.
