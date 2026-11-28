# Phase 3 homepage, direction B: the system made visible

Proposal, 2026-11-28. Binding only once merged into `docs/3.5/PHASE3_DESIGN.md`. The reference keeps its 12 sections, order and copy; this changes execution, plus the copy the rules force (section 5). Written from renders of the reference and the current site at 1440 and 390.

## 1. Direction contract

**THESIS.** The homepage is a working model of the loop. The first thing a visitor sees is a missed call for a business like theirs being answered and booked; every later section is one part of that machine, shown with its receipts. It refuses the category default: promise headline over stock imagery, logo strip, three icon cards.

**OWN-WORLD.** Bone paper, ink type, ink hairlines. Gold means one thing, ready or booked: "ready to book.", the booked card, the loop's travelling pip, the Grow border. One physical object, the phone, with a real offset shadow. Pills for actions and chips, 24px cards, 2px ink rules only where something is a system (loop, tools). Fine print at reading size (15 to 16px, ink-2), because this brand's proof is its fine print. Geist 800 display, Geist text, Geist Mono only for the reference's labels, the 01 to 04 numbers and the phone's system line. Tabular numerals for every figure and price.

**STORY.** Understand: they bring customers ready to book to businesses like mine, and here it is working. Believe: four sourced numbers, results that say who did what, a founder with a face, terms in writing. Do: book a 30-minute call, or buy Webline without one.

**FIRST VIEWPORT, 1440x900.** Fixed 80px nav, transparent at the top. 12 columns, 1152px content (x 144 to 1296), 24px gutters. Left, columns 1 to 6, from y 128: the h1 at 84px in four fixed lines ("We bring you / {noun} / who are ready / to book."), the 20px lede on a 540px measure, both buttons at about y 600, the demo line under them. Right, columns 7 to 12: "Show me this for" and five chips in two rows (y 128 to 244); below them the 466x582 photo, right-aligned, and the 296px phone over its empty upper wall, overhanging its left edge by 72px, fully visible by y 780. The chips sit on top of what they change.

**FIRST VIEWPORT, 390x844.** Static 64px nav: logo and wordmark, 44px phone icon, Book a call pill, 44px menu. The h1 at 43px, same four lines (y 84 to 246). Chip label and one scrollable chip row (y 270 to 338). The 288px phone, centred, y 358 to 750; the photo starts 96px below the phone's top, so the phone floats over the empty wall and the scene's objects (bell, keys, tool belt) show beneath. The whole phone, booked card included, is on screen without scrolling, and the conversation plays out inside it.

## 2. Light and dark

The site opens light and turns dark only from the toggle (class on `html`; it ignores `prefers-color-scheme`). Tokens from `app/globals.css`; the phone adds five of its own.

| Section | Light | Dark |
|---|---|---|
| Nav | Transparent, then bone with a 1px line after 24px. No blur | Same on near-black |
| Hero | "ready to book." gold #a17a4f (3.5:1, large text only) | Gold #c89c65 (7.8:1), night photo |
| Phone | White screen, ink bezel and outgoing bubbles, bg-3 incoming, gold-tint booked card, signal red system line (5.7:1) | Screen #16140f, bezel #2a2620 with a 1px bone edge at 12% so it never melts into the page, bone outgoing bubbles, #2b2721 incoming, booked card #221b10, signal #d8503f (4.5:1) |
| Ledger, Results, Magnet, Writing | bg-2 bands, white cards, line-strong borders | bg-2 bands, except Results: its surface #1a1712 cards sit on the darkest ground (bg) and the border carries the edge |
| Loop, Tools, FAQ | Bone, 2px ink rules | Near-black, 2px bone rules, gold pips |
| Where to start | White cards, Grow gold-mid border | Surface cards, Grow border #d7b07a at 60% |
| Booking band | Ink band, calendar as a white paper card | Gold-tint #221b10 band (bone would glare at the end of a dark page), Cal dark theme |

Rules: ink-4 never carries text under 24px (3.3:1 light, 4.1:1 dark). Small gold text uses gold-deep (5.6:1, 5.5:1). Photos are never washed.

