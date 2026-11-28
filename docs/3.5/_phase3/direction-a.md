# Direction A: Precision

Phase 3 homepage, direction A. Written 2026-11-28 against the approved reference, spec section 7 and PLAN section 3. Hero numbers were measured in headless Chrome with Geist and the real photos on a throwaway mock.

## 1. Direction contract

**THESIS.** The page reads like a ledger someone has checked: every claim is a figure, what it counts and where it comes from, on one strict grid. It refuses the category default (stat tiles with icons, glowing cards, gradient headlines, motion on every section). Everything is still except the phone demo, because the demo is the product working.

**OWN-WORLD.** Bone paper and ink. Gold has four jobs only: "ready to book.", the booked card, the selected state, focus. Rules carry the structure: a 2px ink rule opens each ledger (proof, loop, tools), 1px rules separate entries. Figures are Geist 800 with tabular numerals. Geist Mono only where the reference puts it, plus the demo's system line. No gradients, glows, blur, grain or aurora. The one dark, glossy object is the phone. Remove the copy and you still see a grid of rules and figures, two photographs, one phone.

**STORY.** The visitor sees their trade in the headline, watches a missed call become a booking in about seven seconds, reads the proof with its fine print attached, sees the four steps behind it, picks a way in and books 30 minutes.

**System.** 12 columns of 74px with 24px gutters (1152px content; 8 columns at 768px; 20px padding on phones). h1 800, line-height 0.92, -0.04em; h2 52px (34px on phones); h3 40, 32 or 28px; figures 64px tabular (40px on phones); lede 20px; body 16px/1.6; notes 14px ink-3, up from 13px; mono labels 11px. Every section head: h2 in columns 1 to 7, intro in 9 to 12 on the h2's last baseline. The site's radii. Padding 136px around loop, results and offers, 104px elsewhere (72 and 56 on phones).

**The headline is set, not wrapped:** four fixed lines, "We bring you / customers / who are ready / to book.", gold on "ready" and "to book.". The noun line stacks all five nouns in one grid cell, so a switch never re-wraps it. Size `clamp(48px, 15cqi, 88px)` of its column; the longest line, "who are ready" (6.49em), always fits: 52.5px at 390, 88px at 1440.

**First viewport, 1440x900.** Nav 72px. Columns 1 to 7 (662px): the h1 from y=120, the "Show me this for" chips in two fixed rows, the lede (three lines), both buttons on one row, the demo line. Columns 8 to 12: the 4:5 photo frame (466 x 583), bottom-aligned so its caption and the demo line share a baseline. The phone, 320px wide, sits 28px below the frame top and hangs 48px over its left edge; the photo's subject shows in the 194px strip beside it. With 48px under the hero, the ledger's opening rule lands on the fold.

**First viewport, 390x844.** Nav 64px, the h1, the chips, then the phone over its photo with its top 300px (header, missed call, two messages) on screen, so the demo plays where it is seen. Lede, buttons and demo line follow.

## 2. Light and dark

All values are existing tokens in `app/globals.css` except one dark bezel.

| Section | Light | Dark |
|---|---|---|
| Nav | Bone; a 1px rule once scrolled | #0e0d0b; the same rule in the dark line token |
| Hero | Ink h1; gold #a17a4f on "ready to book." (3.5:1, large text only) | Bone h1; gold #c89c65 (7.8:1); photos at brightness 0.92, never a wash |
| Phone | Black bezel, white screen, ink outgoing bubbles, bg-3 incoming | Graphite bezel #1f1c17 with a line-strong ring (black vanished on the dark page in the mock); screen #0e0d0b; bone outgoing bubbles with ink text; surface incoming; missed-call red 4.75:1 |
| Ledger, loop, tools, FAQ | Ink rules and figures, ink-3 notes (6.9:1), gold-deep numbers (5.5:1) | Bone rules and figures, ink-3 (6.8:1), gold-deep (5.5:1) |
| Results, offers, writing | Results and writing on bg-2 bands, offers on bone; white sheet and cards; Grow with a 1px gold border | Same bands in dark tokens; surface sheet and cards with line-strong borders; dark gold on Grow |
| Review Magnet | Photo in a line-strong frame | Same; photo untouched |
| Booking band | Ink band, bone text, the calendar as a white sheet (it follows the site theme) | bg-3 #080706 between line-strong rules, calendar dark. Not inverted to bone: at night a bright band flashes |
| Footer, sticky bar | Bone, 1px top rule | Dark, dark rule |

