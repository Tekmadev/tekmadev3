# Gemini's review of 3.5, checked (2026-12-04)

The owner had Gemini review the 3.5 preview and pasted its report on
2026-12-04. Every point was checked against the live site
(www.tekmadev.com, live since 2026-12-03) and the code by six verifiers, and
each verifier's work was re-checked by an adversarial second reader. Gemini
saw the preview before go-live, so some points were already out of date.
Item ids (G, A, B, C for Gemini's sections, X for things Gemini missed) match
the working file the checkers used.

## Fixed (branch `fix/gemini-review`)

- **X1** The homepage Review Magnet caption said "The disc in the photo".
  The picture is a generated scene around KeyFoby's real disc (owner request,
  2026-11-27), and Gemini itself took it for a real photo. It now reads "The
  disc pictured is the one we made for KeyFoby, a client." The image, its alt
  text and the review-numbers switch are unchanged.
- **X5** The Fixible case study quoted BrightLocal's 45% as true of
  "consumers"; the survey covered US adults. All three lines now say "US
  consumers" (the JSON-LD citation already did).
- **B10** The two checkout buttons on `/start` both said "Get started". They
  now say "Start Convert" and "Start Grow", next to "Start the Pilot".
- **B12** `/about`, "Tekmadev at a glance" now lists "Co-founder: Rafi" under
  "Founder: Shajeed I.". Rafi is not added to the Person structured data (no
  surname, photo or profile yet).
- **A7 / X2** Gemini thought some footers had an extra "Company website" field.
  That is the hidden spam trap (honeypot), the same on every page, and its
  label read like a real field to text readers, password managers and
  autofill. Its label now says "Leave this empty", as the /grow form's does;
  the field name is unchanged, so the API works as before.

## For the owner to decide

Each has a recommended answer; nothing changes until you choose.

