## Scroll and motion findings (Phase 3 preview)

**Checked:** in the code, and in a browser on the dev server at 375, 768 and 1440 pixels wide (2026-11-26).
**Installed Next.js:** 16.2.6.

| Claim (spec, Phase 3) | Verdict | Evidence | Fix |
|---|---|---|---|
| 1. `scroll-behavior: smooth` on `html` with no `data-scroll-behavior` | CONFIRMED | `app/globals.css:81` sets it. `app/layout.tsx:111` renders `<html>` with no `data-scroll-behavior`. In the browser, computed `scroll-behavior` is `smooth` and the attribute is null. The Next 16 upgrade guide (`node_modules/next/dist/docs/01-app/02-guides/upgrading/version-16.md`, "Scroll Behavior Override") says Next 16 no longer forces `auto` during route changes unless the `<html>` element has `data-scroll-behavior="smooth"`. So every client-side navigation animates the jump to the top of the new page. | Add `data-scroll-behavior="smooth"` to the `<html>` element in `app/layout.tsx`. Keep the CSS rule for in-page anchor links. `app/globals.css:302` already resets it to `auto` under `prefers-reduced-motion`. |
| 2. `TheSystem.tsx` pins a full-screen panel inside a section about 540vh tall | CONFIRMED | `components/sections/TheSystem.tsx:97` computes `100 + 110 * steps.length` = 540 (4 steps). `:104` applies it as the section height, `:106` is a `sticky top-0 h-screen` panel. Measured in the browser: `#system` and `#system-desktop` are each 5.4 viewport heights. | Remove the section. The loop row in Phase 3 replaces it with a normal four-column row. |
| 3. Seven homepage sections each run their own `useScroll` and `useTransform` | CONFIRMED, plus one | `useScroll` in Hero, WhatItIs, TheSystem, Proof, Pricing, FAQ and FinalCTA (`components/sections/*.tsx`), seven sections. `useTransform` calls: Hero 7, WhatItIs 4, FAQ 2, Pricing 2, Proof 2, TheSystem 1, FinalCTA 1. Also `components/Nav.tsx:21` reads `useScroll()` for the nav state (not a parallax, it can stay). Outside the homepage: `components/webline/Hero.tsx` (3 transforms) and `components/LegalDoc.tsx` (1). Entrance animations on text: Hero headline lines slide in (`Hero.tsx:145`), the eyebrow and lede slide (`:49`, `:70`), Pricing promise list (`Pricing.tsx:42`), TheSystem (`:138`), PricingTiers cards (`PricingTiers.tsx:133`, used on `/start`). | The homepage rebuild drops all scroll-linked transforms and text entrance animation. Leave `Nav.tsx`. Phase 4 decides `webline/Hero.tsx`; the brand rule says no parallax, so remove it there too. |
| 4. `body { overflow-x: hidden }` hides a horizontal overflow | CORRECTED | The rule is `app/globals.css:92`. With it switched off in the browser and the whole page scrolled top to bottom, `scrollWidth` never exceeded the viewport at 375, 768 or 1440 wide, and no element extended past the right edge without an ancestor that clips it. The likely old culprits are the two 1100px-wide aurora glows (`Hero.tsx:34`, `FinalCTA.tsx:34`), and both sit inside parents with `overflow-hidden`. So today the rule hides nothing on the homepage. | Remove `overflow-x: hidden` from `body` in Phase 3, then re-run the same check on every changed page at 390 wide. An `overflow-x: hidden` on `body` also breaks `position: sticky` in some browsers, which matters for the new sticky "Book a call" bar. |

### Notes for Phase 1

- Phase 1 does not change scroll or motion. These fixes ship with the homepage rebuild.
- Components nothing will import once the homepage is rebuilt (check again then): `components/sections/WhatItIs.tsx`, `TheSystem.tsx`, `Pricing.tsx`, `Webline.tsx` (homepage promo). `PricingTiers.tsx` stays: `/start` uses it. `Proof.tsx`, `Hero.tsx`, `FAQ.tsx`, `FinalCTA.tsx` are replaced by the new sections.
- Removing `whatItIs` from the homepage in Phase 1 (see PLAN section 4.9) makes `WhatItIs.tsx` dead early.

### Leave alone, and why

- `app/globals.css:302`, the `prefers-reduced-motion` reset. Keep it.
- `components/Nav.tsx` scroll listener: it changes the nav background, not a parallax.

### Risks and conflicts with the spec

- None found. All four fixes are small and local.