**Night photos.** Dark shows the same counter after hours, the product's own claim: a reply day or night. Five Higgsfield edits of the owner's heroes (ids in spec Phase 7) with Seedream 5.5, which keeps everything untargeted unchanged; 2k, quoted at 1.5 credits each, about 15 credits for two takes of all five. Prompt: "Same scene, camera, objects and composition. Evening after closing: window dark blue, one warm practical light on, brass catching it, deeper charcoal shadows. Upper half stays empty. No people, screens, text or logos." Files `public/images/hero/{variant}-night.jpg`, rendered with Next 16's theme-image pattern (`image.md`: both lazy with `fetchPriority="high"`, one hidden by `html.dark`; `priority` is deprecated), so only the visible one downloads. Until then, dark uses the day photo.

## 3. Section by section

Global: section padding 128px desktop, 80px phone; side padding 32px, 20px under 640. Scale: h1 84/43, h2 clamp(34px, 4.2vw, 52px), h3 30 (KeyFoby 36), lede 20/18, body 17/16, fine print 15, labels 11 to 12. Remove `body { overflow-x: hidden }`; add `data-scroll-behavior="smooth"` to `html`. No `useScroll` or `useTransform` on the homepage. Focus: 2px gold-deep outline, 2px offset. Every CTA, chip, replay and `tel:` link reports through the Phase 6 `track()` helper.

