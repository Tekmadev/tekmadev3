# Tekmadev 3.5, Phase 3: homepage design (binding)

Written 2026-11-28 by the Phase 3 design judge. This file is binding for the four Phase 3 packages: FOUNDATION, HERO, SECTIONS_A and SECTIONS_B. Where it disagrees with `_phase3/direction-a.md` or `_phase3/direction-b.md`, this file wins. Where it disagrees with the master prompt (sections 3, 5, 6, 7), PLAN section 3 or an owner input dated 2026-11-28, those win: the builder follows them and reports the conflict.

Read before building: the master prompt sections 3, 5, 6 and 7 (Phase 3), PLAN sections 3 and 5, the approved reference (`docs/3.5/tekmadev-3.5-homepage-reference.html`), this file. Every builder loads the skills `impeccable:impeccable` and `ui-ux-pro-max` with the Skill tool before any UI work, reads `node_modules/next/dist/docs/` before using a Next API it is not sure of, and checks the Motion API in `node_modules/framer-motion/dist/types/index.d.ts` (Motion 12.38, imported from `motion/react`) before using it. No GSAP, no anime.js.

How the numbers here were found: type, chip and phone thread sizes were measured in headless Chrome on the dev server with the site's own Geist (`judge/measure.js` in the session scratchpad). Contrast ratios were computed from the tokens in `app/globals.css`. The reference, the current site and direction A's mock were rendered at 1440 and 390 and looked at.

---

## 0. Scores and the choice

Scored 1 to 5 against the seven criteria the brief set.