Buttons flip with the tokens. Focus: 2px gold-deep ring in light, gold in dark, 2px offset. ink-4 never carries text (3.3:1 on bone).

## 3. Section by section

**1. Nav.** Keeps logo, four links, number, Book a call; adds the theme toggle (44px hit area). Sticky and solid from 1024px; an IntersectionObserver sentinel, not a scroll listener, switches its rule on. Anchors get `scroll-margin-top: 88px`. The number is a tabular `tel:` link from `config/site.ts`. At 390: logo, toggle, pill; no links, no menu; the number moves to the sticky bar. Client login moves to the footer.

**2. Hero.** Every element and its copy stay, except the demo line.
- Chips move under the headline they edit, in fixed rows: 2 + 3 from 480px; on phones a two-column grid with "Any service business" alone on top. Natural wrapping orphaned "Professional offices" at 1440.
- One DOM order: h1, chips, figure, body. Grid areas place it on desktop, so focus order matches the eye; phones read it in order, so the demo comes before the lede.
- The phone has one fixed height, the tallest variant's thread (527px at 320px wide): neither the demo nor a switch moves anything.
- Phones: the frame runs 150px below the phone, `object-position: 50% 100%`, so the subject shows under it.
- `next/image` with `preload` on the active photo (Next 16 deprecates `priority`), `sizes="(min-width: 1024px) 466px, 100vw"`; the other four lazy, prefetched on chip hover or focus.

States: chip selected (ink fill, `aria-pressed`, same weight so widths never move), hover, focus. Demo idle (full thread, server-rendered, shown without JS), playing, finished, replaying. The number link is `nowrap`; it broke mid-number at 390 in the mock.

**3. Proof ledger.** The 2px rule opens it (no band hairline above to double it), 1px rules divide the columns, figures share one baseline. No count-up, no icons. At 1440, four columns. At 390, four rows with a 96px figure column: 494px tall instead of about 760.

**4. The loop.** The steps sit in a ruled frame that closes: the 2px top rule, a 1px return rule under the row, 1px ends, and a small chevron on the left end pointing up into 01. The frame is the loop; one gold marker travels it once. At 1440, four columns, numbers 11px mono gold-deep, h3 30px. At 390 the steps stack, the 2px rule runs down the left edge, the return rule up the right; no marker.

**5. Results.** One statement sheet replaces three cards: a single white surface, entries split by 1px rules. KeyFoby takes the first row; Fixible and Stoneworks share the second. Facts are ruled mini-tables (label 13px ink-3, value 15px 600).
- No video (today): KeyFoby's h3 at 40px fills internal columns 1 to 7, body and facts 8 to 12. A complete typeset entry, not an empty slot.
- `keyfoby.video = { src, poster, captions }` in config: a 16:9 video (native controls, captions, `preload="none"`, no autoplay) takes columns 1 to 7 and the h3 drops to 32px.
- More builds: names as text links with an external arrow; no URL means plain text, never a chip that looks clickable. Production reads "Down2Detail, Dessert Shot".

At 390 the entries stack and facts become label and value rows.

**6. Where to start.** The cards share a subgrid of six rows (label, h3, price or fit line, features, note, button), so everything lines up across them. Features are ruled rows. Grow keeps its gold label, 1px gold border and the only filled button; the gold glow goes. Webline: "$997" at 48px with "CAD" small on its baseline (one `formatMoney(cents, currency, { code: true })` string, split at the space), then "once, then $77 CAD a month for care", from `getDisplayProduct("webline")`. "Get Webline" goes to `/webline`. A missing row drops only its price. At 390 the cards stack.