**1. Nav.** Stays: logo, four links, phone, Book a call. Better: on `/` and `/for/*` links are same-page anchors (#loop, #results, #start, #tools); an absolute `/#loop` would drop the visitor's industry. Theme toggle and client login stay as 44px icons. 1440: logo, centred links, toggle, login, "1-866-966-1988" as text, Book a call. 390: static so it never stacks with the bottom bar; links and toggle move into the menu; gaps tighten under 380px.

**2. Hero.** Stays: chips, headline, lede, buttons, phone over photo, sample caption. Better: (a) chips sit above the media on desktop and under the headline on phones, next to what they change; a radiogroup labelled "Show me this for", arrow keys move the selection. (b) The noun's own line keeps four lines in every variant: no shift on switch. (c) With motion on, the thread has a fixed viewport (360px desktop, 290px phone), messages anchored to the bottom like a real chat, so the phone never changes size; with motion off it shows the whole thread at natural height, decided before first paint. (d) Phone and photo share one grid cell, offset by margins, never absolutely positioned, so the caption always lands below. (e) Only the demo is a client island. A11y: the animated thread is `aria-hidden`; a visually hidden list carries the conversation; no live region. After one full play the replay icon becomes a replay arrow; on phones the button first scrolls the phone into view. Phones: one chip row with scroll-snap, a right-edge fade, the selected chip scrolled into view; chips wrap from 640px. States: chip hover, pressed, selected (ink fill), focus; demo armed, playing, finished, switching. Only the active variant's image renders, `sizes="(min-width: 1280px) 466px, (min-width: 1024px) 38vw, calc(100vw - 40px)"`.

**3. Proof ledger.** Better: sources at reading size (15px ink-2, not 13px grey); figures 56px, tabular; the first three cells link to their evidence (KeyFoby card, #review-magnet, Fixible card), with an arrow that nudges on hover; the 20+ fact has neither. 1440: four columns on a bg-2 band. 1024 to 1279: 2x2. 390: ledger rows, figure in a 104px column, words beside it: about 560px tall where the reference takes 1400px.

**4. The loop.** Better: the 2px rule becomes a track with a pip per step, and a 1px return line runs under the row from 04 back to 01 into an arrowhead, so it reads as a loop with motion off. Step 02's note links up to the phone and replays it; step 01's note links to the Fixible case study. Pips replace the vertical rules. 1440: heading 7 columns, paragraph 5, bottom-aligned, four step columns. 640 to 1023: 2x2. 390: a vertical rail on the left, content indented 28px.

**5. Results.** Better: balanced with or without video. No video (today): KeyFoby spans 12 columns, words in 7, its three facts as a definition table in 5; nothing pretends to be media. With `keyfoby.video = { src, poster, captions }`: a 16:9 player in 7 columns (poster, 64px play button, `preload="none"`, captions, no autoplay), words and facts in 5. Fixible and Stoneworks below at 6 columns, equal height, fact strips aligned at the bottom. An h3 links to its case study only when one exists (Fixible today). Build chips link out when config has a URL. 390: stacked; facts as label-left, value-right rows.

**6. Where to start.** Better: equal heights, CTAs on one baseline, lists as hairline spec rows. Grow is marked by its gold-mid border and the only filled button; the reference's gold glow shadow goes. "$997" at 56px with "CAD" at 18px on its baseline. Get Webline goes to `/webline`, never to checkout. 1440: three columns. 390: stacked, 24px padding.

**7. Review Magnet.** Better: the real photo (`public/images/review-magnet/review-magnet.jpg`, 4:5) with nothing drawn over it; figures as ledger rows on phones, the section 3 pattern. 1440: photo in columns 1 to 5, words in 7 to 12, centred. Anchor `#review-magnet`.

**8. Free tools.** Better: a config list with a live flag per tool; the count comes from the data; finished at any count: one tool is a full-width row (tag, name, description, arrow), two or three are columns under the 2px rule. The whole block is the link. 390: rows.

**9. What we put in writing, founders.** Better: bodies in ink-2 at 16px. The card shows Shajeed's portrait (`kazi.webp` through `next/image`, 3:2 crop at 50% 30%, never the 2.9MB original), the statement, two caption lines from config. A second photo in config makes two 4:5 portraits. 1440: list in columns 1 to 6, card in 8 to 12. 390: stacked.

**10. FAQ.** Better: native `details` (works without JS), 44px summaries, a plus that turns into a cross, answers at 17px and 62ch. FAQPage JSON-LD reads the same five entries. 1440: heading 4 columns, list 8. 390: stacked.

**11. Booking band.** Better: the calendar keeps `LazyBookingEmbed`'s reserved 720px; "Pick a time" jumps to it. After 10s without the embed: one line and a link to the booking page (new UI copy, needs approval). 1440: words in columns 1 to 6, centred against the calendar. 390: words, then calendar.

**12. Footer.** The shared footer stays (newsletter, cookie settings, legal links); its last line follows the reference: legal name and "Built and supported from Hamilton and Ottawa, Ontario". Anchors move to the new ids (`footerColumns`).

**Sticky bar, under 768px.** Book a call pill and a 48px phone button, 64px plus the safe-area inset, bone with a top hairline. Shown only while the nav's Book a call is off screen, #book is out of view and the consent banner is closed. Its height is reserved at the bottom of the page.

## 4. Motion plan

Motion 12.38 (`motion/react`) in `LazyMotion` with `domAnimation`, under `MotionConfig reducedMotion="user"`; CSS for hovers. Transform and opacity only. Springs never overshoot (`bounce: 0`). Ease out `cubic-bezier(0.16, 1, 0.3, 1)`, ease in `cubic-bezier(0.4, 0, 1, 1)`.

| Motion | Job | Trigger | Timing | Reduced motion |
|---|---|---|---|---|
| Phone demo, the authored moment | A missed call becomes a booking | Once when half the phone is in view (on load on desktop, first view on phones); replay; industry change. Paused while the tab is hidden (`usePageInView`) | Per message: typing bubble 500ms on the speaker's side, then a 10px rise and fade (spring, `visualDuration: 0.3`), older messages slide up. After 700ms the booked card: 12px rise, scale 0.96 to 1 (`visualDuration: 0.45`). About 8.5s in all | Full thread at natural height, no autoplay; replay steps through with 150ms fades |
| Industry switch | The system adapts | Chip select | Photo crossfade 300ms, once the new image has loaded; noun out 140ms, in 220ms (6px); thread fades 150ms, replays | Instant swap |
| Loop pip | The steps feed back into one | Row 40% in view, once | Pip moves step to step (420ms legs, 150ms rests), each pip turns gold, then it returns to 01. 2.2s | Static, pip at 01 |
| Buttons, chips, linked cards | Feedback | Hover, press | Arrow child moves 2 to 3px (150ms); inner surface 0.97 to 0.98 on press (100ms); the box never moves | Colour only |
| FAQ | Continuity | Open, close | Answer fades and rises 4px (200ms), icon turns 45 degrees; close fades 120ms first | Instant |
| Sticky bar | Keep the action near | Section 3 | In 240ms, out 160ms, by transform | No transition |

Arming: the existing pre-paint theme script also sets `data-motion` on `html` when motion is allowed; only then does CSS hide unplayed messages, and the flag is cleared after 5s if the player never starts. Without JS the full conversation is in the HTML. Nothing else moves: no headings, body copy, section entrances, scroll effects or count-ups.

## 5. Copy changes the rules force

| Reference | Replacement | Rule |
|---|---|---|
| Want it on your own phone? Call [DEMO NUMBER], hang up, and watch the text arrive. | Want to hear it on your own phone? Call 1-866-966-1988 and our AI receptionist answers. (from `business.phone`, a `tel:` link) | Owner input |
| $997 / once, then $77 a month for care | {amount} CAD / once, then {monthly} CAD a month for care (`getDisplayProduct("webline")`, `formatMoney` with `code`); no row: no price block | CAD, live prices |
| ...review requests for $297 a month. | ...review requests for {monthly} CAD a month, plus a {setup} CAD setup (clause only while the row's setup is above 0); no row: ends at "review requests." | CAD, live prices, D3 |
| Live within 3 days of finishing onboarding | Live as soon as your onboarding is finished | D1 (`goLive.weblineDays`) |
| $197 / each on its own | {amount} CAD / each on its own; no row: omitted | CAD |
| Free: get your Google review link and QR code | Unchanged, shown only while that tool is live | Page not built |
| 200 reviews took 18 months. | 200 reviews took about 18 months. | Section 6 wording |
| His first 200 took 18 months. | His first 200 took about 18 months. A family business. | Section 6, must-appear text |
| ...from Hamilton and Ottawa. | ...from Hamilton and Ottawa, Ontario. | Location rule |
| Three free tools. | {Count} free tool(s). (today "One free tool.") | Count from data |
| Writing 02: Live on the date we agree, or your first month is free. / The clock starts when you finish onboarding. The date goes in your agreement before you pay. Also the FAQ "How fast can we be live?" answer | Live as soon as your onboarding is finished. / How long onboarding takes depends on your business and the tools you already use, and you can follow every step in your client portal. | D1, D2 (`goLive.firstMonthFree`, `goLive.weblineDays` restore the reference) |
| FAQ: ...$997 once, then $77 a month for hosting and care. | ...{amount} CAD once, then {monthly} CAD a month for hosting and care. With no row: "Yes. Webline is the whole purchase, with a monthly plan for hosting and care. You can buy it without a call." | CAD, live prices |
| Shajeed I., founder, Hamilton · [CO-FOUNDER NAME], Ottawa | Two config lines: Shajeed I., founder, Hamilton / Rafi, co-founder, Ottawa | Owner input |
| [Photo: the founders...], [Photo: a real Review Magnet...], [KeyFoby video testimonial goes here], [Booking calendar embeds here] | Shajeed's portrait (alt "Shajeed I., founder of Tekmadev"); the real product photo; nothing until `keyfoby.video` is set; the live calendar | Owner input |
| [OWNER QUOTE, in his words], [BEST BUILD 3 to 5] | One `Placeholder` component: bracket text outside production (`VERCEL_ENV`), nothing in production | Owner input |
| Tekmadev Innovation Inc. | Tekmadev Innovations Inc. | Legal name |

Flagged, not changed (the lead decides with the owner): KeyFoby "got it to the top of the results" claims a position (section 6: "its search rankings"). Fixible "Everything we sell gets tested there first" goes beyond section 4. Webline "Custom 5-page site" against "up to 5 pages" in `config/products.ts`. Writing 03 "Leave whenever you want" against 30 days' written notice for growth plans. The ownership answer lacks PLAN 3.4's "on request". The Stoneworks h3 drops "revenue".

## 6. Risks, and what would make it feel wrong

- **A toy.** A slow demo, a loop, a bounce, a sound or confetti on the booked card turns proof into a gimmick. One run, about 8.5s.
- **A measurement by accident.** No per-message timestamps, no "replied in 9 seconds": a capability would read as a measured average.
- **The phone eating the industry.** If the scene's objects vanish behind the phone, message match is gone. Check all five photos at both widths.
- **Motion creep.** The pip, crossfades and nudges are the whole secondary budget. One more entrance effect and it looks generated.
- **Off-palette nights.** Blue casts, people, screens, text or logos: reject the edit, keep the day photo.
- **The chips moved.** On desktop they leave the headline's side for the media column. If the owner reads the reference's order as fixed, they return above the h1 with nothing else changed.
- **Hidden chips.** If nobody scrolls the phone chip row, wrap it.
- **An interpretation.** Starting on first view on phones reads "plays once on load" loosely; the lead accepts or reverts.
- **The consent banner** covers the bottom of a 390x844 screen on a first visit, booked card included. Raise with its owner.
- **Arming** never ships without the 5s release.
- **Shared files.** `Nav.tsx`, `Footer.tsx`, `config/site.ts`, `app/globals.css`, `app/layout.tsx` need their owners.
- **Wrong feel overall.** Mock UI cards, fake screenshots or metric tiles turn it into a software dashboard. The phone is the only rendered interface on the page.