| Criterion | A: Precision | B: The system made visible | Why |
|---|---|---|---|
| Faithful to the approved order and copy | 4 | 3 | A applies every forced copy change correctly (PLAN 3.4 ownership answer, the 30 days' notice, "its search rankings", "Book a call"). B leaves four rule-forced changes as flags and keeps "Pick a time". A drops the mobile menu and Client login, which the nav decision keeps. |
| Distinctiveness | 3 | 4 | A's ledger look is disciplined but sits near the generic hairline and tiny-mono-label look, as A admits. B's ideas belong only to this product: the page as a working model of the loop, the phone as the one physical object, dark mode as the same shop after hours. |
| Offer clarity in the first viewport | 5 | 4 | A: headline first, chips under it, lede, both buttons and the whole phone inside 1440x900, measured. B hides three of five chips in a scroll row on phones. |
| Craft floor | 5 | 4 | A measured the set headline, fixed the chip orphan, reserved the thread height, kept the phone number from breaking. B adds fine print at reading size, radio-group semantics and a screen-reader copy of the conversation. |
| Motion discipline | 4 | 5 | Both keep one authored moment. A puts a 0.1 bounce on the booked card. B: no overshoot, an arming flag with a release, nothing else moves. |
| Both themes | 4 | 5 | A's table is complete; its dark booking band is nearly invisible. B adds the warm dark band, phone tokens and the after-hours photos. |
| Buildability | 4 | 3 | A is concrete and measured. B's night photos cost the hero preload as B wrote them, and its thread viewport has more moving parts. |
| Total | 29 | 28 | |

**Choice: A is the base.** It gets the copy right, it is measured, and its first viewport is the clearest. B is grafted where it is stronger:

- The phone fits whole in the first viewport on phones, with a compact chat window whose newest message stays in view (B), so the booked card lands where it is seen.
- Chips are native radios in a fieldset with "Show me this for" as the legend (B's radio-group semantics, built natively); the animated thread is hidden from screen readers and a visually hidden list carries the conversation (B).
- Fine print at reading size: 15px, not 13px (B).
- The loop is drawn as a closed circuit with a pip per step and a return path, readable with motion off; it draws once in gold (A's frame, B's pips).
- Loop notes link to their evidence: step 02's note scrolls to the phone and replays it, step 01's note opens the Fixible case study (B).
- Results keep the reference's three cards: KeyFoby full width, Fixible and Stoneworks side by side (B's structure), with A's typeset KeyFoby layout when there is no video.
- Free tools: one live tool is a full-width row, two or three are the reference's columns (B).
- Dark booking band in the warm gold tint, never inverted to bone (B). Phone tokens for both themes (B).
- The arming flag set by the pre-paint script, with a timed release (B). `bounce: 0` everywhere (B).
- The homepage family uses same-page anchors so a click never drops the visitor's industry (B). The mobile nav scrolls away on the homepage because the sticky bar carries the action (B).
- The sticky bar is triggered by an IntersectionObserver on the hero button and the booking band (B), never a scroll listener.
- The Webline Plus line states its one-time setup next to the monthly price (B).
- Optional after-hours photos for dark mode, built so the light theme keeps its preloaded hero (B's idea, re-engineered).

One change from both: on phones the chips sit directly under the phone, not above it. Reason in section 1.

---

## 1. Direction contract (final)

**THESIS.** The homepage is the product working in front of you. The first thing a visitor sees is a missed call for a business like theirs being answered and booked. Every section after it is one part of that machine, set like a ledger someone has checked: each claim with its figure, what it counts and where it comes from. It refuses the category default: a promise headline over stock imagery, a logo strip, rows of icon cards, glowing stat tiles, motion on every section.

**OWN-WORLD.** Bone paper, ink type, ink rules. Gold means ready or booked and does nothing else. One physical object, the phone, with a real shadow. Everything else is set type, rules, tabular figures and two kinds of photograph: the editorial still lifes and the real product. Geist 800 for display, Geist for text, Geist Mono only for the labels and counts the reference already has. No gradients, glows, blur, grain, aurora, count-ups or marquees. Dark mode is the same shop after hours. With the copy removed you still see rules and figures on a strict grid, two photographs, one phone and one dark band.

**STORY.** Understand: they bring customers who are ready to book to businesses like mine, and here it is working, in my trade. Believe: four sourced numbers, results that say who did what, the four steps behind them, terms in writing, a founder with a face. Do: book a 30-minute call, or buy Webline without one.

**FIRST VIEWPORT, 1440x900.** Fixed 72px nav, transparent at the top. Content 1152px wide (x 144 to 1296), 12 columns of 74px, 24px gutters. Left, columns 1 to 7: the h1 at 88px in four set lines from y 120 to about 444; "Show me this for" and the chips in two rows (about y 472 to 590); the lede at 20px on a 600px measure (about y 618 to 738); both buttons on one row (about y 766 to 822); the demo line (about y 845). Right, columns 8 to 12: the 466x583 photo frame, bottom-aligned so its caption shares the demo line's baseline (frame top about y 213). The 312px phone stands 40px below the frame top and 56px out past its left edge, its foot about 34px below the frame: fully visible, about y 253 to 830. The ledger's top rule sits at the fold.

**FIRST VIEWPORT, 390x844.** 64px nav (logo, Book a call, menu) that scrolls away with the page. The h1 at about 52px in the same four lines (y 84 to 275). Then the figure: the photo frame at full width (350px) with the 300px phone 20px inside its top edge, whole and playing, booked card included (about y 319 to 704); the photo's objects show under the phone down to the fold. Chips, lede, buttons and the demo line follow. The sticky bar arrives once the hero's button has left the screen.

**Why the chips go under the phone on phones.** Measured: with the chips above the phone (three rows at 44px), the phone's foot lands below the fold and the booked card plays out of sight. Under the phone, the legend reads as "show me this [conversation] for", every chip stays visible (no hidden scroll row), and a tap changes the phone right above it. On desktop the chips sit under the headline, beside the phone, next to both things they change.

### 1.1 Grid and spacing

- Container: content max 1152px, side padding 20px under 640px and 32px from 640px (outer max 1216px).
- Columns: 12 at 1024px and up (`repeat(12, minmax(0, 1fr))`, gap 24px); 8 at 768 to 1023 (gap 24px); 4 under 768 (gap 16px). Breakpoints: 640, 768, 1024, 1280.
- Spacing scale (px): 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 72, 104, 136. Nothing off the scale.
- Section padding, top and bottom (1024+ / 768 to 1023 / under 768):
  - L, 136 / 104 / 80: loop, results, where to start, booking band.
  - M, 104 / 88 / 64: Review Magnet, free tools, what we put in writing, FAQ.
  - Ledger: 40 / 40 / 32.
  - Hero: top 120 / 104 / 84 (clears the nav), bottom 40 / 48 / 56.
- Section heads ("split" head): h2 in columns 1 to 7, intro in columns 9 to 12, aligned to the h2's last baseline (`align-items: last baseline`, fallback `end`). Used by loop, results, where to start, free tools. Under 1024 the intro stacks under the h2, 20px gap, max 34em.
- More space above a heading than below it. Heading to its content: 48px (1024+), 32px under.

### 1.2 Type

| Role | Face, weight | Size (1024+ / phones) | Line height, tracking | Notes |
|---|---|---|---|---|
| h1 | Geist 800 | `clamp(40px, 14.8cqi, 88px)` of the hero text column | 0.92, -0.04em | Four set lines (2.3). Fallback without `cqi`: `clamp(40px, 13.4vw, 88px)` under 1024, 68px at 1024 to 1279, 88px at 1280+ |
| h2 | Geist 800 | `clamp(34px, 4.2vw, 52px)` | 0.98, -0.035em | `text-wrap: balance` |
| Band h2 | Geist 800 | `clamp(40px, 5.2vw, 72px)` | 0.94, -0.04em | Booking band only |
| h3, offer cards and loop steps | Geist 700 | 30 / 26 | 1.05, -0.03em | |
| h3, KeyFoby without video | Geist 700 | 40 / 30 | 1.05, -0.035em | With video: 30 / 26 |
| h3, Fixible and Stoneworks | Geist 700 | 26 / 24 | 1.08, -0.03em | |
| Ledger figure | Geist 800 tabular | 56 / 44 | 1, -0.04em | |
| Review Magnet figure | Geist 700 tabular | 32 / 28 | 1, -0.03em | |
| Webline price | Geist 800 tabular | 48 / 44 | 1, -0.04em | "CAD" beside it at 16px 500 ink-3 on the same baseline |
| Lede | Geist 400 | 20 / 18 | 1.5 | ink-2, max 30em |
| Section intro | Geist 400 | 17 / 16 | 1.55 | ink-2 |
| Body | Geist 400 | 16 | 1.6 | ink-2 |
| Fine print | Geist 400 | 15 | 1.45 | ink-3 (6.5:1 or better on every ground). Ledger notes, loop notes, card notes, the demo line, the Plus line |
| Fact label / value | Geist 400 / 600 | 14 / 15 | 1.35 | ink-3 / ink |
| FAQ question | Geist 600 | 20 / 18 | 1.3, -0.01em | |
| Mono label | Geist Mono 500 | 11.5 (0.72rem) | 1.2, 0.16em, uppercase | Only where 1.4 allows |
| Sequence number | Geist Mono 500 | 12 | 1, 0.14em | gold-deep |
| Nav link, chip, button | Geist 500 | 14, 14 (15 on phones), 16 | 1 | |

Tabular numerals (`font-variant-numeric: tabular-nums`) on every figure, price, phone number and time in the phone. Headings `text-wrap: balance`, paragraphs `text-wrap: pretty`. Body measure 65ch at most, FAQ answers 62ch.

### 1.3 Color jobs

Existing tokens only, plus the new ones in 1.5. Gold has these jobs and no others:

1. "ready" and "to book." in the h1 (gold: 3.5:1 light, large text only; 7.8:1 dark).
2. The booked card in the phone.
3. The loop: pip 01 at rest and the one-time draw.
4. The Grow card: 1px gold-mid border and its "Grow · the full system" label in gold-deep.
5. Sequence numbers (loop 01 to 04, writing 01 to 03) and the "New" tool labels, in gold-deep (5.1:1 or better).
6. Focus rings and inline text links (gold-deep light, gold dark).

Never: gold gradients (`gold-gradient-text`), `gold-underline`, gold glows or shadows, gold icons as decoration. ink-4 never carries text (3.3:1 on bone). The footer's ink-4 text moves to ink-3.

### 1.4 Surfaces, light and dark

The site opens light and turns dark only from the toggle (class `dark` on `<html>`, set before paint from `localStorage.theme`). It does not follow `prefers-color-scheme`; that stays as is.

| Part | Light | Dark |
|---|---|---|
| Nav | Transparent at the top; once scrolled, bg with a 1px line-strong rule. No blur, no shadow | Same tokens |
| Hero | bg | bg; day photo at `brightness(0.92)` unless a night photo is configured, then the night photo unfiltered |
| Photo frames | 1px line-strong, radius 24, bg-3 while loading | Same tokens |
| Phone | Phone tokens (1.5) | Phone tokens (1.5): graphite bezel with a 1px ring so it never melts into the page |
| Ledger | bg-2 band, 1px line-strong top and bottom, 1px line between cells | Same tokens |
| Loop | bg; 2px ink rule, line-strong return path | Same (ink flips to bone) |
| Results | bg-2 band; cards surface, 1px line-strong | Same tokens |
| Where to start | bg; cards surface, 1px line-strong; Grow 1px gold-mid | bg; cards surface; Grow `border-gold-mid/60` |
| Review Magnet | bg-2 band | Same tokens; photo untouched |
| Free tools | bg; 2px ink rule | Same |
| What we put in writing | bg-2 band; founders card surface | Same tokens |
| FAQ | bg | bg |
| Booking band | band `#0d0c0a`, text bone | band `#221b10` (gold tint), text ink. Never bone: at night a bright band flashes |
| Footer | bg, 1px line top | Same |
| Sticky bar | bg, 1px line-strong top | Same |

Checked contrast (WCAG): ink-3 on bg 6.5, bg-2 7.0, bg-3 6.0, surface 7.3 (light); 7.2, 6.8, 7.5, 6.6 (dark). gold-deep on bg 5.6 light, 5.5 dark. Band text: bone on `#0d0c0a` 17.5, `#d6d0c4` on it 12.7; ink on `#221b10` 15.0, ink-2 11.1. Phone: signal `#b8392c` on white 5.7; dark signal `#e06a58` on `#16140f` 5.6 (the site's dark signal `#d8503f` is 4.4 on the dark surface, so the phone gets its own). Booked card: ink 17.7 / 15.0, ink-3 6.6 / 6.3. Focus: gold-deep on bone 5.6; inside the light band gold-deep is only 3.2, so the band uses gold (7.8).

### 1.5 Tokens FOUNDATION adds to `app/globals.css`

Add to `@theme` (light) and override in `html.dark`. Names become Tailwind utilities (`bg-band`, `text-on-band`, `bg-phone-screen` and so on).

| Token | Light | Dark |
|---|---|---|
| `--color-focus` | `#7a5b3a` | `#c89c65` |
| `--color-band` | `#0d0c0a` | `#221b10` |
| `--color-on-band` | `#f5f2eb` | `#f4f0e8` |
| `--color-on-band-2` | `#d6d0c4` | `#d6d0c4` |
| `--color-band-line` | `rgba(244,240,232,0.16)` | `rgba(244,240,232,0.16)` |
| `--color-band-focus` | `#c89c65` | `#c89c65` |
| `--color-phone-bezel` | `#0d0c0a` | `#2a2620` |
| `--color-phone-ring` | `transparent` | `rgba(244,240,232,0.12)` |
| `--color-phone-screen` | `#ffffff` | `#16140f` |
| `--color-phone-rule` | `rgba(13,12,10,0.08)` | `rgba(244,240,232,0.08)` |
| `--color-phone-ink` | `#0d0c0a` | `#f4f0e8` |
| `--color-phone-ink-3` | `#5a564d` | `#a39d8f` |
| `--color-bubble-out` | `#0d0c0a` | `#f4f0e8` |
| `--color-bubble-out-ink` | `#f5f2eb` | `#0e0d0b` |
| `--color-bubble-in` | `#ede9de` | `#2b2721` |
| `--color-bubble-in-ink` | `#0d0c0a` | `#f4f0e8` |
| `--color-booked` | `#f7f3ef` | `#221b10` |
| `--color-booked-line` | `rgba(161,122,79,0.4)` | `rgba(200,156,101,0.5)` |
| `--color-phone-signal` | `#b8392c` | `#e06a58` |
| `--color-avatar` | `rgba(161,122,79,0.09)` | `rgba(200,156,101,0.14)` |
| `--color-avatar-ink` | `#7a5b3a` | `#c89c65` |
| `--shadow-phone` | `0 32px 64px -32px rgba(13,12,10,0.45), 0 2px 8px rgba(13,12,10,0.06)` | `0 32px 64px -32px rgba(0,0,0,0.8)` |

None of these is needed outside CSS, so `config/site.ts` `theme` and `themeDark` do not change.

### 1.6 Shape, depth, icons, imagery, browser surfaces

- Radii: cards and photo frames 24px; phone 40px outside, 34px screen; bubbles 16px with a 4px corner on the tail side; booked card 14px; pills and chips full.
- Depth: the phone is the only element with a shadow (`--shadow-phone`). Cards use a border, never a shadow. The Grow card loses the reference's gold glow.
- Icons: `lucide-react` only, stroke 2, 16px in buttons and rows, 20px in the nav and menu, always `aria-hidden` with the label in text or `aria-label`. ArrowRight (primary actions), Play then RotateCcw (the demo button), ArrowUpRight (external and tool links), Plus (FAQ), Phone, Menu, X, UserRound, Sun, Moon.
- Imagery: the five hero still lifes (4:5, one swappable file each); the real Review Magnet photo, never drawn or rendered in SVG or CSS; the founder's real portrait. No generated people. Night photos are optional (section 11).
- Browser surfaces: `:focus-visible` gets a 2px `--color-focus` outline with 2px offset on every interactive element (band: `--color-band-focus`); keep `::selection`; `caret-color: var(--color-gold-deep)`; links `text-underline-offset: 3px`, 1px thickness.

### 1.7 Mono labels: the complete list

The reference wins over Impeccable's label ban for exactly these, and nothing else on the page is mono: the "Show me this for" legend, the "More builds" label, the three offer card labels (Webline, Convert, Grow · the full system), "The Review Magnet", the tool labels ("60 seconds", "New"), the loop numbers 01 to 04, the writing numbers 01 to 03, and the phone's "Missed call · 2:14 PM" line. No other kicker, eyebrow or mono decoration. Footer column headings become Geist 14px 600 (not mono).

### 1.8 What would make it feel wrong

- Motion spreading past the demo, or any text sliding or fading in on scroll.
- Gold turning decorative; mono labels multiplying; cards growing icons, glows or shadows.
- The headline re-wrapping when the industry changes, or any jump in the hero.
- A placeholder in brackets reaching production.
- The phone hiding the scene's objects (bell, keys, tool belt, chairs, lamp): check all five photos at 390 and 1440.
- A timestamp or "replied in N seconds" in the demo: a capability must never read as a measured average.
- Fake screenshots, mock dashboards, metric tiles: the phone is the only rendered interface on the page.

---

## 2. Final copy sheet

Every visible string on the homepage, in order. Keys are the paths in `config/home.ts` (section 3) unless another file is named. Rules:

- `{weblinePrice}`, `{careMonthly}`, `{plusMonthly}`, `{plusSetup}`, `{magnetPrice}` are live prices from the products table, formatted with `formatMoney(cents, currency, { code: true })` (for example "$997 CAD"). Section 3 defines when each is null. A null price drops its whole clause or cell, never prints a number from code.
- `{phone}` is `business.phone.display` ("1-866-966-1988") from `config/site.ts`, always inside a `tel:${business.phone.tel}` link, `white-space: nowrap`.
- PLACEHOLDER means: rendered only through `<Placeholder>` (5.2), visible in local dev and Vercel previews, nothing in production.
- NEW UI COPY means: a functional string the reference does not have (screen-reader text, an error state). The owner checklist lists them for approval.
- Mono labels are stored in sentence case and uppercased by CSS, so screen readers read words.

### 2.1 Nav (`config/site.ts`)

| Key | Text | Target |
|---|---|---|
| `navLinks[0]` | How it works | `/#loop` |
| `navLinks[1]` | Results | `/#results` |
| `navLinks[2]` | Where to start | `/#start` |
| `navLinks[3]` | Free tools | `/#tools` (hidden while no tool is live) |
| `menuMoreLinks` | Webline, Case studies, Guides, Blog, FAQ | `/webline`, `/case-studies`, `/guides`, `/blog`, `/#faq` |
| phone | {phone} | tel link; under 1280 an icon button labelled "Call 1-866-966-1988" |
| `portalNav.label` / `.hint` | Client login / Your onboarding, approvals, bookings and billing | `portalOrigin()` |
| primary | Book a call | `/#book` |
| menu button | aria-label "Open menu" / "Close menu" | |
| skip link (NEW UI COPY, homepage family only) | Skip to content | `#main` |

On `/` and `/for/*` every `/#x` link renders as `#x` (section 6).

### 2.2 Hero (`hero`, `demo`, `variants`)

| Key | Text |
|---|---|
| `hero.headline` | Line 1 "We bring you" / line 2 `{noun}` / line 3 "who are" + gold "ready" / line 4 gold "to book." Accessible text: "We bring you {noun} who are ready to book." |
| `hero.legend` | Show me this for |
| chips | `variants[].label` (2.3) |
| `hero.lede` | We build the website that gets you found on Google and in AI answers, the system that replies to every lead in under a minute, and the booking flow that puts them on your calendar. One team builds it, runs it and answers for the result. |
| `hero.primaryCta` | Book a 30-minute call (to `#book`) |
| `hero.demoCta` | Watch it answer a lead |
| `hero.phoneLine` | Want to hear it on your own phone? Call {phone} and our AI receptionist answers. |
| `demo.business` | Your business |
| `demo.avatar` | YB (decorative, `aria-hidden`) |
| `demo.answeredBy` | Answered by Tekmadev |
| `demo.missedCall` | Missed call · 2:14 PM |
| `demo.greeting` | Hi, thanks for calling. Sorry we missed you. What can we help with? |
| thread | `variants[].thread.ask`, `.offer`, `.pick`, `.done` (2.3) |
| booked card | `variants[].thread.slot` + `demo.bookedNote` "Added to your calendar" |
| `demo.caption` | Sample conversation. Yours is written around your services, prices and hours. |
| `demo.sr` (NEW UI COPY, screen readers only) | Speaker names "Your business" and "Customer"; system line read as "Missed call, 2:14 PM" |
| photo alt | `variants[].image.alt` (2.3) |

### 2.3 Industry variants (`variants`), verbatim from the reference script

| id | slug (`/for/...`) | label | noun | ask | offer | pick | done | slot |
|---|---|---|---|---|---|---|---|---|
| any | none (`/`) | Any service business | customers | Hi, do you have anything open this week? | We do. Thursday 9:30 AM or Friday 1:00 PM. Which works better? | Thursday 9:30 | Booked for Thursday at 9:30 AM. You will get a reminder the day before. | Booked · Thu 9:30 AM |
| home | home-services | Home services | homeowners | Need a quote for a backyard patio, about 400 sq ft. | Happy to help. We can come measure Thursday 9:30 AM or Saturday 11:00 AM. Which works? | Saturday 11 | Booked for Saturday at 11:00 AM. Send photos here anytime. | Booked · Sat 11:00 AM |
| auto | auto-services | Auto services | drivers | Lost my only key for a 2019 Civic. Can you make one today? | Yes. A tech can be there at 3:15 PM or 5:00 PM. Which works? | 3:15 | Booked for 3:15 PM today. You will get a text when the tech is on the way. | Booked · Today 3:15 PM |
| clinic | clinics | Clinics | patients | Looking to book a cleaning. I am a new patient. | Welcome. We have Tuesday 10:00 AM or Wednesday 4:30 PM. Which works? | Wednesday 4:30 | Booked for Wednesday at 4:30 PM. A new patient form is on its way. | Booked · Wed 4:30 PM |
| office | professional-offices | Professional offices | clients | I need to talk to someone about a lease dispute. | We can help. A 30-minute consultation is open Monday 2:00 PM or Tuesday 11:00 AM. Which works? | Monday 2 | Booked for Monday at 2:00 PM. A confirmation email is on its way. | Booked · Mon 2:00 PM |

| id | image | alt |
|---|---|---|
| any | `/images/hero/any.jpg` | A tidy front counter with an appointment book and a brass bell |
| home | `/images/hero/home.jpg` | A contractor's tool belt and plans on a truck tailgate beside new pavers |
| auto | `/images/hero/auto.jpg` | Car keys and fobs laid out on a workshop bench |
| clinic | `/images/hero/clinic.jpg` | A quiet clinic reception desk with two waiting chairs |
| office | `/images/hero/office.jpg` | A professional office desk with a leather portfolio and brass lamp |

All five are 1280x1600. The middle dot in "Missed call · 2:14 PM" and the slots is U+00B7.

### 2.4 Proof ledger (`proof`)

| Key | Text |
|---|---|
| `proof.srHeading` (NEW UI COPY, visually hidden h2) | Proof |
| item 1 | **50+** / leads a week, up from 2 or 3 / KeyFoby, mobile locksmith. Our website and rankings, his own ads. A family business. |
| item 2 | **50** / Google reviews in 2 weeks / KeyFoby again, after one Review Magnet. His first 200 took about 18 months. A family business. |
| item 3 | **$0** / in ads, with calls every day / Fixible, the repair shop our founder owns. Google and AI search only. |
| item 4 | **20+** / websites and systems built / Shipped by our own developers since 2019, from Hamilton and Ottawa, Ontario. |

Note, 2026-11-29: the owner decided that KeyFoby is a client and that his line is "We built the website and its search rankings, and helped build his ads. He ran the ads himself." This supersedes the "family business" and "his own ads" wording in items 1 and 2 above (and in 2.6, 2.8 and 13 below). Items 1 and 2 now read "KeyFoby, mobile locksmith. Our website and rankings, and help building his ads. He ran them. Relationship: client." and "KeyFoby again, after one Review Magnet. His first 200 took about 18 months. Relationship: client." The rows above are kept as the Phase 3 history; `docs/3.5/PLAN.md` 4.20 is the rule.

### 2.5 The loop (`loop`)

| Key | Text |
|---|---|
| `loop.heading` | Four things happen before a customer pays you. We run all four. |
| `loop.intro` | Each step feeds the next. Reviews lift your ranking, and a higher ranking brings the next call. Most businesses drop one of the four and never see which. |
| step 01 | 01 / **Found** / A fast, hand-coded website built to rank on Google and to be the answer ChatGPT and Gemini give when someone asks who to call. / note, a link to `/case-studies/fixible` while that study is published: Customers tell Fixible they found the shop through ChatGPT and Gemini. |
| step 02 | 02 / **Answered** / Every call, form and message gets a reply in under a minute, day or night. An AI receptionist picks up when you are on a job. / note, a link to `#demo` that replays the demo: The conversation at the top of this page is this step. |
| step 03 | 03 / **Booked** / The lead picks a time and lands on your calendar. Anyone who goes quiet gets followed up until they book or say no. / note: You see where every booking came from. |
| step 04 | 04 / **Reviewed** / After the job, the customer taps your Review Magnet and lands on your Google review page. More reviews push you up the results. / note: Which sends the next customer back to step 01. |

### 2.6 Results (`results`, builds from `portfolioBuilds` in `config/site.ts`)

| Key | Text |
|---|---|
| `results.heading` | Results, with the fine print left in. |
| `results.intro` | Every number below says what we built, what the owner did himself, and how we know him. |
| `results.factLabels` | We built / He ran / Relationship |
| `results.keyfoby.title` | KeyFoby went from 2 or 3 leads a week to more than 50. |
| `results.keyfoby.body` | A mobile car locksmith in Hamilton who was getting by on Facebook Marketplace. We built the website and its search rankings. He ran his own ads to it. |
| `results.keyfoby.facts` | Website and search rankings / His own ads / Family business |
| `results.keyfoby.video` | null today. When set: a native video (2.6.1). |
| `results.fixible.title` | Fixible gets calls every day on $0 of ads. (a link to `/case-studies/fixible` while published) |
| `results.fixible.body` | Fixible is our own repair shop in Hamilton. It runs on the same system we sell. |
| `results.fixible.facts` | Website, Google and AI search / No ads, ever / Owned by our founder |
| `results.stoneworks.title` | Stoneworks Interlock grew revenue from $8K to $31K a month in 5 months. |
| `results.stoneworks.body` | We built the site. The owner ran his own ads to it. then PLACEHOLDER "[OWNER QUOTE, in his words]" |
| `results.stoneworks.facts` | Website / His own ads / Client |
| `results.moreBuilds.label` | More builds |
| builds | Down2Detail (link to https://down2detail.ca, new tab), Dessert Shot (plain text until a URL is in `portfolioBuilds`), PLACEHOLDER "[BEST BUILD 3]", "[BEST BUILD 4]", "[BEST BUILD 5]" |
| external link suffix (NEW UI COPY, screen readers only) | (opens in a new tab) |

Note, 2026-11-29 (owner decisions, `docs/3.5/PLAN.md` 4.20): the KeyFoby body and facts above are superseded. The body now ends "We built the website and its search rankings, and helped build his ads. He ran the ads himself." and the facts are "Website, search rankings and help building his ads / The ads himself / Client".

2.6.1 When `results.keyfoby.video` is set: `<video controls preload="none" playsInline poster={poster}>` with `<track kind="captions" srcLang="en" label="English" src={captions} default>`, `aria-label={title}`. No autoplay, no loop, no muted autoplay. The owner supplies `title` (for example "KeyFoby's owner on what changed"); it is never written for him.

### 2.7 Where to start (`start`)

| Key | Text |
|---|---|
| `start.heading` | Start where your business is today. |
| `start.intro` | Three ways in. Each one is built and run by us, and each one grows into the next. |
| `start.webline.label` | Webline |
| `start.webline.title` | A website that gets found. |
| price block | {weblinePrice} (amount large, "CAD" small) then "once, then {careMonthly} a month for care". With `careMonthly` null: "once, then a monthly plan for care". With `weblinePrice` null: no price block at all. |
| `start.webline.bullets` | Custom 5-page site, copy written for you / Set up for Google and AI search / 1 Review Magnet included / go-live bullet: "Live as soon as your onboarding is finished" (with `goLive.dayCount` set: "Live within {n} days of finishing onboarding", "1 day" when n is 1) |
| Plus line | Webline Plus adds missed-call text-back and review requests for {plusMonthly} a month, plus a one-time {plusSetup} setup. (The setup clause only when `plusSetup` is set; the whole line only while Plus is on sale.) |
| `start.webline.cta` | Get Webline (to `/webline`, never to checkout) |
| `start.convert.label` | Convert |
| `start.convert.title` | Never lose a lead you already get. |
| `start.convert.fit` | For businesses with steady calls and enquiries. Priced on a call. |
| `start.convert.bullets` | AI receptionist, answering around the clock / Replies to calls, forms and messages in under a minute / Follow-up that keeps going until they book / Website and 2 Review Magnets included |
| `start.convert.cta` | Book a call (to `#book`) |
| `start.grow.label` | Grow · the full system |
| `start.grow.title` | More qualified leads, every one of them booked. |
| `start.grow.fit` | For businesses ready to take on more work. Priced on a call. |
| `start.grow.bullets` | Everything in Convert / Google and AI search work every month / Google and Meta ads built and run for you / Landing pages for each offer |
| `start.grow.note` | Ad spend is yours and goes straight to Google and Meta. |
| `start.grow.cta` | Book a call (to `#book`, the only filled button in the section) |
| `start.pilot` | **Not ready to commit?** Start with a 21-day Pilot on the leads you already have. The fee is credited toward your setup. |
| `start.scale` | **Need something custom?** Software, integrations and AI agents built around how you work. That is Scale, and it is scoped on a call. |

No link to `/start` anywhere (it is private and noindexed). Pilot and Scale print no price.

### 2.8 The Review Magnet (`reviewMagnet`)

| Key | Text |
|---|---|
| `reviewMagnet.label` | The Review Magnet |
| `reviewMagnet.heading` | 200 reviews took about 18 months. The next 50 took 2 weeks. |
| `reviewMagnet.body` | A custom-branded stand we print for your counter or van, with a tap chip and a QR code inside. The customer taps their phone and lands on your Google review page. KeyFoby, a family business, is where those numbers come from. |
| facts | **2** / included with Convert and Grow; **1** / included with Webline; **{magnetPrice}** / each on its own (third cell only while the magnet is on sale) |
| `reviewMagnet.freeLink` | Free: get your Google review link and QR code (to `/tools/review-link-generator`, only while that tool is live) |
| `reviewMagnet.image.alt` | The Review Magnet we made for KeyFoby: a round tap disc with a Google G and five stars. (The lead updates it if the final photo shows something else.) |

Note, 2026-11-29 (owner decisions, `docs/3.5/PLAN.md` 4.20): KeyFoby is a client. The numbers' source line, `reviewMagnet.source` in `config/home.ts`, now reads "Those numbers are KeyFoby's. Relationship: client."

### 2.9 Free tools (`tools`)

| Key | Text |
|---|---|
| `tools.heading` | Check your own numbers first. |
| intro, from the data | "{Count} free tool(s). No email needed to see the answer." Today: "One free tool. No email needed to see the answer." Two: "Two free tools. ..." Three: "Three free tools. ..." |
| tool `revenue-leak` (live) | label "60 seconds" / Revenue leak calculator / Six questions, and you see what slow replies and missed calls cost you each month. / `/tools/revenue-leak-calculator` |
| tool `review-link` (not live) | label "New" / Review link and QR generator / Find your business, get the direct link to your Google review page and a QR code to print. / `/tools/review-link-generator` |
| tool `ai-search` (not live) | label "New" / AI search and schema checker / Paste your website and see whether Google and AI assistants can read who you are, where you work and what you do. / `/tools/ai-search-checker` |

No live tool: no section, no nav or menu link.

### 2.10 What we put in writing, and the founders card (`writing`, `founders`)

| Key | Text |
|---|---|
| `writing.heading` | What we put in writing. |
| item 01 | **Love the design or get your money back.** You approve the Webline concept before we build the rest. If a revision still misses, you get a full refund. |
| item 02 (today) | **Live as soon as your onboarding is finished.** How long onboarding takes depends on your business and the tools you already use, and you can follow every step in your client portal. |
| item 02 (`goLive.firstMonthFree` true) | **Live on the date we agree, or your first month is free.** The clock starts when you finish onboarding. The date goes in your agreement before you pay. |
| item 03 | **Month to month.** Either side can end a growth plan with 30 days' written notice. Your domain, website content, ad accounts and customer data stay yours. |
| `founders.people[0].caption` | Shajeed I., founder, Hamilton |
| `founders.people[0].photo.alt` | Shajeed I., founder of Tekmadev |
| `founders.people[1].caption` | Rafi, co-founder, Ottawa (no photo) |
| `founders.statement` | We are developers first. We write the code, we run the system, and we run our own repair shop on the same setup we sell. If something breaks, you talk to the people who built it. |

### 2.11 FAQ (`faq`), also the FAQPage JSON-LD, character for character

| id | Question | Answer |
|---|---|---|
| fit | Do you work with my kind of business? | If customers book a job, a visit or a consultation with you, yes. So far we have built for locksmiths, repair shops, contractors, detailers and food businesses. |
| live | How fast can we be live? | See the four switch cases below. Today: "Live as soon as your onboarding is finished. How long onboarding takes depends on your business and the tools you already use, and you can follow every step in your client portal." |
| ads | Who pays for the ads? | You do, directly to Google and Meta, so you always see what was spent. Our fee covers building and running the campaigns. |
| own | What do I own if I leave? | You own your domain, your website content, your ad accounts and all of your customer data. The automation and AI setup is ours, and it runs for as long as you are a client. If you leave, we export your data to you on request. |
| website | I only need a website. Is that fine? | Yes. Webline is the whole purchase: {weblinePrice} once, then {careMonthly} a month for hosting and care. You can buy it without a call. With either price null: "Yes. Webline is the whole purchase, with a monthly plan for hosting and care. You can buy it without a call." |

The "live" answer by switch (`goLive.dayCount` = n, `goLive.firstMonthFree`):

| dayCount | firstMonthFree | Answer |
|---|---|---|
| null | false (today) | Live as soon as your onboarding is finished. How long onboarding takes depends on your business and the tools you already use, and you can follow every step in your client portal. |
| n | false | The clock starts when you finish onboarding: a short form, your logo and access to your domain. A Webline site is live within {n} days of that. For the full system, how long onboarding takes depends on your business and the tools you already use, and you can follow every step in your client portal. |
| null | true | Live as soon as your onboarding is finished, and you can follow every step in your client portal. For the full system, we agree the date in writing before you pay. |
| n | true | The clock starts when you finish onboarding: a short form, your logo and access to your domain. A Webline site is live within {n} days of that. For the full system, we agree the date in writing before you pay. |

Turning a switch on restores the owner's reference sentences; the owner re-reads them before flipping it.

### 2.12 Booking band (`booking`)

| Key | Text |
|---|---|
| `booking.heading` | Find out which of the four you are dropping. |
| `booking.body` | A 30-minute call. We look at how customers reach you today and tell you what we would build. If we are not the right fit, we will say so on the call. |
| `booking.cta` | Book a call (to `#calendar`, which moves focus into the calendar) |
| phone | or call {phone} |
| calendar | The live booking calendar (`LazyBookingEmbed`); its own loading text "Loading the calendar…" stays |
| `booking.calendarLabel` (NEW UI COPY, aria-label) | Booking calendar |
| `booking.fallback` (NEW UI COPY, shown only when the calendar fails) | The calendar did not load. Book on our booking page, or call {phone}. ("our booking page" links to `business.booking.url` in a new tab; the text never names the booking tool) |

### 2.13 Sticky bar (`stickyBar`)

| Key | Text |
|---|---|
| `stickyBar.book` | Book a call (to `#book`) |
| phone | {phone} with a phone icon (tel link) |

### 2.14 Footer (`config/site.ts`)

| Key | Text |
|---|---|
| newsletter | `newsletterCopy`, unchanged |
| `footerCopy.tagline` | We bring you customers who are ready to book. Built and run by developers since 2019. |
| contact | {phone}, hi@tekmadev.com (from `business`) |
| badge | `CanadianBadge` block, unchanged (owner decision D8 still open) |
| `footerColumns` | Tekmadev: About, How it works, Results, Where to start, Case studies, Webline, Free tools, Guides, Blog, FAQ. Connect: Book a call, Email us, Call us, Client login, Create a free account. Legal: Privacy, Terms, Cookies, Account deletion |
| colophon | © {year} Tekmadev Innovations Inc. / Built and supported from Hamilton and Ottawa, Ontario / Cookie settings |

Removed: the "Technology, Marketing, Development" pillars and the uppercase mono sign-off.

### 2.15 Changes the rules force, against the reference

| # | Reference | Final | Rule |
|---|---|---|---|
| 1 | Want it on your own phone? Call [DEMO NUMBER], hang up, and watch the text arrive. | Want to hear it on your own phone? Call {phone} and our AI receptionist answers. | Owner input 2026-11-28 |
| 2 | Ledger 2: His first 200 took 18 months. | His first 200 took about 18 months. A family business. | Section 6 wording and must-appear text |
| 3 | Ledger 4: ...from Hamilton and Ottawa. | ...from Hamilton and Ottawa, Ontario. | Location rule |
| 4 | 200 reviews took 18 months. | 200 reviews took about 18 months. | Section 6 |
| 5 | KeyFoby: We built the website and got it to the top of the results. | We built the website and its search rankings. | Section 6 ("its search rankings"); "the top" claims more |
| 6 | Fixible: Everything we sell gets tested there first. | It runs on the same system we sell. | Only section 4 and 6 claims; untrue for ads |
| 7 | Fixible and Stoneworks show two facts | A third fact, "He ran": No ads, ever / His own ads | Section 6: every result shows three facts |
| 8 | Stoneworks Interlock grew from $8K to $31K a month in 5 months. | ...grew revenue from $8K to $31K a month in 5 months. | Section 6 says revenue; without the noun it can read as profit |
| 9 | [OWNER QUOTE, in his words], [BEST BUILD 3 to 5] | PLACEHOLDER | Owner input |
| 10 | Build chips styled as pills | Names as text, links only where a URL exists | No false affordance |
| 11 | $997, $77 | {weblinePrice}, {careMonthly} with CAD; dropped when missing | Price rule |
| 12 | Live within 3 days of finishing onboarding | Live as soon as your onboarding is finished | D1; switch `goLive.dayCount` |
| 13 | Webline Plus ... for $297 a month. | ...for {plusMonthly} a month, plus a one-time {plusSetup} setup. Only while on sale | Price rule; a monthly price without its fixed setup risks drip pricing under the Competition Act; section 5 lists the setup |
| 14 | $197 each on its own | {magnetPrice}, only while on sale | Price rule |
| 15 | Review Magnet photo label | The real photo, nothing over it | Owner input |
| 16 | Free: get your Google review link and QR code | Unchanged, shown only while the tool is live | Owner input (no link to a page that does not exist) |
| 17 | Three free tools. | Count from the data ("One free tool." today) | Owner input |
| 18 | Tools 2 and 3 | Hidden until `live: true` | Owner input |
| 19 | Writing 02: Live on the date we agree, or your first month is free. / The clock starts... | The canon fallback pair | D1, D2; switch `goLive.firstMonthFree` |
| 20 | Writing 03: Leave whenever you want. | Either side can end a growth plan with 30 days' written notice. | PLAN 3.3, the Terms |
| 21 | Founders photo slot, [CO-FOUNDER NAME] | Shajeed's portrait; two captions from config | Owner input |
| 22 | FAQ live answer with 3 days and the agreed date | The switch table, today the canon pair | D1, D2 |
| 23 | FAQ own answer | PLAN 3.4 exactly ("You own", "on request") | Canon |
| 24 | FAQ website answer with $997 and $77 | Live prices with CAD, or the no-price sentence | Price rule |
| 25 | Pick a time | Book a call | PLAN 3.5 |
| 26 | [Booking calendar embeds here] | The live calendar | Owner input |
| 27 | Tekmadev Innovation Inc. | Tekmadev Innovations Inc. | Legal name |
| 28 | [KeyFoby video testimonial goes here] | Nothing until `results.keyfoby.video` is set | Owner input |

Note, 2026-11-29: rows 2 and 5 are superseded for KeyFoby by the owner's decisions (`docs/3.5/PLAN.md` 4.20). He is a client, so "A family business." becomes "Relationship: client.", and his line is "We built the website and its search rankings, and helped build his ads. He ran the ads himself."

Kept, flagged for the owner: "Custom 5-page site" where `/webline` says "up to 5 pages" (true as the maximum, the owner may prefer the exact words).

---

## 3. Data model: `config/home.ts` (new, FOUNDATION)

Pure data and pure functions. It is imported by client components, so it imports nothing server-only (no `lib/products-data`, no Supabase). It may import `config/site.ts`, `config/lead-magnets.ts` and `config/case-studies.ts` (all pure). Builders read it and never edit it; a needed change goes to the lead.

```ts
import { REVENUE_LEAK_SLUG, TOOLS_PATH, getLeadMagnet } from "@/config/lead-magnets";

/* ---------- switches (owner decisions D1, D2) ---------- */

export type GoLive = {
  /** D1. Days from the end of onboarding to a live Webline site. null prints no number. */
  dayCount: number | null;
  /** D2. Print "Live on the date we agree, or your first month is free". */
  firstMonthFree: boolean;
};
export const goLive: GoLive = { dayCount: null, firstMonthFree: false };

/* ---------- industry variants ---------- */

export type VariantId = "any" | "home" | "auto" | "clinic" | "office";
export type IndustrySlug = "home-services" | "auto-services" | "clinics" | "professional-offices";

export type ThreadCopy = {
  ask: string;   // the customer's first message
  offer: string; // the reply that offers two times
  pick: string;  // the customer's pick
  done: string;  // the confirmation
  slot: string;  // booked card title, "Booked · Thu 9:30 AM"
};

export type HeroImage = {
  src: string;   // /images/hero/{id}.jpg
  width: number; // 1280
  height: number; // 1600
  alt: string;
  /** The same scene after hours, shown in dark mode. Unset until the file exists. */
  nightSrc?: string;
};

export type IndustryVariant = {
  id: VariantId;
  /** Route under /for. null for "any", which is the homepage itself. */
  slug: IndustrySlug | null;
  label: string; // chip text
  noun: string;  // line 2 of the h1
  thread: ThreadCopy;
  image: HeroImage;
};

/** Order = chip order. Adding a sixth industry is one entry here plus one image. The tallest thread sets the phone height: re-measure after editing copy (section 5.3). */
export const variants: readonly IndustryVariant[]; // values: copy sheet 2.3
export const DEFAULT_VARIANT: VariantId = "any";
export function variantById(id: VariantId): IndustryVariant;
export function variantBySlug(slug: string): IndustryVariant | undefined;
/** A ?for= value: an id ("home") or a slug ("home-services"). Anything else: undefined. */
export function variantFromParam(value: string | null | undefined): IndustryVariant | undefined;
/** The four routes, for generateStaticParams. */
export const industrySlugs: readonly IndustrySlug[];

/* ---------- hero and demo ---------- */

export const hero: {
  headline: { line1: string; line3: string; accent3: string; accent4: string };
  legend: string;
  lede: string;
  primaryCta: { label: string; href: "#book" };
  demoCta: string;
  /** The number between them comes from business.phone. */
  phoneLine: { before: string; after: string };
};
/** "We bring you {noun} who are ready to book." for metadata and tests. */
export function headlineText(noun: string): string;

export const demo: {
  business: string;
  avatar: string;
  answeredBy: string;
  missedCall: string;
  greeting: string;
  bookedNote: string;
  caption: string;
  sr: { business: string; customer: string; missedCall: string };
};

/* ---------- prices (filled on the server, section 5.2 prices.ts) ---------- */

export type HomePrices = {
  /** "$997 CAD". null when the webline row is missing (inDb false). */
  weblinePrice: string | null;
  /** Webline Care monthly. null when the row is missing or has no monthly amount. */
  careMonthly: string | null;
  /** Webline Plus monthly. Only while Plus is on sale at the care step (getCareLevels lists it). */
  plusMonthly: string | null;
  /** Webline Plus one-time setup. Only when Plus is on sale and the setup is above 0. */
  plusSetup: string | null;
  /** Review Magnet unit price. Only while the magnet is on sale (row exists, active, live price). */
  magnetPrice: string | null;
  /** The same values in cents for JSON-LD; null wherever the string is null. */
  cents: { webline: number | null; care: number | null; plusMonthly: number | null; plusSetup: number | null; magnet: number | null };
  currency: string; // "CAD"
};

/* ---------- sections ---------- */

export type LedgerItem = { figure: string; label: string; note: string };
export const proof: { srHeading: string; items: readonly LedgerItem[] }; // 2.4

export type LoopStep = {
  n: "01" | "02" | "03" | "04";
  title: string;
  body: string;
  note: string;
  /** caseStudy: link the note to /case-studies/{slug} while published. demo: link to #demo and replay. */
  noteLink?: { kind: "caseStudy"; slug: string } | { kind: "demo" };
};
export const loop: { heading: string; intro: string; steps: readonly LoopStep[] }; // 2.5

export type ResultFacts = { built: string; ownerDid: string; relationship: string };
export type ResultVideo = { src: string; poster: string; captions: string; title: string };
export type ResultCopy = {
  id: "keyfoby" | "fixible" | "stoneworks";
  title: string;
  body: string;
  facts: ResultFacts; // must agree with proofWins[].basis in config/site.ts
  /** Link the title to /case-studies/{slug} while that study is published. */
  caseStudySlug?: string;
  /** Rendered through <Placeholder>, after the body. */
  quotePlaceholder?: string;
};
export const results: {
  heading: string;
  intro: string;
  factLabels: { built: string; ownerDid: string; relationship: string };
  /** keyfoby.video = { src, poster, captions, title } shows the player; null hides it. */
  keyfoby: ResultCopy & { video: ResultVideo | null };
  fixible: ResultCopy;     // caseStudySlug: "fixible"
  stoneworks: ResultCopy;  // quotePlaceholder: "[OWNER QUOTE, in his words]"
  moreBuilds: { label: string; placeholders: readonly string[] }; // builds themselves: portfolioBuilds
}; // 2.6

export const start: {
  heading: string;
  intro: string;
  webline: {
    label: string;
    title: string;
    once: string;       // "once, then {careMonthly} a month for care"
    onceNoCare: string; // "once, then a monthly plan for care"
    bullets: readonly string[]; // the three fixed bullets; the go-live bullet comes from weblineGoLiveBullet()
    goLive: { fallback: string; withDays: string }; // withDays: "Live within {days} of finishing onboarding"
    plus: { line: string; setup: string }; // line ends without a period; setup is ", plus a one-time {plusSetup} setup"
    cta: { label: string; href: "/webline" };
  };
  convert: { label: string; title: string; fit: string; bullets: readonly string[]; cta: { label: string; href: "#book" } };
  grow: { label: string; title: string; fit: string; bullets: readonly string[]; note: string; cta: { label: string; href: "#book" } };
  pilot: { lead: string; body: string };
  scale: { lead: string; body: string };
}; // 2.7
export function weblineGoLiveBullet(g: GoLive): string;
/** The Plus sentence, or null when plusMonthly is null. */
export function plusLine(p: HomePrices): string | null;

export const reviewMagnet: {
  label: string;
  heading: string;
  body: string;
  image: { src: "/images/review-magnet/review-magnet.jpg"; width: 1440; height: 1800; alt: string };
  /** The included counts; keep equal to includedReviewMagnets in config/products.ts and the tiers. */
  facts: readonly { figure: string; label: string }[];
  priceLabel: string; // "each on its own"
  freeLink: { label: string; toolId: ToolId };
}; // 2.8

export type ToolId = "revenue-leak" | "review-link" | "ai-search";
export type HomeTool = {
  id: ToolId;
  label: string;
  labelTone: "muted" | "gold"; // "60 seconds" muted, "New" gold-deep
  name: string;
  blurb: string;
  href: string;
  live: boolean;
};
/**
 * revenue-leak: href `${TOOLS_PATH}/${REVENUE_LEAK_SLUG}`, live = getLeadMagnet(REVENUE_LEAK_SLUG)?.published === true.
 * review-link and ai-search: live: false until their pages ship (Phase 5).
 */
export const tools: { heading: string; introTail: string; items: readonly HomeTool[] }; // 2.9
export function liveTools(): HomeTool[];
export function toolById(id: ToolId): HomeTool | undefined;
/** "One free tool. No email needed to see the answer." Words for 1 to 9, digits after. */
export function toolsIntro(count: number): string;

export type WritingItem = { n: "01" | "02" | "03"; title: string; body: string };
export const writing: {
  heading: string;
  design: WritingItem;
  live: { fallback: WritingItem; firstMonthFree: WritingItem };
  monthly: WritingItem;
}; // 2.10
export function writingItems(g: GoLive): WritingItem[];

export type Founder = {
  caption: string;
  photo: { src: string; width: number; height: number; alt: string } | null;
};
/** people[0] has kazi.webp (2271x2314); a second photo later renders two portraits. */
export const founders: { people: readonly Founder[]; statement: string }; // 2.10

export type FaqItem = { id: "fit" | "live" | "ads" | "own" | "website"; q: string; a: string };
/** The five resolved Q&As. The visible FAQ and the FAQPage JSON-LD both use this output. */
export function faqItems(p: Pick<HomePrices, "weblinePrice" | "careMonthly">, g: GoLive): FaqItem[]; // 2.11

export const booking: {
  heading: string;
  body: string;
  cta: { label: string; href: "#calendar" };
  phoneLead: string; // "or call"
  calendarLabel: string;
  fallback: { before: string; link: string; after: string }; // "The calendar did not load. Book on" / "our booking page" / ", or call"
}; // 2.12

export const stickyBar: { book: string };

/* ---------- anchors (one list, so links and ids never drift) ---------- */

export const anchors = {
  top: "top", demo: "demo", heroCta: "hero-cta", proof: "proof", loop: "loop", results: "results",
  start: "start", reviewMagnet: "review-magnet", tools: "tools", writing: "writing", faq: "faq",
  book: "book", calendar: "calendar", main: "main",
} as const;
/** Old links (emails, ads, bookmarks) keep working: a zero-height element with this id sits at the top of the section. */
export const legacyAnchors = { system: "loop", pricing: "start" } as const;

/* ---------- helpers ---------- */

/** Replaces {token} in a template. Throws in development when a token has no value. */
export function fill(template: string, tokens: Record<string, string>): string;
/** "1 day", "3 days". */
export function days(n: number): string;
```

`config/site.ts` changes (FOUNDATION): `navLinks` (the four anchors), new `menuMoreLinks`, `footerColumns` (new anchors), `footerCopy` (`tagline` kept, `builtFrom` = "Built and supported from " + `canadian.teamPlaces`; `pillars` and `signoff` deleted), `portfolioBuilds` gains `{ id: "dessertshot", name: "Dessert Shot", industry: "Food business" }` (no URL until the owner gives one; PLAN 3.2 adds it in Phase 3). Delete `productNav`, `NavProduct`, `trustSignals`, `TrustSignal` and `brand.promises` once nothing imports them. Keep `faqs` and `systemSteps`: `app/llms.txt` still reads them (Phase 4 moves llms.txt to `config/home.ts`).

---

## 4. Routes

| Route | File | Rendering | Variant |
|---|---|---|---|
| `/` | `app/page.tsx` | Static, `export const revalidate = 600` | `any`; a `?for=` value switches on the client |
| `/for/home-services`, `/for/auto-services`, `/for/clinics`, `/for/professional-offices` | `app/for/[industry]/page.tsx` | Static, `generateStaticParams` from `industrySlugs`, `export const dynamicParams = false` (any other slug 404s), `export const revalidate = 600` | From the slug, rendered on the server: h1 noun, thread and photo (preloaded) are right in the HTML |
| `/for` | `app/for/page.tsx` | `permanentRedirect("/")` | |

- `app/page.tsx`: `metadata = { alternates: { canonical: business.url } }`; renders `<HomePage initialVariant="any" canonical />`.
- `app/for/[industry]/page.tsx`: `params` is a Promise in Next 16 (`const { industry } = await params`); `generateMetadata` returns `alternates.canonical: business.url` and nothing else (default title and share card); unknown slug calls `notFound()`; renders `<HomePage initialVariant={v.id} canonical={false} />`.
- JSON-LD renders only on `/` (`canonical`), never on `/for/*`.
- `app/sitemap.ts` does not change: `/for/*` stays out.
- `?for=` fallback: `VariantProvider` reads `window.location.search` in an effect after mount when `canonical` is true (no `useSearchParams`, so `/` stays static), accepts an id or a slug, ignores anything else, switches without animation before the demo starts, and never rewrites the URL. Ads use the `/for/*` routes; the fallback flashes "customers" until hydration and that is accepted.
- The active variant is exposed for Phase 6 as `data-variant` on `<main id="main" data-home-page>`, kept current by the provider.
- `lib/links-data.ts` must reserve `for` (integration edit, 5.6).

---

## 5. Component plan by owner

### 5.1 Contracts every package follows

- A package edits only the files listed under it. A change needed in another package's file, or in a file no package owns, goes to the lead as an exact edit under notesForIntegration. Nobody commits, changes branches, starts or stops the dev server, calls Stripe, posts to a checkout endpoint or writes to the database.
- Server components by default. `"use client"` only where noted. A client component never renders `<Placeholder>` and never reads `process.env.VERCEL_ENV` (it is undefined in the browser, which would show placeholders in production).
- Prices come only from the `prices` prop (`HomePrices`); no component imports `lib/products-data` except `components/home/ui/prices.ts`.
- Copy comes only from `config/home.ts` and `config/site.ts`. No string literals for copy in components (aria-labels included: they live in config).
- Every click that matters calls `homeTrack()` (5.2) with `{ location, variant }`: `book_call_click`, `phone_click`, `demo_engaged`, `cta_click`. Phase 6 re-points `homeTrack` at the shared `track()` without touching callers.
- No `useScroll`, `useTransform`, `useSpring` on scroll, scroll listeners or scroll-linked anything in `components/home/**` or `components/Nav.tsx`. Visibility comes from IntersectionObserver or Motion's `useInView`.
- Section-specific CSS (keyframes, `:global(html[data-motion])` rules) goes in a CSS module inside the owner's own folder. Only FOUNDATION edits `app/globals.css`.
- Ids come from `anchors`. Each section is `<section id aria-labelledby>` with an h2 (the ledger's is visually hidden).
- Heading order: one h1 (hero), h2 per section, h3 inside. FAQ questions are plain text in `<summary>`.
- Standalone touch targets at least 44x44px. Inline links inside sentences are exempt (WCAG inline exception) but sit on 1.45 line height or more.

### 5.2 FOUNDATION

Owns: `app/page.tsx`, `app/for/**` (new), `app/layout.tsx`, `app/globals.css`, `config/home.ts` (new), `config/site.ts`, `lib/seo.ts`, `components/Nav.tsx`, `components/Footer.tsx`, `components/home/HomePage.tsx` (new), `components/home/Placeholder.tsx`, `components/home/StickyBookBar.tsx`, `components/home/VariantContext.tsx`, `components/home/ui/*`, and deleting `components/sections/TheSystem.tsx`, `Pricing.tsx`, `Webline.tsx`, `Hero.tsx`, `Proof.tsx`, `FAQ.tsx`, `FinalCTA.tsx` once nothing imports them. `components/sections/Clients.tsx` stays (`app/grow/page.tsx` imports it).

Order of work: config and tokens first, then the typed stubs for every section file (so HERO, SECTIONS_A and SECTIONS_B start in parallel), then routes, Nav, Footer, StickyBookBar, JSON-LD, deletions.

**Stubs FOUNDATION creates with these exact signatures** (each returns a labelled empty `<section id=...>` until its owner fills it):

```ts
// HERO
export function Hero(): JSX.Element;                                     // components/home/Hero.tsx ("use client")
export function PhoneDemo(props: { variant: IndustryVariant; replayToken: number; onFinished?: () => void }): JSX.Element; // components/home/PhoneDemo.tsx ("use client")
export function IndustryChips(props: { value: VariantId; onChange: (id: VariantId) => void }): JSX.Element; // components/home/IndustryChips.tsx ("use client")
// SECTIONS_A (server)
export function ProofLedger(): JSX.Element;                              // components/home/ProofLedger.tsx
export function Loop(): JSX.Element;                                     // components/home/Loop.tsx
export function Results(): JSX.Element;                                  // components/home/Results.tsx
export function WhereToStart(props: { prices: HomePrices }): JSX.Element; // components/home/WhereToStart.tsx
// SECTIONS_B (server)
export function ReviewMagnet(props: { prices: HomePrices }): JSX.Element; // components/home/ReviewMagnet.tsx
export function FreeTools(): JSX.Element | null;                         // components/home/FreeTools.tsx
export function InWriting(): JSX.Element;                                // components/home/InWriting.tsx
export function HomeFAQ(props: { items: FaqItem[] }): JSX.Element;      // components/home/HomeFAQ.tsx
export function BookingBand(): JSX.Element;                              // components/home/BookingBand.tsx
```

**`components/home/HomePage.tsx`** (server):

```tsx
export async function HomePage({ initialVariant, canonical }: { initialVariant: VariantId; canonical: boolean }) {
  const prices = await getHomePrices();
  const faq = faqItems(prices, goLive);
  return (
    <VariantProvider initialVariant={initialVariant} readQuery={canonical}>
      {canonical && (<><JsonLd data={homeServiceJsonLd(prices)} /><JsonLd data={faqPageJsonLd(faq)} /><JsonLd data={homeLoopJsonLd()} /></>)}
      <Nav />
      <main id="main" data-home-page data-variant={initialVariant}>
        <Hero /><ProofLedger /><Loop /><Results /><WhereToStart prices={prices} />
        <ReviewMagnet prices={prices} /><FreeTools /><InWriting /><HomeFAQ items={faq} /><BookingBand />
      </main>
      <Footer />
      <StickyBookBar />
      <div aria-hidden className="h-[calc(72px+env(safe-area-inset-bottom))] lg:hidden" />
    </VariantProvider>
  );
}
```

**`components/home/VariantContext.tsx`** (`"use client"`). `VariantProvider({ initialVariant, readQuery, children })` wraps children in `<MotionConfig reducedMotion="user">`. `useHomeVariant()` returns `{ variant: VariantId; setVariant(id, source: "chip" | "query"): void; replayToken: number; requestReplay(source: "button" | "loop_note"): void }`. `setVariant` with source "chip" and every `requestReplay` call fire `homeTrack("demo_engaged", { trigger, variant })`; "query" fires nothing. It mirrors the variant onto `main[data-home-page]`.

**`components/home/Placeholder.tsx`** (server only, no `"use client"`): `Placeholder({ text, className })` returns `null` when `process.env.VERCEL_ENV === "production"`, else `<span data-placeholder>` with a 1px dashed line-strong border, radius 6px, padding 2px 6px, ink-3 text. It is the only way bracket text reaches a page.

**`components/home/StickyBookBar.tsx`** (`"use client"`, under 1024px only): fixed bottom, bg with a 1px line-strong top rule, height 72px plus `env(safe-area-inset-bottom)`, z 40. Left: a 48px-tall outline pill with the phone icon and {phone} (tel link, tabular, nowrap). Right: "Book a call" ink pill, 48px tall, flexible width, to `#book`. Visible only while all hold: the hero button (`#hero-cta`) is out of view, `#book` is out of view, the consent banner is closed (`!getConsent() && !globalPrivacyControl()` at mount means open; `CONSENT_EVENT` closes it; `CONSENT_OPEN_EVENT` opens it; all from `lib/consent.ts`), and no input, select or textarea has focus (focusin/focusout). Both observers are IntersectionObservers. Hidden from the accessibility tree while hidden (`inert` plus `aria-hidden`). Tracks `book_call_click` and `phone_click` with location "sticky".

**`components/home/ui/*`**:

| File | Export | Purpose |
|---|---|---|
| `Container.tsx` | `Container({ className, children })` | max 1216px, padding 20px / 32px |
| `HomeSection.tsx` | `HomeSection({ id, labelledBy, tone: "bone" \| "paper" \| "band", size: "L" \| "M" \| "ledger", className, children })` | Background, band rules and padding scale (1.1) |
| `SectionHead.tsx` | `SectionHead({ id, title, intro, layout: "split" \| "stack" })` | h2 plus intro, the split head of 1.1 |
| `ButtonLink.tsx` | `ButtonLink({ href, variant: "primary" \| "secondary" \| "onBand", size: "md" \| "lg", icon?: "arrow" \| "phone" \| "external", track?: { event, location }, id?, children })` and `Button` with the same visual props for actions | Pills: md 44px, lg 56px. Hover moves only the icon child 2px; press moves only the label 1px down |
| `MonoLabel.tsx` | `MonoLabel({ as, tone: "muted" \| "gold", children })` | The 1.7 labels only |
| `Money.tsx` | `Money({ value, size })` | Splits "$997 CAD" at the last space: amount large and tabular, code small ink-3, one text run for screen readers |
| `ExternalLink.tsx` | `ExternalLink({ href, children, track })` | `target="_blank" rel="noopener noreferrer"`, ArrowUpRight icon, the screen-reader suffix |
| `track.ts` | `homeTrack(event: "book_call_click" \| "phone_click" \| "demo_engaged" \| "cta_click", props: Record<string, string>)` | Wraps `captureEvent` from `lib/analytics.ts` today |
| `prices.ts` | `getHomePrices(): Promise<HomePrices>` (server only) | Below |

`getHomePrices()` runs `getDisplayProduct("webline")`, `getDisplayProduct("review_magnet")` and `getCareLevels("webline", "live")` in parallel. `weblinePrice` only when `webline.inDb`; `careMonthly` only when `inDb` and `monthly` is set; `plusMonthly` and `plusSetup` only when the care levels list `webline_plus` (setup only when `setupAmount > 0`); `magnetPrice` only when `inDb && purchasable`. Every string is `formatMoney(cents, currency, { code: true })`. `getDisplayProduct` falls back to `defaultAmount` when the row is missing: that fallback is never printed here.

**`app/layout.tsx`**: add `data-scroll-behavior="smooth"` and `suppressHydrationWarning` to `<html>`. Extend the pre-paint script so it also sets `data-motion` on `<html>` when motion is allowed:

```js
(function(){var d=document.documentElement;try{if(localStorage.getItem('theme')==='dark'){d.classList.add('dark')}}catch(e){}try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.setAttribute('data-motion','')}}catch(e){}})();
```

**`app/globals.css`**: the tokens of 1.5; remove `overflow-x: hidden` from `body` (section 9); global `:focus-visible` outline; `caret-color`; `html { scroll-padding-top: 80px }`, 88px from 1024px, and `16px` under 1024px when `html:has([data-home-page])` (the homepage nav scrolls away there). Keep `scroll-behavior: smooth` and the reduced-motion reset.

**`lib/seo.ts`**: replace `serviceJsonLd`, `faqJsonLd`, `howToJsonLd` (only `app/page.tsx` imports them) with:

- `homeServiceJsonLd(prices: HomePrices)`: Service, `@id #service`, description = `hero.lede`, provider, areaServed, audience, and an OfferCatalog of exactly the offers the page makes: Webline (UnitPriceSpecification one-time and monthly only when printed), Webline Plus (only when printed, monthly plus setup), Convert, Grow (description includes the ad-spend sentence), Pilot, Scale (no price on these four), Review Magnet (price only when printed). All prices `priceCurrency: "CAD"`. Names and descriptions from `config/home.ts`.
- `faqPageJsonLd(faqItems(...))`: already exists; use it.
- `homeLoopJsonLd()`: HowTo from `loop.steps` (title and body), so it matches the visible loop.
- No rating, review, VideoObject or testimonial markup.

**Nav, Footer**: sections 6 and 7.

### 5.3 HERO

Owns: `components/home/Hero.tsx`, `components/home/PhoneDemo.tsx`, `components/home/IndustryChips.tsx`, `components/home/hero/**` (suggested: `Headline.tsx`, `HeroPhoto.tsx`, `Thread.tsx`, `TypingDots.tsx`, `timeline.ts`, `hero.module.css`).

**Structure (one DOM order for every width):**

```html
<section id="top" aria-labelledby="hero-title">
  <div class="hero-grid">
    <div class="[grid-area:h1] [container-type:inline-size]"><h1 id="hero-title">...four lines...</h1></div>
    <figure id="demo" class="[grid-area:media]" aria-labelledby="demo-caption">
      <div class="stage">photo frame + phone (one grid cell)</div>
      <ol class="sr-only">the conversation, speaker by speaker</ol>
      <figcaption id="demo-caption">Sample conversation...</figcaption>
    </figure>
    <fieldset class="[grid-area:chips]"><legend>Show me this for</legend>five radios</fieldset>
    <p class="[grid-area:lede]">...</p>
    <div class="[grid-area:cta]"><a id="hero-cta" href="#book">Book a 30-minute call</a><button>Watch it answer a lead</button></div>
    <p class="[grid-area:line]">Want to hear it on your own phone? ...</p>
  </div>
</section>
```

- 1280 and up: columns 1 to 7 hold h1, chips, lede, cta, line (rows); columns 8 to 12 hold the figure, spanning all rows, `align-self: end` so the caption baseline meets the demo line. 1024 to 1279: the same with a 6 / 6 split. Under 1024: one column in DOM order (h1, figure, chips, lede, cta, line). Gaps under 1024: 24 after the h1, 28 after the figure, 28 after the chips, 24 after the lede, 16 after the buttons. Focus order matches the eye at every width because the figure holds nothing focusable.
- **Headline:** four block spans, each ending in a space so the accessible text reads as one sentence. Line 2 holds only the active noun. Line 3: "who are " plus "ready" in gold; line 4 "to book." in gold. Size per 1.2: the longest line, "who are ready", measured 6.49em, so `14.8cqi` leaves 4% spare at every width; "homeowners", the longest noun, is 5.98em. A switch can never re-wrap a line, and the h1 height never changes.
- **Chips:** native `<input type="radio" name="industry">` inside labels, visually hidden inputs, the label styled as the chip; arrow keys move the selection natively. 44px tall, 14px 500 (15px on phones), padding 0 16px. Unselected: surface fill, 1px line-strong, ink-2 text; hover border ink/40; selected: ink fill, bg text (flips in dark); focus ring on the label via `:has(input:focus-visible)`; press moves the label text 1px. Desktop: two rows, the first `floor(n/2)` chips then the rest (5 gives "Any service business, Home services" and "Auto services, Clinics, Professional offices"; measured widths 170, 129 / 121, 76, 161px). Phones: a two-column grid; with an odd count the first chip spans both columns.
- **Figure, desktop:** `.stage` is a one-cell grid. The frame: full column width (466px at 1280+, 468 at 1024), `aspect-ratio: 4/5`, radius 24, 1px line-strong, bg-3, `align-self: start`. The phone in the same cell: `justify-self: start; margin-left: -56px; margin-top: 40px`, 312px wide. The cell grows to fit the phone, so the caption always lands below and nothing is absolutely positioned. The caption is right-aligned, 14px ink-3, 16px below.
- **Figure, under 1024:** the frame fills the cell (`align-self: stretch`, width 100%, max 520px, centred); the phone `justify-self: center; margin-top: 20px; margin-bottom: 152px`, width `min(300px, 100% - 40px)`; the image `object-position: 50% 100%` so the objects show under the phone. Check all five photos at 390 and 768.
- **Photo:** `next/image` with `fill`, `sizes="(min-width: 1280px) 466px, (min-width: 1024px) 468px, (min-width: 640px) 520px, calc(100vw - 40px)"`. The server-rendered variant's image uses `preload` (Next 16 replaces `priority` with it). Other variants load on switch; on chip `pointerenter` or `focus`, prefetch that variant's image (`getImageProps(...).props.srcSet` into a `new Image()`). Dark mode without a night photo: `brightness(0.92)`. With `nightSrc`: render the day image with `preload` (light visitors keep the fast LCP) and the night image `loading="lazy" fetchPriority="high"`, then show one by theme: `html.dark .day { display: none }`, `html:not(.dark) .night { display: none }`. Dark visitors download both; that cost is accepted.
- **Phone:** 6px bezel (`--color-phone-bezel`, plus a 1px `--color-phone-ring` outline), radius 40, screen radius 34, `--shadow-phone`. Header: padding 14px 16px; 32px avatar (`--color-avatar`, `--color-avatar-ink`, 12px 700 "YB", `aria-hidden`); "Your business" 14px 600; "Answered by Tekmadev" 11px phone-ink-3; 1px phone-rule under it. The whole visual phone is `aria-hidden="true"`; the `sr-only` list carries the conversation once.
- **Thread:** padding 14px 12px 16px; gap 8px; 14px text at 1.4. System line: Geist Mono 11px, 0.12em, uppercase, `--color-phone-signal`, centred. Bubbles: padding 9px 12px, radius 16px with a 4px corner on the tail side, max-width 82%; out (business) right in bubble-out, in (customer) left in bubble-in. Booked card: margin-top 4px, padding 10px 12px, radius 14px, `--color-booked` with a 1px `--color-booked-line`; title 14px 600, note 12px phone-ink-3.
- **Thread height, reserved:** measured, the tallest full thread (office) is 504px at 14px in a 312px phone (any and clinic 484). The thread list (`<ol>`) has `min-height: 504px` at every width and in every mode, so its content never changes height on a switch. At 1024 and up the phone shows the whole list. Under 1024 with `html[data-motion]`, the list sits inside a 312px window: overflow hidden, a 16px mask fade at the window's top edge, and the list translates up so the newest message sits at the window's bottom. Without `data-motion` (no JS, or reduced motion) the whole list shows. The flag is set before first paint, so there is no shift. Re-measure the 504 constant after any thread copy change.
- **Messages are laid out from the first paint.** Every message is in the server HTML. Under `html[data-motion]`, unplayed ones are `opacity: 0` (CSS on `[data-pending]`), so playing changes only opacity and transform and never layout. The typing dots sit in the space of the message they announce.
- **Failsafe:** if the thread has no `data-ready` 5s after first paint (the JS never ran), a CSS animation reveals every pending message and drops the window height to auto (one shift, failure case only). If hydration arrives after the failsafe fired, the player starts in the finished state and does not autoplay.
- **Behaviour:** M1 and M2 in section 8. "Watch it answer a lead": if under 60% of `#demo` is visible, `scrollIntoView({ block: "nearest" })` (smooth unless reduced motion), then replay; after the first full play its icon changes from Play to RotateCcw. A chip change replays the same way. Tracks: `demo_engaged` through the provider; `book_call_click` (location "hero"); `phone_click` (location "hero_line").
- **States to show in screenshots:** idle (server HTML), playing, finished, switching, reduced motion (full static thread), dark.

### 5.4 SECTIONS_A

Owns: `components/home/ProofLedger.tsx`, `components/home/Loop.tsx`, `components/home/Results.tsx`, `components/home/WhereToStart.tsx`, `components/home/a/**`.

**ProofLedger** (server). `<section id="proof">`, paper tone, ledger size, visually hidden h2 "Proof". A `<ul>` of four cells. 1024 and up: four columns, 1px line between cells, cell padding 32px 24px (the first without left padding), figure 56px, label 17px 600 ink, note 15px ink-3; all figures on one baseline. 640 to 1023: 2x2 with rules. Under 640: rows with the figure in a 96px column (44px) and label plus note beside it, rows divided by 1px line (about 500px tall where the reference takes 1400). No links, no motion, no count-up, no icons.

**Loop** (server, with client islands in `a/`). `<section id="loop">` with a zero-height `<span id="system">` at its top. Split head. The steps are an `<ol>`; the circuit drawing is decorative and `aria-hidden`.

- 1024 and up: four equal columns. The circuit: a 2px ink rule across the top with four pips (10px circles, 2px ink border, bg fill) at each column's left edge; pip 01 filled gold at rest. A 1px line-strong path runs down the right edge to a return rule 28px under the tallest step, back along the bottom, and up the left edge into pip 01, ending in a 7px chevron pointing up. No vertical rules between columns: the pips mark the steps. Column padding 32px 28px 40px (the first column starts at its pip). Number 12px mono gold-deep, h3 30px, body 16px ink-2, note 15px ink-3.
- Under 1024: one column. A 2px ink rail down the left edge with a pip at each step's title, content indented 28px; the 1px return line runs up the right edge with short connectors at top and bottom and a chevron at the top pointing left into 01. No motion.
- `a/LoopCircuit.tsx` (`"use client"`): M3.
- `a/DemoNoteLink.tsx` (`"use client"`): step 02's note as `<a href="#demo">` that calls `requestReplay("loop_note")`. Step 01's note links to `/case-studies/fixible` only while `getCaseStudy("fixible")?.published`, otherwise plain text.

**Results** (server). `<section id="results">`, paper tone, size L, split head.

- KeyFoby card (`<article id="keyfoby">`), full width, surface, 1px line-strong, radius 24, padding 40px (24 on phones). Without video: internal columns 7 / 5 at 1024 and up; left the h3 at 40px and the body; right the facts as a `<dl>` of three rows (label 14px ink-3 left, value 15px 600 right, 1px line between rows, a top rule), top-aligned with the h3. With `results.keyfoby.video`: left 7 holds the 16:9 video (radius 16, `preload="none"`, poster, captions, no autoplay); right 5 holds the h3 at 30px, the body and the facts.
- Fixible (`id="fixible"`) and Stoneworks (`id="stoneworks"`) below, 6 / 6 at 1024 and up, equal height, h3 26px, body 16px, facts as a three-cell strip pinned to the bottom (`mt-auto`), label above value. The Fixible h3 is a link to its case study while published (ArrowUpRight icon, underline on hover). Stoneworks renders `<Placeholder text="[OWNER QUOTE, in his words]" />` after its body.
- More builds: `MonoLabel` "More builds", then `portfolioBuilds` as an inline list: a build with `url` is an `ExternalLink` (Down2Detail), one without is plain ink-2 text (Dessert Shot), then the three placeholders. No pills.
- Under 1024: cards stacked, KeyFoby first; facts as label-left, value-right rows under 640, a three-cell strip from 640.
- No case study link for KeyFoby or Stoneworks until those pages exist (Phase 4).

**WhereToStart** (server). `<section id="start">` with a zero-height `<span id="pricing">`, bone tone, size L, split head.

- Three cards, 1024 and up in three columns sharing a subgrid of six rows (label, h3, price or fit line, features, note, button) so every row lines up across cards; fallback without subgrid: flex columns with the button at `mt-auto`. Under 1024: stacked, full width.
- Cards: surface, 1px line-strong, radius 24, padding 32px (24 on phones). Label `MonoLabel` (Grow in gold tone); h3 30px; features as rows divided by 1px line, 16px ink-2, 10px vertical padding; notes 15px ink-3.
- Webline: the price block uses `Money` at 48px ("CAD" at 16px on the same baseline) then the "once, then..." line 15px ink-3; no block when `weblinePrice` is null. Go-live bullet from `weblineGoLiveBullet(goLive)`. The Plus line from `plusLine(prices)` when not null. Button `ButtonLink` secondary "Get Webline" to `/webline`, tracked `cta_click` (location "start_webline").
- Convert: secondary "Book a call". Grow: 1px gold-mid border (`/60` in dark), gold label, the only primary (filled) button; no glow. Both tracked `book_call_click` (locations "start_convert", "start_grow").
- Pilot and Scale: two columns under a 1px line-strong top rule, 24px padding-top, 16px ink-2, lead in 600 ink. No links, no prices.

### 5.5 SECTIONS_B

Owns: `components/home/ReviewMagnet.tsx`, `components/home/FreeTools.tsx`, `components/home/InWriting.tsx`, `components/home/HomeFAQ.tsx`, `components/home/BookingBand.tsx`, `components/home/b/**`.

**ReviewMagnet** (server). `<section id="review-magnet">`, paper tone, size M. 1024 and up: photo in columns 1 to 5 (4:5, radius 24, 1px line-strong, `next/image` fill, lazy, `sizes="(min-width: 1024px) 466px, (min-width: 640px) 520px, calc(100vw - 40px)"`), text in columns 7 to 12, vertically centred: label, h2, body 17px ink-2, the facts, the free link. Facts: a 1px line-strong top rule and three cells (figure 32px 700 tabular, label 15px ink-3); the price cell uses `Money` and appears only with `magnetPrice`. Under 1024: photo first, then text; facts as rows like the ledger (figure in a 72px column). Free link: an inline gold-deep link, shown only when `toolById("review-link")?.live`. Nothing is drawn over the photo, and the product is never drawn.

**FreeTools** (server). Returns `null` when `liveTools()` is empty. `<section id="tools">`, bone tone, size M, split head with `toolsIntro(liveTools().length)`. The list sits under a 2px ink rule. One tool: one full-width row link, a grid of label (columns 1 to 2), name 24px 700 (3 to 6), blurb 16px ink-2 (7 to 11), ArrowUpRight (12), padding 28px 0, 1px line under it. Two or three: equal columns with a 1px line between, each a block link (label, name, blurb, arrow at the bottom). Under 768: rows (label, name with arrow, blurb). Hover: the arrow moves 4px, the name underlines; focus ring around the whole row. Tracked `cta_click` (location "tools", tool id).

**InWriting** (server). `<section id="writing">`, paper tone, size M. 1024 and up: h2 and the list in columns 1 to 6, the founders card in 8 to 12 (top-aligned). List: a 1px line-strong top rule, items with the number (12px mono gold-deep, aligned to the title's cap height), the title as h3 17px 600 ink, the body 16px ink-2, rows divided by 1px line, 20px vertical padding; items from `writingItems(goLive)`. Under 1024: list, then card.

`b/FoundersCard.tsx`: surface, 1px line-strong, radius 24, padding 32px (24 on phones). Header row: the portrait (`next/image`, 128x160 at 1024 and up, 112x140 under, radius 16, `object-fit: cover`, `sizes="128px"`, never the 2.9MB original) and beside it the captions stacked (15px ink-2, the first in 600 ink). With two photos: two captioned 4:5 portraits side by side. Then the statement, 20px ink at 1.4 (18px on phones), 24px below.

**HomeFAQ** (server). `<section id="faq">`, bone tone, size M. 1024 and up: h2 in columns 1 to 4, the list in 5 to 12; under 1024 stacked. Native `<details>` and `<summary>`; the first item `open`. Summary: 20px 600 ink, padding 22px 0, min-height 44px, the question and a 20px Plus icon (ink-3) that turns 45 degrees when open. Answer: 17px ink-2 at 1.55, max 62ch, padding-bottom 22px. 1px line-strong above the list, 1px line between items. Motion M5 in a CSS module. Items come from the `items` prop, never re-written in the component.

**BookingBand** (server, client island in `b/`). `<section id="book">`, band tone (`bg-band`, `text-on-band`), size L, focus rings in `--color-band-focus`. 1024 and up: columns 1 to 6 hold the band h2, the body (20px on-band-2, max 30em) and the actions (the `onBand` button "Book a call" to `#calendar`, tracked location "band"; "or call {phone}" underlined, tracked `phone_click`); columns 7 to 12 hold `<div id="calendar" tabIndex={-1} aria-label="Booking calendar">`. The left column is vertically centred against the calendar. Under 1024: text, then calendar.

`b/CalendarSlot.tsx` (`"use client"`) renders `LazyBookingEmbed` (which already reserves 720px and loads on approach or on `#book`). If no iframe appears inside it 15s after the embed starts loading, it lays the fallback line (role "status") over the reserved box at the same height. `LazyBookingEmbed` and `BookingEmbed` are not edited.

### 5.6 Integration edits outside the four packages (the lead)

| File | Edit | Why |
|---|---|---|
| `config/products.ts` | Add `"/for/home-services", "/for/auto-services", "/for/clinics", "/for/professional-offices"` to `revalidate` on `webline` and `review_magnet`, and `"/"` plus the same four to `webline_plus` (its `revalidate` is `[]` today) | A price save revalidates `meta.path` plus `meta.revalidate` (`lib/admin-api/pricing/write.ts:342`); the homepage family now prints all three |
| `lib/links-data.ts` | Add `"for"` to `RESERVED_SLUGS` | `/for` is now a real route |
| `app/grow/welcome/page.tsx:80` | `/#system` to `/#loop` | Retired anchor (the alias keeps it working meanwhile) |
| `next.config.ts` | Only if the KeyFoby video is hosted off-site: add its host to a `media-src` directive | CSP falls back to `default-src 'self'` for media |
| `components/ConsentBanner.tsx` | Optional: a compact one-line layout under 640px | On a first visit at 390 it covers the phone's lower third, booked card included |
| `config/webline.ts` | Note only: `webline.home` is unused once `components/sections/Webline.tsx` is deleted; Phase 4 removes it | Dead copy |
| `app/llms.txt/route.ts` | Phase 4: read the loop and FAQ from `config/home.ts` | One source for the copy |
| Shared `track()` | The spec asks for it at the start of Phase 3; it is outside this split. `components/home/ui/track.ts` is the homepage's single call site; promote it to `lib/track.ts` when the lead decides | Spec section 2 |

---

## 6. Nav decision (`components/Nav.tsx`, FOUNDATION)

The reference nav becomes the site header on every page that renders `<Nav />` (home, `/for/*`, about, webline, start, tools, case studies, guides, blog, the legal pages, not-found).

- **1024 and up:** fixed, 72px, full width, the homepage container inside. Left: the logo mark (32px) and "Tekmadev" (20px 700). Centre: How it works, Results, Where to start, Free tools (14px 500 ink-2, hover ink); Free tools only while `liveTools()` is not empty. Right: the phone as text ({phone}, 14px 500 tabular) from 1280, an icon button with aria-label "Call 1-866-966-1988" at 1024 to 1279; the theme toggle (`<ThemeToggle className="h-11 w-11" />`, so a 44px target without editing the component); Client login (outline pill, UserRound icon, label from 1280, icon only with `aria-label` below, `title` = the hint); "Book a call" (ink pill, 44px). Measured: links 293px plus gaps, the whole row about 836px at 1024 against 960px of room.
- **Under 1024:** 64px; the logo and wordmark, then "Book a call" (ink pill, 44px) and the menu button (44px, `aria-expanded`, `aria-controls`). Fixed on every page except the homepage family, where it is absolute and scrolls away (the sticky bar carries the action there).
- **Scrolled state:** an IntersectionObserver on a 1px sentinel at the top of the page. At the top the header is transparent; once the sentinel leaves, a background layer in bg fades in (opacity, 200ms) with a 1px line-strong bottom rule. No blur, no shadow, no `useScroll`.
- **Links on the homepage family:** when `usePathname()` is `/` or starts with `/for/`, every `/#x` href renders as `#x` (and the logo as `#top`), so the visitor stays on the page with their industry. Elsewhere they stay `/#x`.
- **Mobile menu:** keeps the existing full-screen overlay, opacity fade only (the link slide-in stagger goes). Header: logo, theme toggle, close button. Then the four section links (28px 700, Free tools only while live), then `menuMoreLinks` (Webline, Case studies, Guides, Blog, FAQ; 17px 500), then the Client login card (label and hint), the phone pill, and "Book a call". Escape closes it, focus is trapped inside while open and returns to the menu button on close; body scroll stays locked as today.
- **Removed:** the "What we build" dropdown (`productNav`), `useScroll`, the blur.
- **Skip link:** "Skip to content" to `#main`, first in the tab order, on the homepage family (other layouts get it when they add `id="main"`).
- **Tracking:** `book_call_click` and `phone_click` with location "nav" or "menu".
- **Check after the change, at 390, 768 and 1440 in both themes:** `/`, `/for/clinics`, `/about`, `/webline`, `/start`, `/tools`, `/tools/revenue-leak-calculator`, `/case-studies`, `/case-studies/fixible`, `/guides` and one guide, `/blog`, `/privacy`, a 404. Those pages keep their `pt-32 sm:pt-40` tops, which clear a 64 or 72px bar.

---

## 7. Footer (`components/Footer.tsx`, FOUNDATION)

- Keeps: the newsletter block on top, the brand column (logo and wordmark, `footerCopy.tagline`, phone and email, `CanadianBadge` block), three link columns, Cookie settings, the legal links.
- Changes:
  - The "Technology, Marketing, Development" pillars row is removed; so is the uppercase mono sign-off.
  - Column headings in Geist 14px 600 ink (not mono). Links 15px ink-2, hover ink with underline; under 768 each link is a block at least 44px tall; the phone and email rows too.
  - `footerColumns` use the new anchors (2.14).
  - Colophon row under a 1px line: "© {year} Tekmadev Innovations Inc." (`business.legalName`), "Built and supported from Hamilton and Ottawa, Ontario" (`footerCopy.builtFrom`), Cookie settings. 14px ink-3; the ink-4 text there today fails contrast and moves to ink-3.
  - The logo links to `/#top` (`#top` on the homepage family, via the same rule as the nav).

---

## 8. Motion spec

Motion 12.38 from `motion/react` (`useInView(ref, { amount, once })`, `usePageInView()`, `useReducedMotion()`, `MotionConfig reducedMotion="user"`, `AnimatePresence`, springs with `visualDuration`). CSS for hovers, presses and the FAQ. Transform and opacity only (the nav and sticky bar fade a background layer by opacity). No parallax, no pinned or scroll-jacked sections, nothing linked to scroll position, no entrance animation on any heading or body text: all text is visible on first paint and without JS. Springs never overshoot (`bounce: 0`).

Easing: arrivals and state changes `cubic-bezier(0.16, 1, 0.3, 1)`; exits `cubic-bezier(0.4, 0, 1, 1)`; the loop draw `cubic-bezier(0.65, 0, 0.35, 1)`.

| # | Motion | Owner | Trigger | Spec | Reduced motion | Without JS |
|---|---|---|---|---|---|---|
| M1 | Phone demo, the one authored moment | HERO | 50% of `#demo` in view, once (`useInView`, amount 0.5, once), then 300ms; the demo button; a chip change; step 02's note | Timeline below. Bubbles: spring `visualDuration 0.32`, from opacity 0, y 10px, scale 0.97, origin at the tail corner. Booked card: spring `visualDuration 0.45`, from y 12px, scale 0.96. Window mode: the list's translateY uses the bubble spring. Pauses while the tab is hidden (`usePageInView`) and resumes. A replay or switch cancels the run at once | No autoplay; full thread. The button replays with opacity-only reveals 400ms apart, no typing dots, no movement | Full thread, static |
| M2 | Industry switch | HERO | Radio change | Chip colours 120ms. Noun: out 140ms (opacity, y to -0.08em, ease-in), in 220ms (from y 0.08em, ease-out), `AnimatePresence mode="wait"`. Photo: the new image stacks on top at opacity 0 and fades in over 300ms once decoded, then the old unmounts. Thread: fades out 120ms, resets, replays. Photo and thread wait 250ms after the last change, so arrowing through the radios does not thrash | Instant swaps; thread full and static | Radios do nothing |
| M3 | The loop circuit | SECTIONS_A | 40% of the steps in view, once, 1024px and up | Gold overlays drawn by transform: top rule `scaleX` 0 to 1 from the left, 900ms (pips 02, 03, 04 fill gold by opacity at 33%, 66%, 100%); right edge `scaleY` from the top, 250ms; return rule `scaleX` from the right, 600ms; left edge `scaleY` from the bottom, 250ms, then the chevron; hold 300ms; overlays and pips 02 to 04 fade out over 400ms; pip 01 stays gold. About 2.7s, once | Static, pip 01 gold | Static, pip 01 gold |
| M4 | Button, link and row feedback | All | Hover, press | The icon child moves 2px (rows: the arrow 4px), 150ms ease-out; press moves the label 1px down, 100ms; colours 150ms. The hovered element never moves | Colour only | Works (CSS) |
| M5 | FAQ | SECTIONS_B | `details` toggle | Icon turns 45 degrees, 180ms; on open the answer goes from opacity 0 and y -4px to rest, 200ms; closing is instant | Icon state only | Native details |
| M6 | Sticky bar | FOUNDATION | The IntersectionObserver rule in 5.2 | In: from y 100%, 240ms ease-out; out: 180ms ease-in | Opacity 150ms | No bar |
| M7 | Nav rule | FOUNDATION | Sentinel | Background layer opacity, 200ms | Instant | Transparent nav |
| M8 | Mobile menu | FOUNDATION | Open, close | Overlay opacity 200ms in, 150ms out; no link stagger | Instant | Existing |
| M9 | Typing dots | HERO | While shown | Three 5px dots, opacity 0.3 to 1, 900ms loop, 150ms apart | Not shown | Not shown |

M1 timeline (ms from the start of a run): 0 the missed-call line fades in (200ms); 450 typing, business side; 1000 greeting; 1500 typing, customer; 2050 ask; 2550 typing, business; 3150 offer; 3650 typing, customer; 4100 pick; 4600 typing, business; 5200 done; 5900 booked card; 6400 finished, the button's icon changes to RotateCcw. Messages about 1.05s apart, about 6.5s in all. No timestamps on messages, no "replied in N seconds".

Arming: the pre-paint script sets `data-motion` on `<html>` when JS runs and reduced motion is off (5.2). Only under that flag does HERO's CSS hide unplayed messages and use the window; the 5s failsafe releases them (5.3).

Nothing else moves: no section entrances, no count-ups, no hover lifts on cards, no marquee, no pulsing dots, no animated gradients.

---

## 9. Scroll fixes (spec Phase 3, PLAN section 5)

1. **Route changes glide.** Add `data-scroll-behavior="smooth"` to `<html>` in `app/layout.tsx` (Next 16 upgrade guide, "Scroll Behavior Override": Next only forces `auto` during navigation when the attribute is present). Keep `scroll-behavior: smooth` in `app/globals.css` for in-page anchors and the reduced-motion reset to `auto`.
2. **The pinned 540vh section.** `components/sections/TheSystem.tsx` is deleted; the loop is a normal row.
3. **Scroll-linked animation.** `Hero`, `Proof`, `Pricing`, `FAQ`, `FinalCTA` and `TheSystem` (the seven `useScroll` users with `WhatItIs`, already gone) are deleted. `Nav.tsx` loses `useScroll` for the sentinel. Acceptance: `grep -rnE "useScroll|useTransform" components/home components/Nav.tsx app/page.tsx app/for` prints nothing.
4. **`body { overflow-x: hidden }`.** PLAN found it hides nothing on the current homepage. Remove it (it also breaks `position: sticky`). Then, on every page that uses Nav and Footer (the section 6 list) at 390, 768 and 1440: `document.documentElement.scrollWidth <= innerWidth`, and no element whose right edge passes `innerWidth` without a clipping ancestor. A page that overflows gets the fix on the overflowing element, or `overflow-x: clip` on its own section, never the body rule again. The hero's phone overhang stays inside the 1152px container (it uses the column gutter), so it cannot overflow. If a page owned by another phase overflows (for example `/webline`), it goes to the lead with the element named.

---

## 10. Acceptance criteria

Screens are taken with headless Chrome through the DevTools protocol (exact widths: 390x844 with `mobile: true` and DPR 2, 768x1024, 1440x900), light and dark (`localStorage.theme = "dark"` before load, because the site ignores the media query), and with `prefers-reduced-motion: reduce`. Every request that is not a GET to localhost is failed (`Fetch.enable`), so nothing reaches Stripe, Meta or the database. Screenshots are read before anything is called done. Nobody clicks a checkout or buy button.

### 10.1 Per section

| Section | Must be true |
|---|---|
| Nav | Section 6 list at 390, 768, 1440, both themes; anchors stay `#x` on `/for/*`; Free tools hidden when no tool is live; 44px targets; the menu reaches Webline, Case studies, Guides, Blog, FAQ, Client login, phone, Book a call; Escape closes it; no `useScroll` |
| Hero | Copy 2.2 exactly; four set lines at every width, no re-wrap on any of the five switches; h1 height and phone height identical across all five variants (ResizeObserver delta 0); the server HTML of `/for/clinics` already says "patients" and holds the clinic thread and photo; the active photo has a preload link in `<head>`; the phone foot is in the first viewport at 1440x900 and 390x844; chips are radios with arrow-key selection and a visible focus ring; the demo line's number never breaks |
| Demo | Plays once at 50% in view; replays on the button and on a switch; finished state shows the booked card; reduced motion shows the full static thread with no autoplay; no JS shows the full thread; the thread is `aria-hidden` and the `sr-only` list reads the whole conversation; a hidden tab pauses it |
| Ledger | Four cells, notes at 15px, figures on one baseline, rows under 640 |
| Loop | Readable as a loop with motion off (pips, return path, chevron); draws once in gold at 1024+; step 02's note scrolls to and replays the demo; step 01's note links to the Fixible case study |
| Results | KeyFoby complete without media; setting `results.keyfoby.video` to a test object shows a captioned player with no autoplay (revert after); three facts on every card; the Fixible title links to its case study; no placeholder text when `VERCEL_ENV=production` |
| Where to start | Rows aligned across cards; prices with CAD from the products table; a missing row drops the clause, never prints a default; Grow is the only filled button; "Get Webline" goes to `/webline`; no `/start` link; no payment-plan words |
| Review Magnet | The real photo with nothing over it; the price cell only while on sale; the free link only while the tool is live |
| Free tools | Count from the data ("One free tool." today); only live tools; the calculator links to `/tools/revenue-leak-calculator`; no section when none is live |
| In writing | The fallback pair today; flipping `goLive.firstMonthFree` shows the reference pair (revert after); item 03 names growth plans and 30 days' written notice; one portrait, two captions from config |
| FAQ | Five items, first open; answers match 2.11 and the FAQPage JSON-LD character for character; summaries 44px |
| Booking band | `id="book"` kept (site-wide `/#book` links land here); the calendar reserves 720px (no shift when it loads); the button moves focus into `#calendar`; dark band is the gold tint, never bone; fallback line after 15s with the embed blocked |
| Footer | No pillars, no mono sign-off, the legal name and "Built and supported from Hamilton and Ottawa, Ontario"; ink-3 small text; 44px link rows on phones |
| Sticky bar | Under 1024 only; appears after the hero button leaves; hides over the booking band, while the consent banner is open, and while an input has focus; never covers the footer's last line |

### 10.2 Page

- **Copy and rules:** `node docs/3.5/grep-gate.mjs` prints `GREP GATE: PASSED`; no U+2014 in any new or changed file; no exclamation mark, emoji, "agency", vendor name, payment plan, day count or "first month free" in rendered text; every price says CAD.
- **Placeholders:** with `VERCEL_ENV=production` set for a build, the HTML of `/` contains no "[OWNER QUOTE" and no "[BEST BUILD"; in dev they show.
- **No horizontal scroll** at 390, 768, 1440 on `/`, every `/for/*` and the section 6 pages.
- **No layout shift:** cumulative `layout-shift` entries (buffered PerformanceObserver) below 0.01 from load through the end of the demo (about 9s), in both themes, at 390 and 1440.
- **LCP:** the LCP element is the hero photo or the h1; the active hero image is preloaded; nothing above the fold is lazy except a configured night image.
- **Contrast:** body and fine print 4.5:1 or more in both themes (the 1.4 pairs); gold only on large text in light mode.
- **Touch targets:** every standalone link and button under 1024 is at least 44x44px (a script lists offenders; inline links inside sentences are exempt).
- **Keyboard:** skip link, nav, chips (arrows), both hero buttons, ledger (nothing), loop links, card links and buttons, tools, FAQ, band button into the calendar, footer; visible focus everywhere; the order matches the eye at 390 and 1440.
- **Reduced motion:** no movement anywhere; the demo shows in full; the loop rests at pip 01.
- **JSON-LD on `/` only:** Service with an OfferCatalog naming only Webline, Webline Plus (when printed), Convert, Grow, Pilot, Scale and Review Magnet; prices only where the page prints them, in CAD; FAQPage equal to the visible FAQ; HowTo equal to the visible loop; no rating, review or video markup. `/for/*` carry none and point their canonical at `/`.
- **Routes:** `/for/home-services`, `/for/auto-services`, `/for/clinics`, `/for/professional-offices` render with the variant preselected; `/for/xyz` is 404; `/for` redirects to `/`; `/?for=auto` and `/?for=auto-services` switch on the client; none of them in the sitemap.
- **Static:** `/` and `/for/*` build as static with revalidate 600 (no `useSearchParams` above a Suspense boundary).
- **Anchors:** `/#system`, `/#pricing`, `/#proof`, `/#faq`, `/#book`, `/#top` all land on the right section.

---

## 11. Follow-ups for the lead and the owner

**Owner checklist additions** (the lead writes them into `docs/3.5/OWNER_CHECKLIST.md`):

- KeyFoby video testimonial: a file with a poster and captions (WebVTT), plus its title; then one data change, `results.keyfoby.video`.
- Stoneworks owner quote; three more best builds; Dessert Shot's live URL.
- Rafi's photo, when there is one.
- D1 and D2: the switches `goLive.dayCount` and `goLive.firstMonthFree`; turning either on restores the reference sentences in 2.7, 2.10 and 2.11.
- D3: Webline Plus setup and monthly, and switching Plus on for sale (the Plus line appears only then). Review Magnet: set it active with a live price to show "each on its own".
- Approve the new UI copy: "Skip to content", the screen-reader speaker names, "(opens in a new tab)", "Booking calendar", and the calendar fallback line.
- Decisions this design takes that the owner may reverse, each with a one-step fallback:
  1. Chips under the headline on desktop and under the phone on phones. Fallback: the reference order (chips above the h1 on desktop; on phones a single scrolling chip row above the phone, so the phone still fits).
  2. On phones the phone comes before the lede.
  3. KeyFoby full width with Fixible and Stoneworks side by side.
  4. One live tool shows as a single row.
  5. The dark booking band in the warm gold tint.
  6. Stoneworks "grew revenue", the third fact on Fixible and Stoneworks, the Webline Plus setup clause.
  7. The nav scrolls away on phones on the homepage (the sticky bar carries the action).
- "Custom 5-page site" against "up to 5 pages" on `/webline`.
- Optional: following the visitor's system dark mode on a first visit (today the site always opens light).

**Lead, optional, Higgsfield (the owner gave the green light):** after-hours versions of the five heroes for dark mode, so dark mode shows the same counter after closing, still answering. Edit each owner hero (ids in spec Phase 7) with an image-edit model that keeps everything untargeted unchanged, 4:5 at 1280x1600. Prompt: "Same scene, camera, objects and composition. Evening after closing: window dark blue, one warm practical light on, brass catching it, deeper charcoal shadows. Upper half stays empty. No people, screens, text or logos." Save as `public/images/hero/{id}-night.jpg` and set `variants[].image.nightSrc`. Reject any take with a blue cast, people, screens, text or logos. About 15 credits for two takes of all five, well under the 150 budget. Until then dark mode uses the day photo at `brightness(0.92)`. The Review Magnet is never generated: only the real product photo goes in `public/images/review-magnet/review-magnet.jpg`.

---

## 12. As built (integration, 2026-11-28)

Where the four packages and the integration went past or against the text above, and why. Phase 4 builders read this with sections 1 to 11.

- **After-hours photos are on.** `variants[].image.nightSrc` is set for all five industries (`public/images/hero/{id}-night.jpg`, Higgsfield edits of the owner's hero photos, edge-aligned to the day files). Light visitors never download them (lazy and `display: none`). In dark mode the night photo is the LCP and is lazy by design, so `next dev` prints Next's "detected as the LCP, add loading=eager" warning for it; eager would make every light visitor download it.
- **The server-rendered hero photo** carries `fetchPriority="high"` with `preload`, so its preload link and its `<img>` are fetched at high priority (they were Low).
- **office.jpg and office-night.jpg are mirrored** left to right, so the phone no longer hides the brass lamp at 1440 (1.8). The clinic chairs still sit behind the phone at 390; that needs a new crop (owner checklist).
- **Chips** are 12px of side padding under 400px, 14px text under 380px and one column under 340px ("Professional offices" overflowed at 375).
- **Hero thread height** is reserved by laying all five conversations in one grid cell (the others invisible), not by a 504px constant.
- **Where to start (5.4):** the subgrid has four rows (label and title, price or fit line, features with their note, button). From 768 to 1023 each card uses two columns inside it (offer and button left, features right). Under 768 it is one column.
- **Loop (5.4):** from 1024 the steps share a subgrid, so numbers, titles, bodies and notes line up across the columns. Under 1024 the return path ends in a short stub that turns left at step 01's title. Step 02's note replays the demo once `#demo` is 85% in view.
- **Results:** Fixible and Stoneworks share a three-row subgrid, so their fact strips line up.
- **FAQ:** opening animates (M5); closing is instant, because a smooth collapse needs a height animation.
- **Booking band:** "Book a call" stays (2.15 #25). A loading line covers the gap between the embed mounting and the calendar's own loader. The shared calendar card's shadow is removed inside the band only (1.6); `BookingEmbed` itself is unchanged.
- **`/for`** answers a real 308 from `app/for/route.ts`, not a page with `permanentRedirect()`, because the root `loading.tsx` turned the page redirect into a 200 with a meta refresh.
- **Footer** links are 44px rows under 1024 (not 768), and the brand column stacks above the link columns until 1024.
- **One `TrackedLink`** (`components/home/ui/TrackedLink.tsx`) serves the loop, the results, the tools and the Review Magnet.
- **Scroll offsets:** `scroll-padding-top` lives on `html:has([data-site-nav])`; the old `scroll-mt-*` on `/webline`, `/start` and the legal pages were removed so their anchors are not offset twice.

---

## 13. Review fixes (2026-11-28)

The design, truth and engineering reviews of the integrated page, as fixed. Where this section and sections 1 to 12 differ, this section wins.

- **Hero on short windows.** From 1024px the hero tightens by height (`max-height: 880px`, then `760px`): 88px top padding, the h1 capped at `min(14.8cqi, 10.2svh)` (then `9.6svh`), 18px lede, 16 to 20px gaps, the phone 24px into its frame. From 1280 the figure stays bottom-aligned down to 761px tall; below that, and at 1024 to 1279 under 880px tall, the figure is top-aligned so the phone and its booked card are whole on the first screen. Under 1024 and 720px tall: 68px top padding and a chat window of `clamp(236px, 100svh - 400px, 312px)`. Measured: the buttons and the whole booked card are on screen at 1440x790, 1536x730, 1366x768, 1280x800, 1280x720 and 390x664; at 1024x700 the main button and the booked card are (the second button sits under the fold). svh never changes while a page is open, so CLS stays 0.
- **Chips on phones** (under 640px): an even grid (`repeat(auto-fit, minmax(150px, 1fr))`, no wide first chip), 14px text, and the chosen chip outlined (a 2px ink ring on the white chip, ink text), so a choice never looks like the filled "Book a 30-minute call" button. The review asked for a 14px check icon too; it does not fit the two longest labels in a half-width chip at 360 to 390px, so the ring (weight and colour) carries the state. From 640px the chosen chip still fills with ink.
- **Hero figure 640 to 1023:** the frame shares the text's left edge; the caption keeps the frame's 520px measure.
- **Chat window mask:** 28px fade at the top edge (was 16px), so the scrolled-out bubble never reads as clipped.
- **The loop** is a closed track that never encloses the steps (a rounded frame around them read as a card). 1024 and up: the forward rule (2px ink) runs from pip 01 to 28px short of the right edge, a pip over each step's number (column edge + 28px); the way back is a 40px lane above it (1.5px ink-3, one pill-shaped box whose lower straight hides under the rule), turning at both ends on a 20.5px radius into pip 01, with a left-pointing arrowhead (stroke 2, ink-2) halfway along. Under 1024: the rail runs down at x 17, the way back up a lane at x 3, joined by 7px turns at the top (into pip 01) and bottom, an up arrowhead halfway; the steps' text starts 44px in. The gold draw (M3) scales the rule and the lane and fades the two turns and the arrowhead, about 2.5s with its hold and fade, once.
- **Demo timing (M1):** messages land at 0.7, 1.55, 2.4, 3.25 and 4.0s, the booked card at 4.35s (spring 0.4s), so a run that starts on its own settles inside 5s (WCAG 2.2.2: the demo has no pause control). Measured end to end, springs at rest: 4.87s at 1440, 4.91s at 390. On phones, while the cookie banner is open on a first visit, the conversation shows still from its start (window at the top, never an empty phone) and the first autoplay waits for the visitor's choice, then plays from the top about 300ms later; a chip or the demo button plays at once.
- **Sticky bar:** a 48px menu button (left) opens the same menu as the header's (`components/home/ui/site-menu.ts` holds the open state; focus returns to whichever button opened it), then the phone (an icon labelled "Call 1-866-966-1988" under 420px), then "Book a call". `html:has([data-home-page])` gets `scroll-padding-bottom: calc(80px + env(safe-area-inset-bottom))` under 1024px, so keyboard focus never lands under the bar (WCAG 2.4.11).
- **`<main>`** is no longer focusable (a click on text reset the Tab start to the top); the skip link gives it `tabindex=-1` for the jump and takes it back on blur.
- **Homepage-family links:** `isHomeFamily()` matches `/` and the four real industry routes only (`config/industries.ts`), so a 404 under `/for/` keeps `/#x` links that work.
- **Where to start:** the subgrid has three rows (head, body, button); the price or fit line flows straight into its features, so no card carries a band sized by another card's content.
- **Results:** the Fixible title link is one inline-block box (one clean focus ring when it wraps); the KeyFoby body keeps a 60ch measure from 1024.
- **Booking band:** while the calendar loads, a static calendar skeleton (the loading line as the month name, two arrow buttons, a weekday row, a 7x5 day grid, three time slots) fills the reserved box.
- **Footer:** no "THE GROWTH MEMO" kicker; the newsletter heading is balanced. On the homepage family (`<Footer newsletter="after" />`) the newsletter sits under the link columns as one compact row with an outline Subscribe button, so the booking band stays the last call to action; other pages keep it on top. The colophon lines are balanced. The email field uses the site's focus ring.
- **Review Magnet photo:** the fix pass swapped in a crop of the owner's photo; the release lead put the generated scene back (1440x1800, no metadata), because the owner asked for exactly that on 2026-11-27: his photo, `docs/3.5/grm-keyfoby.jpg` (its GPS block since removed), is the reference only, the disc is matched to it detail by detail, and only the hand, the van and the sky are generated. `reviewMagnet.body` is the product; `reviewMagnet.source` ("Those numbers are KeyFoby's. Relationship: family business.") follows it on the page and never goes into the JSON-LD.
- **Copy (truth review):** ledger KeyFoby notes end "Relationship: family business." (superseded 2026-11-29: KeyFoby is a client, the notes end "Relationship: client." and the source line above reads "Those numbers are KeyFoby's. Relationship: client."; `docs/3.5/PLAN.md` 4.20); the Fixible note and fact say "our own repair shop"; the Webline bullet is "Custom site of up to 5 pages, copy written for you" (the Terms' scope); the Plus line is "Webline Plus replaces the care plan at {plusMonthly} a month and adds missed-call text-back and review requests" plus the setup clause.
- **JSON-LD:** the Review Magnet offer describes the product and the included counts; its item is a Product only while it has a printed price (a Thing otherwise).
- **Config split:** the free tools moved to `config/tools.ts` and the industry routes to `config/industries.ts` (both re-exported by `config/home.ts`), so the nav no longer pulls the homepage copy into every page's bundle; `config/products.ts` revalidates `HOME_FAMILY_PATHS`, so a new industry route is covered without editing it.
- **Prices:** `getHomePrices()` throws while the site is serving when the products table was not read (no webline row), so a background regeneration keeps the last good page instead of publishing one without prices; during the build and in development it still renders without prices.
- **Removed as unused:** `DEFAULT_VARIANT`, `headlineText`, `useOptionalHomeVariant`, ButtonLink's `external`/`ariaLabel` props and phone/external icons, and the `.gold-underline`, `.mask-fade-x`, `.mask-fade-b`, `.marquee-track` CSS with its keyframes.
- **Not done, with reasons (see the owner checklist):** new compositions for the office and clinic photos on phones (owner photos; needs his call or new generated art for day and night); removing the root `app/loading.tsx` (the owner's loader rule); a preload for the dark-mode night photo (accepted in 10.2); skip links on the other pages (Phase 4).