**7. The Review Magnet.** The real photo (`public/images/review-magnet/review-magnet.jpg`) is a 4:5 plate in columns 1 to 5, no overlay: the loudest image on the page, as it should be, because it is the product. Text in 7 to 12; the cells in the ledger style at 32px. Alt: "The Review Magnet we made for KeyFoby: a round tap disc with a Google G and five stars." The free link appears only once `/tools/review-link-generator` is live. At 390 the cells become ledger rows.

**8. Free tools.** Ruled rows instead of three columns: the list follows a live flag, and rows look complete with one tool or three. At 1440: label in columns 1 to 2, name (24px) 3 to 6, blurb 7 to 11, arrow 12; the whole row is the link. At 390: label, name with arrow, blurb. No live tool: no section, no nav link.

**9. What we put in writing, with the founders card.** Items are ruled rows, numbers on each heading's first baseline. The card shows Shajeed's photo (`public/images/assets/kazi.webp`) as a 4:5 portrait, 160px wide, top left, alt "Shajeed I., founder of Tekmadev", with both caption rows beside it from a founders list in config; the statement runs full width below. A second photo later renders two captioned portraits. At 1440: list in columns 1 to 6, card 8 to 12.

**10. FAQ.** Adds a plus icon that turns to a cross (the reference has no disclosure cue). Native `details` and `summary`, at least 44px tall; answers at most 62 characters a line. FAQPage JSON-LD uses the same resolved strings, prices included. At 1440: h2 in columns 1 to 4, list 5 to 12.

**11. Booking band.** The calendar is the object: a sheet in columns 7 to 12 with its measured height reserved, the black hole loader while it loads, and the booking-page link plus the number if it fails. The button moves focus into it (and scrolls to it on phones). h2 72px in columns 1 to 6.

**12. Footer.** The reference line, with the corrected legal name, closes the shared footer as a colophon under the link columns Phase 4 needs (Guides, Blog, newsletter). Cookie settings stays.

**Sticky bar (phones).** Solid, 1px top rule, safe-area padding: "Book a call" plus a 48px phone button labelled with the number. Shows after 400px of scroll; hides over the booking band and while the consent banner is open (both use the bottom edge). The footer adds its height to its bottom padding.

## 4. Motion plan

Motion v12 from `motion/react`, inside `MotionConfig reducedMotion="user"`. No `useScroll` or `useTransform` on the homepage, no parallax, no pinned sections, no text entrances. Transform and opacity only.

| Motion | Job | Trigger | Timing | Reduced motion |
|---|---|---|---|---|
| Phone demo, the one moment | A missed call becomes a booking | Load, once half the phone is visible (`useInView`, once), else its first view; replay button; industry change. Waits in a hidden tab (`usePageInView`) | System line fades 200ms. Typing dots 450 to 600ms before each message. Bubbles: spring, `visualDuration` 0.32, bounce 0, from y 10px and scale 0.96, origin at the tail, about 1.05s apart. Booked card at about 7s: spring 0.45, bounce 0.1 | Full thread, static. Replay steps through without movement |
| Industry switch | Confirm the change | Chip press | Chip colours 120ms. Noun out 140ms ease-in, in 220ms `cubic-bezier(0.16, 1, 0.3, 1)` (opacity, y 0.08em). Photo crossfade 300ms once decoded. Thread fades 120ms, then replays | Instant swap |
| Loop marker | Show 04 returns to 01 | 40% in view, once, desktop | A 24px gold segment runs the frame clockwise, 1.8s, `cubic-bezier(0.65, 0, 0.35, 1)`, then rests at 01 | Rests at 01 |
| Buttons, tool rows | Feedback | Hover, press | Arrow child +2px (rows +4px), 150ms; label +1px on press, 100ms; the hovered element stays still | Colour only |
| FAQ | Open and close | Toggle | Icon turns 45 degrees, 180ms; answer fades in with y -4px, 200ms; closing is instant | Icon swap |
| Sticky bar | Arrive | The rule above | In from y 100%, 240ms ease-out quint; out 180ms ease-in | Opacity 150ms |

Failsafe: unsent messages start at opacity 0 only under `html.js`, and a 3s CSS animation reveals them if the component never starts. "Watch it answer a lead" first brings the phone into view when under 60% of it shows. The PLAN section 5 fixes ship here: `data-scroll-behavior="smooth"` on `<html>`, and `body { overflow-x: hidden }` removed (it breaks the sticky bar).