1. **The "He ran" label** on the result cards on `/`, `/grow` and `/about`
   (A5, X3). Fixible, our own shop, reads "He ran: No ads, ever", and the intro
   ends "and how we know him". Recommended: use "What the owner did" (the case
   studies' label) and end the intro "and our relationship to the business"
   (the words `/about` uses).
2. **"Runs on the same system we sell"** on the Fixible cards (A6, C6). Its case
   study shows only the website, search and booking. Which parts does Fixible
   run today: AI receptionist, missed-call text-back, online booking, follow-up,
   a Review Magnet? If it runs them, two or three lines go into its study, and a
   dated month of its text-backs and bookings would back steps 02 and 03 on the
   homepage. If not, the cards say less.
3. **Grow's three extras on `/start`** (A2, B14): "Email and SMS campaigns that
   wake up old leads", "Payments and invoicing built in" and "A dedicated
   strategist on your account, plus front-of-line support" are not in the 3.5
   spec. `/about` also lists the first two as things we build. Keep each, or
   remove it?
4. **"A walkthrough video so you can edit anything"** on `/webline`, twice (B4).
   Can a Webline client edit their own site after launch? If not, both lines end
   "...a walkthrough video of your new site." and the portal handoff task drops
   "and how to edit it".
5. **Dark mode on every Webline site** (B5). `/webline` promises "dark mode,
   motion and type". Only 2 of the 5 builds have dark styles. Standard from now
   on, or drop "dark mode" from the line?
6. **What a Review Magnet buyer gets** (X3). The homepage and Terms 5A describe
   "a stand ... with a tap chip and a QR code". KeyFoby's is a round tap disc,
   with no QR code confirmed. Stand, disc, or both? (A Terms wording change goes
   through counsel.) Also: should the caption say outright that the scene is
   generated (X2)? Recommended: the neutral "pictured" caption is enough.
7. **Moving a cancelled Webline site** (X7). Terms 5A gives the client 30 days
   after Webline Care ends to ask; the site copy says only "when you ask".
   Recommended: add the 30 days to the copy ("If you cancel, ask within 30 days
   and we move the site to hosting in your name."), or have counsel drop the
   limit.
8. **Europe** (B13, D8). `/about`, the structured data, Webline's eligible
   regions and llms.txt say "Canada, United States, Europe". Do you take clients
   in Europe? If not, it becomes "Canada, United States" (one line,
   `config/site.ts`).
9. **Stoneworks' location** (B16). Its own site says Ottawa (schema: Gloucester,
   ON). Print "Where: Ottawa, Ontario", add a line on how it got work before, or
   leave it?
10. **Dessert Shot** (A8). It sits unlinked in "More builds" on purpose (no
    site to point at). Does it have a live site to link, or should it come out?
11. **"Content and motion graphics"** on the `/grow` form, the welcome page and
    the reply email (B6). Do you still sell it? (Already on the checklist.)
12. **`/webline` step label** (B3). The last step is labelled "After
    onboarding". Recommended: "After you approve", the real order.
13. **Homepage duplicate** (B2). Item 02 of "What we put in writing" repeats the
    FAQ answer word for word. Recommended: shorten item 02's text to "You can
    follow every step in your client portal."
14. **A Webline line on `/start`** (B11). `/start` never mentions Webline.
    Recommended: one line under Scale, "Only need a website?", with both prices
    read from the products table.
15. **The repeated KeyFoby and Stoneworks caveat** (B15), said about 7 times per
    study. Recommended: keep it. Search engines and AI quote single FAQ answers
    on their own, and each one needs the caveat.
16. **Evidence on file** (X6) for Stoneworks' $8K to $31K and for the Fixible
    customers who named ChatGPT or Gemini. If either is missing, that line can be
    switched off like KeyFoby's review numbers.
17. **The booking tool's own settings** (X1, C13), in the booking tool, no code:
    the calendar shows "Cal Video" as the meeting place, which names the tool,
    and offers slots every day, weekends too, from 9:00 AM to 10:30 PM. Change
    the event's location (for example to a phone call) and set your real hours.
18. **`/start` prices** (X1). It still shows Convert $847 and Grow $1,497 a
    month. Save $997 and $2,497 in Admin, Pricing (go-live step 13).
19. **Unknown addresses such as `/faq`** (X4) answer "200" with only "Loading",
    and their page head says "index, follow". This is the pending loading-screen
    decision: keep the loader, remove it, or keep it but give unknown addresses a
    real 404.

Optional ideas from Gemini, for when you want them: real site screenshots on
`/webline` (C1, needs the owners' OK), a recorded test call next to the phone
number (C2), a sourced receptionist-wage comparison on `/start` (C3, Job Bank's
Ontario median), a short Pilot section on the homepage once its Terms exist
(C4), dated "receipts" on the case studies (C7), a matching photo of Rafi (C8),
moving the industry buttons in the hero (C9).

## Later, no input needed

- `/api/grow` drops a filled honeypot without a record but still fires the
  Meta and analytics "Lead" events: Phase 6 (tracking).
- The phone demo keeps all five industry conversations in the HTML as hidden
  height sizers, so text readers see them all: a later polish.
- On a phone's first visit, the cookie banner can cover the focused element
  and the top of the booking calendar: Phase 6 (banner update).
- `/tools` lists one tool card plus the demo section: Phase 5 adds the review
  link generator and the AI search checker (C16, B17).
- The hero's backdrop photo (C10): Phase 7 imagery.

## Set aside, with the reason

- **A1, G5 pricing.** Convert, Grow and Pilot prices appear on `/start` only,
  which is noindexed and not linked: owner decision, spec section 5.
- **A4 build times.** "Webline in about 2 weeks" goes against the owner's rule
  and is wrong on the facts (owner, 2026-12-04). The open D1 question is the
  only route to a number.
- **A3.** The Pilot and Webline already connect where the spec puts them; the
  useful part is item 14.
- **B1.** The "Book a call" button beside the calendar is in the approved
  layout: it is the jump to the calendar on phones, the keyboard focus move, and
  the tracked click.
- **B7.** The `/grow` honeypot already has `aria-hidden`, `tabindex="-1"` and
  `autocomplete="off"` (since 2026-09-27).
- **B8.** No double number: one number per step in the markup and on screen.
- **B9.** The Build & Install lists on `/start` are closed by default and are a
  documented pricing choice; a `/start` restyle is already on the checklist.
- **B18.** The inactive demo conversations are already hidden from keyboard and
  screen readers.
- **B19.** A scan of 27 live pages, guides, the blog post, closed FAQ answers
  and llms.txt found no retired wording, no payment-plan words, no "agency" for
  Tekmadev and no em dashes.
- **C5, C11.** "Where to start" and the header dark-mode switch are the owner's
  approved nav; a "Pricing" label would promise prices the section holds back.
- **C12.** The two `/webline` tables answer different questions, and the
  WordPress and Wix one is sourced row by row.
- **C14.** The loop's return line already passes contrast (6.5:1 light, 7.2:1
  dark).
- **C15.** The `/for/home-services`, `/for/auto-services`, `/for/clinics` and
  `/for/professional-offices` pages already open the demo on that industry.
- **C8 full names.** The owner's rule is "Shajeed I." and "Rafi".
- **G1 to G10** describe the site, mostly correctly. Two corrections: G4 and G8
  took the generated Review Magnet scene for a real photo (see X1 and item 6),
  and G10's "clients own their site" is true for Webline only; on Convert and
  Grow the Terms give the client their website content.