## 5. Copy changes the rules force

| # | Reference | Replacement | Why |
|---|---|---|---|
| 1 | Want it on your own phone? Call [DEMO NUMBER], hang up, and watch the text arrive. | Want to hear it on your own phone? Call 1-866-966-1988 and our AI receptionist answers. (from config, a `tel:` link) | Owner input |
| 2 | Ledger note 2: "His first 200 took 18 months." | "His first 200 took about 18 months. A family business." | Section 6 |
| 3 | "200 reviews took 18 months." | "200 reviews took about 18 months." | Section 6 |
| 4 | KeyFoby: "We built the website and got it to the top of the results." | "We built the website and its search rankings." | Section 6 wording; "the top" claims more |
| 5 | Fixible: "Everything we sell gets tested there first." | "It runs on the same system we sell." | Not in section 6, and false for ads (Fixible runs none). Spec section 4 wording |
| 6 | Webline: "Live within 3 days of finishing onboarding" | "Live as soon as your onboarding is finished" | D1. Config switch `goLive.weblineDays` (null) |
| 7 | Writing 02: "Live on the date we agree, or your first month is free." and "The clock starts when you finish onboarding. The date goes in your agreement before you pay." | "Live as soon as your onboarding is finished." and "How long onboarding takes depends on your business and the tools you already use, and you can follow every step in your client portal." | D1, D2. Switch `goLive.firstMonthFree` (false). Second line is canon in `config/site.ts` |
| 8 | Writing 03: "Leave whenever you want." | "Either side can end a growth plan with 30 days' written notice." | The Terms (PLAN 3.3) |
| 9 | FAQ "How fast can we be live?": the 3 days and the agreed date | The two canon sentences from row 7 | D1, D2; the same switches restore them |
| 10 | FAQ "What do I own if I leave?" | PLAN 3.4 exact words (adds "You own" and "on request") | Canon, matches the Terms |
| 11 | $997, $77, $297, $197, the FAQ included | Live values with CAD. A missing row drops the price: "Yes. Webline is the whole purchase, with a monthly plan for hosting and care. You can buy it without a call." | Prices rule |
| 12 | "Three free tools." | A count word from the live tools ("One free tool." today); unbuilt tools and the review-link line stay hidden | Owner input |
| 13 | "Pick a time" | "Book a call" | Book a call everywhere |
| 14 | Founders photo slot and "[CO-FOUNDER NAME], Ottawa" | Shajeed's photo; "Shajeed I., founder, Hamilton" and "Rafi, co-founder, Ottawa" from config | Owner input |
| 15 | "Tekmadev Innovation Inc." | "Tekmadev Innovations Inc." | Legal name |
| 16 | Video, Review Magnet photo and calendar labels | Removed. [OWNER QUOTE, in his words] and [BEST BUILD 3] to [BEST BUILD 5] render through Placeholder | Owner input |

`process.env.VERCEL_ENV` is server-only: Placeholder must render on the server (or take the flag as a prop), or the brackets would reach production inside client components.

## 6. Risks, and what would make it feel wrong

- **Calibration.** This sits near the generic hairline and tiny-mono-label look. Guardrails: no serif, no italic, mono only where the reference has it, and a rule or label with no data beside it is deleted.
- **Too cold for a locksmith or a clinic owner.** If it reads like a bank statement, add photograph, not ornament.
- **Owner calls.** Chips under the headline and the phone before the lede on phones (fallback: reference order, demo starting on first view); one results sheet (fallback: three bordered entries); the quiet dark band; Client login out of the top bar; one tools row until Phase 5.
- **Platform.** `cqi` units and subgrid need Safari 16+ and Chrome 117+; fallbacks are media-query sizes and fixed row heights.
- **Wrong when:** motion spreads past the demo; gold turns decorative (`gold-gradient-text`, underlines); cards grow glows or icons; mono labels multiply; the h1 re-wraps; a placeholder reaches production.

Imagery: no new Higgsfield generation needed. The five hero still lifes and the real Review Magnet photo carry it; a sixth industry needs one more still life in the same style.
