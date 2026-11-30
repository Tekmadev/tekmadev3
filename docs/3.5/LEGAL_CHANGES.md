# Tekmadev 3.5: legal changes (Phases 1 and 4)

Written 2026-11-27 on branch `release/3.5`. This file lists every change Phase 1 made to the Terms of Service, the client agreement summaries and the portal Agreements page, with the old text, the new text and the reason; section 8 adds the one change Phase 4 made (2026-11-29). It is for the owner and for counsel.

**Counsel review is still open.** The Terms were a professional starting draft before this release (`config/legal.ts`, header comment) and they still are. Nothing in this release replaces a review by an Ontario and Quebec lawyer. Put the Section 4 grandfather clause in front of counsel first.

## 1. What was archived first

The text clients accepted is kept, unchanged, before any edit:

| Archive | Source | sha256 |
|---|---|---|
| `docs/3.5/archive/legal-2026-10-06.ts.txt` | `git show 9c610c9:config/legal.ts` | `724f2444e1dfa4a87ff0f79459037407659ff568da35b976eb3ee716c6791934` |
| `docs/3.5/archive/agreements-2026-10-06.ts.txt` | `git show 9c610c9:config/agreements.ts` | `fccd70857bd5840ecdd4e2ff176047f26769427c22ef99089cb4ba2931b51586` |

- Commit `9c610c9` (2026-10-07, "Merge main (owner's guarantee terms) into staff-management") is the commit that made 2026-10-06 the Terms version (`termsLastUpdated: "2026-10-06"` in `config/site.ts` at that commit).
- Checked with `git log` and `git diff`: neither `config/legal.ts` nor `config/agreements.ts` changed between `9c610c9` and `a744eb6`, and neither had uncommitted edits before Phase 1. So the archive is exactly the accepted 2026-10-06 text, and the working files were byte-identical to it before the edits below.
- Why it matters: the database stores only a hash of `kind:version:url` for each acceptance (`lib/client-provisioning.ts`), not the text, and the portal's "View" link opens the live `/terms`. Without the archive there would be no fixed copy of what a guaranteed client accepted.
- When the 2026-10-06 version went live: the label is not a publication date. The "What voids the guarantee" rules and the 2026-10-06 label were first committed on 2026-10-07 at 19:35 (`b151f9c`), merged the same evening (`9c610c9`), and reached `main` on 2026-10-08 (`8336135`, PR #4), so the text went live on 2026-10-07 or later. On 2026-10-06 itself the live Terms were the version marked 2026-09-29, which has no discount voiding rule. That is why Section 4 identifies the version by its "Last updated October 6, 2026" label and the text that carried it, never by a publication date.
- Older versions: clients who accepted before 2026-10-06 accepted an earlier version. Every earlier version also had the guarantee in Section 4, and every one is in git (`git log -p -- config/legal.ts`). Two differences counsel should know: the text committed up to 2026-09-15 (commit `1dbf332`) used the defined term "Qualified Booked Call" instead of "Qualified Booking", and the text committed from 2026-06-15 until 2026-08-28 (commits `035ec98` and `fad3201`) had a Section 5 bullet that described a refund of fees for the period, while its Section 4 described free operation. The portal's click-accept records start with the client portal (commit `a4b9e0c`, 2026-09-10). The new Section 4 points each client to "the version of these Terms that the Client accepted", which covers these. `client_agreements.version` says which version each client accepted.

## 2. Terms of Service (`config/legal.ts`, `/terms`)

No section was renumbered and no section id changed. `id: "guarantee"` and `id: "one-time-packages"` stay.

### 2.1 Section 1, Definitions: "Qualified Booking" removed

Old:

> 'Qualified Booking' means an appointment scheduled on the Client's calendar through the Growth System, whether a sales call, a quote, a consultation, a site visit or a service booking, that meets the qualification criteria mutually defined in the Order Form (industry fit, decision-maker, minimum budget, and verified intent). Disputed bookings are resolved under Section 4.

New: the list item is deleted. Section 4 (2.2 below) now says that, for an engagement that kept the guarantee, "the defined terms that version uses for it, including 'Qualified Booking', keep the meaning that version gives them".

Why: the term was used only by the guarantee. A client who kept the guarantee keeps the definition through the version they accepted, so nothing is taken from them. Inventory row 1.

### 2.2 Section 4: "Performance guarantee" becomes "Performance guarantee (closed to new engagements)"

Old title: "4. Performance guarantee". Old body (archive lines 558 to 606), in full:

> Tekmadev offers a performance guarantee: if we do not deliver the number of Qualified Bookings set out in the Order Form (target floor: 30) within 60 days of go-live, the Client will not be invoiced for additional Qualified Booking fees until we reach that number, and we will continue to operate the system at no additional charge until we do.
>
> The guarantee comes only with the Growth System plans that include it, as shown on our pricing page and in the Order Form, bought at our standard setup fee ("Build & Install") and our standard monthly fee.
>
> What voids the guarantee. The guarantee does not apply to an engagement, and the Client has no claim under it, if any of the following is true:
>
> - Discounted fees. The setup fee, the monthly fee, or both were reduced in any way: a coupon or promotion code, a deal link, a waived or reduced setup fee, a free or discounted month, a credit, or a negotiated price below our standard fees, whether applied at checkout, on an invoice, or in an Order Form. This applies even when the discount covers only one of the two fees or only one billing period. The only exception is an Order Form that states in writing that the guarantee still applies despite the discount.
> - Unmet conditions. The Client does not meet one or more of the conditions listed below.
> - Unpaid fees. An invoice for the engagement is more than 15 days past due at any point during the 60-day period.
> - Changed plan. The Client pauses or cancels the plan, or moves to a plan without the guarantee, before the 60-day period ends.
>
> Bonuses included with a plan at no extra charge, such as a website included with every plan during a launch offer, are not discounts and do not affect the guarantee. When the guarantee does not apply, the Client still receives the Growth System described in the Order Form at the fees agreed: only the guarantee in this Section falls away.
>
> The guarantee is also conditioned on the Client:
>
> - Cooperating in good faith with onboarding, including providing access to existing systems, authorizing required integrations, and reviewing scripts within agreed timelines.
> - Promptly following up on calls and appointments delivered to the Client's calendar.
> - Not pausing, deactivating, or materially altering the installed system without our written agreement.
> - Meeting the qualification criteria defined in the Order Form (industry, geography, average deal value, monthly revenue floor).
> - Maintaining lead generation activities and lead supply at the levels agreed in the Order Form.
>
> Disputes about whether a booking is a 'Qualified Booking' will be resolved in good faith. If a dispute cannot be resolved within 10 business days, the parties will follow the dispute resolution procedure in Section 19.

New title: "4. Performance guarantee (closed to new engagements)". New body:

> Tekmadev no longer offers a performance guarantee. No engagement whose Order Form or checkout is accepted on or after [RETIREMENT DATE] includes one.
>
> A Client whose Order Form or checkout was accepted before [RETIREMENT DATE] keeps any performance guarantee that applied to that engagement under the version of these Terms, or the Order Form, that the Client accepted, for that engagement only. The guarantee continues on every term, condition, remedy and exclusion that version and that Order Form set for it, wherever in that version they appear (including its Fees section), and the defined terms that version uses for it, including 'Qualified Booking' or 'Qualified Booked Call', keep the meaning that version gives them. For a Client who accepted the version marked 'Last updated October 6, 2026', that is the text that carried that date, which Tekmadev keeps on file. Tekmadev will send the Client a copy of the version it accepted on request.
>
> Where that version refers a dispute about the guarantee to Section 19, the reference means the dispute resolution procedure in Section 18.

Why:

- The spec retires the guarantee from every page. Deleting Section 4 outright was not safe: Section 19 ("Updates") says continued use after an update is acceptance, so a guaranteed client who keeps using the service could be said to have accepted Terms with no guarantee. The grandfather clause stops that. Inventory rows 2 to 6, PLAN 4.7.
- The clause does not restate the guarantee's numbers, conditions or voiding rules. A paraphrase could be read as a change to a grandfathered client's terms, so it points to the version they accepted instead.
- It carries over the whole guarantee, not only Section 4 of the old version. Earlier versions also wrote the remedy in their Section 5 (Fees), and it differs from Section 4: the June to August 2026 text (`fad3201`) gave "a refund of the fees paid for that period" in Section 5, and the 2026-10-06 text says in Section 5 that Tekmadev "will not invoice further fees for that period", wider than Section 4's "additional Qualified Booking fees". A clause limited to Section 4 would have dropped those remedies for grandfathered clients. It now keeps every term, condition, remedy and exclusion, wherever in that version they appear, and names both defined terms ever used ('Qualified Booking' and the earlier 'Qualified Booked Call').
- It names the 2026-10-06 version by its label and the text that carried it, not by "the text published on that date": no text carrying that label was published on October 6 (section 1 above), and the text live on that day was more generous (no discount voiding rule).
- "Any performance guarantee that applied to that engagement" keeps the old eligibility rules: a client who was never eligible (a plan without it, a discount, and so on) does not gain one.
- The cross reference fix: every past version sent guarantee disputes to "Section 19", which has always been Miscellaneous. Dispute resolution has always been Section 18. The last paragraph says which procedure is meant. It changes no step of the procedure (the 10 business days of good-faith resolution in the old text still apply first).
- `[RETIREMENT DATE]` is a visible placeholder. It is the constant `guaranteeClosedOn` near the top of `config/legal.ts`. It must be set to the same day `termsLastUpdated` moves to, written in long form (for example "October 6, 2026" style), in the same commit. It is a fixed string on purpose: if it pointed at `termsLastUpdated`, the next Terms update would silently move the retirement date.
- Left out on purpose: the PLAN's draft wording had "unless its Order Form states one in writing" at the end of the first paragraph. It was not included, because no new guarantee is offered and the sentence would read as one being available on request. An Order Form can still add terms under the existing "Order Form" and "Entire agreement" clauses. Counsel may add the sentence back if wanted.

### 2.3 Section 5, Fees and payment: guarantee bullet replaced

Old (second list item):

> A performance guarantee, on plans that include it and are bought at standard fees: if the system does not produce 30 Qualified Bookings within 60 days of go-live, Tekmadev will not invoice further fees for that period and will continue to operate the system at no additional charge until the target is reached, as set out in Section 4 and the Order Form. Any discount on the setup fee or the monthly fee voids the guarantee (Section 4).

New:

> No performance guarantee applies to the fees, except for an engagement that kept one under Section 4.

Why: the bullet restated the retired guarantee (grep gate hit). The new line points grandfathered clients to Section 4. Inventory row 7.

### 2.4 Section 5, Fees and payment: pay-later sentence removed

Old (fourth list item):

> Website packages (Section 5A) have a build fee paid in full at checkout and, where stated, a required monthly hosting and care plan billed to the Client's card. Where a buy-now-pay-later option (such as Afterpay, Klarna, or Affirm) is offered at checkout, the instalment agreement covers the build fee only, is between the Client and that provider, and is subject to the provider's terms and approval; Tekmadev receives the full build fee at checkout.

New:

> Website packages (Section 5A) have a build fee paid in full, in one payment, by card at checkout and, where stated, a required monthly hosting and care plan billed to the Client's card.

Why: the business does not offer or promote any payment plan (spec section 3, Payments). No client right is lost: the deleted sentence only described a third-party arrangement. "By card" depends on the checkout change in `lib/checkout.ts` (card only on every session) and on the owner switching off the pay-later methods in the Stripe dashboard. Card includes Apple Pay and Google Pay. Inventory row 8.

### 2.5 Section 5A, Exclusions: guarantee sentence removed

Old ending of the paragraph:

> ... Any of these may be quoted separately in writing before work starts. The performance guarantee in Section 4 does not apply to one-time website packages.

New ending:

> ... Any of these may be quoted separately in writing before work starts.

Why: no guarantee is offered to anyone new, and website packages never had one. Section 4 keeps its number, so nothing else depends on the sentence. A Webline client who accepted an older version still has that version's exclusion. Inventory row 9.

### 2.6 Section 7, Intellectual property: client ownership added

Old: no such paragraph. Section 7 said only that Tekmadev keeps Tekmadev IP, the Client keeps Client Data, and Client Data is exported on request.

New paragraph, after the Client Data paragraph:

> The Client owns its domain names, its advertising accounts, Client Data and, subject to Section 5A for website packages, the content of its website. Tekmadev holds no ownership in them, apart from any Tekmadev IP embedded in them. Tekmadev's access to the Client's domain, hosting and advertising accounts ends when the engagement ends, except as needed to complete an export or transfer the Client asks for under these Terms. Client Data is handled on termination as Section 11 and the Privacy Policy describe.

Export paragraph, old:

> On termination, Tekmadev will, on the Client's written request and at the Client's cost where applicable, export Client Data in a commonly used format. ...

New:

> On termination, Tekmadev will, on the Client's written request and at the Client's cost where applicable, export Client Data and the content of the Client's website in a commonly used format. ...

Why: the public FAQ (PLAN 3.4, spec Phase 1 item 4) now says the client owns their domain, website content, ad accounts and all customer data, and that the automation and AI setup is Tekmadev's. Before this change the Terms backed only Client Data (Section 7) and, for Webline only, the site and domain (Section 5A). Inventory "Risks", first item.

How it fits the rest of the documents (a first draft of this paragraph conflicted with them, and was narrowed after review):

- Access: only access to the Client's own accounts (domain, hosting, advertising) ends with the engagement. Client Data is not covered by that sentence, because Section 11 has Tekmadev return or destroy it on the Client's written direction within 30 days, the Privacy Policy (Section 7) keeps active client account data for the engagement plus 7 years, and Section 7's license lets Tekmadev use Client Data as the Privacy Policy permits. The last sentence sends Client Data to those clauses instead of contradicting them.
- Website content: owned "subject to Section 5A for website packages", so a Webline client's ownership still arrives on payment in full, as 5A says. "Apart from any Tekmadev IP embedded in them" keeps the templates and tools that 5A and the Tekmadev IP paragraph reserve.
- Export: the content of the Client's website is added to the export on termination. Without it a Growth System client would own content with no way in the Terms to get it out (the 5A transfer is Webline only). This adds a duty for Tekmadev and a right for the Client.
- Nothing here takes a right from a client. The Tekmadev IP and Client Data paragraphs are unchanged, so the automation and AI setup stays Tekmadev IP.

### 2.7 Section 12, Warranties and disclaimers: carve-out reworded

Old ending:

> ... TEKMADEV DOES NOT WARRANT ANY SPECIFIC REVENUE, CONVERSION, OR BUSINESS OUTCOME OTHER THAN THE LIMITED PERFORMANCE GUARANTEE IN SECTION 4.

New ending:

> ... TEKMADEV DOES NOT WARRANT ANY SPECIFIC REVENUE, CONVERSION, OR BUSINESS OUTCOME OTHER THAN A PERFORMANCE GUARANTEE THAT CONTINUES FOR AN EXISTING ENGAGEMENT UNDER SECTION 4.

Why: without a carve-out the disclaimer would say Tekmadev warrants no outcome at all, which a grandfathered client could read as cancelling their guarantee. Inventory row 10.

### 2.8 Code comments in `config/legal.ts`

- Header comment: a paragraph recording the 3.5 change, the archive path, this file, and "never renumber the Terms sections".
- New constant `guaranteeClosedOn` with a comment on how and when to set it.
- A release guard under it that stops a production build while `guaranteeClosedOn` is `[RETIREMENT DATE]` or `termsLastUpdated` is `2026-10-06` (section 6).
- A comment above Section 4: keep the id and number, the archive path, and why the old terms are not restated.

## 3. Client agreement summaries (`config/agreements.ts`, portal `/agreements`)

These summaries are shown above the accept button. The portal says the linked document, the Terms, is what the client accepts.

### 3.1 Service agreement, first line: ownership

Old:

> We build and run your growth system as described in your plan. You keep ownership of every account we get access to.

New:

> We build and run the system described in your plan. You own your domain, your website content, your ad accounts and all of your customer data, and you keep ownership of every account we get access to. The automation and AI setup is ours, and it runs for as long as you are a client. If you leave, we export your data to you on request.

Why: matches the FAQ answer (PLAN 3.4) and the new Terms Section 7. "Your growth system" read as client ownership of what the Terms call Tekmadev IP. Inventory row 18.

### 3.2 Service agreement, "booked appointment" line: removed

Old:

> A booked appointment counts when a prospect who wants a service you offer, inside your service area, with real contact details, schedules through the system we built. It does not matter what the appointment is: a sales call, a quote, a consult, a site visit or a service booking all count the same. Spam, duplicates, out-of-area and wrong-service bookings never count.

New: deleted.

Why: it existed only to say what counted toward the guarantee. Inventory row 17.

### 3.3 Service agreement, guarantee line: replaced

Old:

> On plans with the guarantee, the 60-day clock starts the day we go live, not the day you paid. If we miss 30 booked appointments, we keep working at no monthly charge until you hit it. The guarantee needs standard pricing: a discount on the setup or monthly fee means no guarantee.

New:

> We no longer offer a performance guarantee. If your plan already included one when you signed up, you keep it for that engagement on the terms you accepted (Terms, Section 4). We send you a copy of those terms on request.

Why: says only what Terms Section 4 now says for existing clients. No numbers. Inventory row 16. Note the old line also said "no monthly charge" where the Terms said "will not be invoiced for additional Qualified Booking fees"; the Terms governed then and the accepted version still governs.

### 3.4 Webline agreement, build fee

Old: "... launched on your domain. The build fee is paid once at checkout."

New: "... launched on your domain. The build fee is one payment, paid in full by card at checkout."

Why: Webline is one payment, in full (spec section 3). Matches Terms Section 5.

### 3.5 Webline agreement, Webline Care

Old:

> Webline Care, our hosting and maintenance plan, is required while we host your site. It is billed monthly to your card. The amount, and how many days after your purchase billing starts, are shown on the Webline page when you buy and in your Billing page. No contract: cancel anytime and it stops at the end of the month you are in. A month already started is not refunded. We switch your site on once the plan is set up.

New:

> Webline Care, our hosting and maintenance plan, is required for as long as we host your site. It is month to month and billed to your card. The amount, and how many days after your purchase billing starts, are shown on the Webline page when you buy and in your Billing page. You can cancel at any time from your portal or by writing to us, and it stops at the end of the month you are in. A month already started is not refunded. If you cancel, we move the site to hosting in your name when you ask. We switch your site on once the plan is set up.

Why: the one true statement about Webline Care (PLAN 3.6): required while we host the site, month to month, moved to hosting in the client's name on request. "No contract" was untrue (the Terms are the contract). "From your portal or by writing to us" keeps both ways Terms 5A allows ("from the billing page of the client portal or by writing to Tekmadev"), so the summary does not read as if the portal were the only one. Every other fact in the line is kept, including that a started month is not refunded, which is what Terms 5A says. Terms 5A asks for the transfer request within 30 days after the final period; "when you ask" is the summary of that.

### 3.6 Webline agreement, ownership line: duplicate transfer sentence moved

Old:

> You own the site, the design, and the copy the moment it is live, and your domain stays in your name. If you cancel Webline Care, we move the site to a hosting account in your name. We never store your passwords.

New:

> You own the site, the design, and the copy the moment it is live, and your domain stays in your name. We never store your passwords.

Why: the transfer now lives once, in the Webline Care line (3.5), with "when you ask", so the summary does not say it twice in two ways. The ownership sentence is unchanged (inventory row 22).

### 3.7 Webline agreement, pay-later line: removed

Old:

> Pay-in-4 plans cover the build fee and are agreements between you and Afterpay, Klarna, or Affirm. We receive the full build fee at checkout; your instalments are handled by them.

New: deleted.

Why: no payment plan is named, offered or hinted at (spec section 3). Inventory row 20.

### 3.8 Code comment at the top of `config/agreements.ts`

Old:

> Agreements a client accepts in the portal. Each has a version; bumping the version supersedes prior acceptances and re-prompts active clients. ...

New: it now says what the code does. Moving the version does not touch rows already accepted and no code marks older rows superseded; a row for the new version is created the next time provisioning runs for that client (`ensureSupportingRows` in `lib/client-provisioning.ts`); the portal shows the current summary for every open row of a kind, whatever its version; `client_agreements` holds no copy of the text. It also records the 3.5 change and the archive path. Inventory row 26.

## 4. Portal Agreements page (`app/portal/(app)/agreements/page.tsx`, subtitle for Growth System clients)

Old:

> What we deliver, what counts as a booked appointment, and when your guarantee starts. In writing.

New:

> Your agreement sets out, in writing, what we deliver, what you own and how either side can end it.

Why: no guarantee for new clients, and "booked appointment" is not the unit. Grandfathered clients still see their guarantee tracker on the portal home, which renders only when `guarantee_eligible` is true. That machinery was not touched. Inventory row 25. The Webline subtitle is unchanged.

The onboarding checklist step that asks a new client to sign (`welcome.sign_agreement`, migration `20261127000001_retire_guarantee_copy.sql`, for the owner to apply) now says the same thing: "Sets out, in writing, what we deliver, what you own and how either side can end it." An earlier draft said the agreement defines "what counts as a booking", which the agreement no longer does (2.1 and 3.2 above).

## 5. What was not changed, and why

| Term | Where | Why it stays |
|---|---|---|
| Late-payment interest, 1.5% a month or the legal maximum | Terms 5 | Owner decision D5, unchanged. It is a late fee on overdue invoices, not financing. Inventory row 11. |
| Either party ends on 30 days' written notice; 15-day cure | Terms 11 | Kept as is. |
| Webline concept approval and full refund of the build fee | Terms 5A | Kept word for word. |
| Webline Care required while hosted; cancel any time; started period not refunded; transfer within 30 days | Terms 5A | Kept word for word. |
| Webline ownership on payment in full; perpetual licence; domain in Client's name | Terms 5A | Kept word for word. |
| Liability cap and carve-outs | Terms 13 | Kept word for word. |
| Export of Client Data on request; return or destruction within 30 days | Terms 7, 11 | Kept word for word. |
| Updates clause (notice to active Clients, continued use is acceptance) | Terms 19 | Kept. Section 4 now protects grandfathered clients against it. |
| "Your monthly starts about 30 days after setup. Cancel any month. No long-term contract." | Service agreement summary | Client-favourable. The Terms say 30 days' written notice. Left for counsel to align. Inventory row 19. |
| "the moment it is live" | Webline summary | Client-favourable against "on payment in full" in Terms 5A; with no payment plans the fee is always paid before launch. Inventory row 22. |
| Delivery-time wording ("does not commit to a fixed go-live date") | Terms 3, 5A; Webline summary | Phase 4, with owner decisions D1 and D2. Inventory rows 12, 13, 21. |
| "books appointments", "audit call" | Terms 1, 3; Privacy | No Phase 1 change. Descriptive, not a claim. Inventory rows 14, 15. |
| `guarantee_terms` agreement kind | `config/agreements.ts` type | Mirrors a database check constraint in an applied migration; never shown. Inventory row 23. |
| "agency" in "partnership, joint venture, agency, or employment relationship" | Terms 19 | The legal relationship, not a description of Tekmadev. Inventory row 24. |
| Sub-processor and cookie vendor names | Privacy, Cookies, Terms 10 | Required legal disclosure (PIPEDA, Law 25, cookie consent). Inventory extra duty 6. |
| Privacy Policy text and `legalDates.lastUpdated` | Privacy | No privacy change in Phase 1. That date is also the consent-record version. Inventory row 29. |

No refund or consumer term was weakened. The one deliberate change to a client benefit is the guarantee, which is closed only to new engagements and kept for every client who had it.

## 6. The version date, and what moving it does

**Deliberately left pending (owner decision D7).** `business.legalDates.termsLastUpdated` in `config/site.ts` still says `2026-10-06`, and `guaranteeClosedOn` in `config/legal.ts` still says `[RETIREMENT DATE]`, because the go-live day is not decided. The new text is in the working tree, so the branch must not reach production until both are set, together, in one commit, to the go-live day (`termsLastUpdated` as `YYYY-MM-DD`, `guaranteeClosedOn` in long form, the way the page prints "Last updated"). Shipping the text without the date would print "[RETIREMENT DATE]" in Section 4, show "Last updated October 6, 2026" over text that differs from that version, and record every new portal acceptance as version 2026-10-06, the version that carried the guarantee.

A release guard enforces it: `config/legal.ts` throws when `VERCEL_ENV` is `production` and either value is still the placeholder or the old date, so a production build fails and Vercel keeps serving the previous deployment. Previews and local builds are not stopped, so the text can still be reviewed. Delete the guard once both values are set. If the rest of Phase 1 has to ship before D7, ship it without the legal commit (`config/legal.ts`, `config/agreements.ts`, the `legalDates` comment in `config/site.ts`), and know that the live Terms then still carry the old guarantee and pay-later text.

What moving the date changes:

- The Terms of Service "Last updated" date on `/terms`.
- The Cookie Policy "Last updated" date on `/cookies`, although its text did not change, because the Cookie Policy reads the same date (`config/legal.ts`, `cookiePolicy.lastUpdated`). Phase 6 should give the Cookie Policy its own `legalDates.cookiesLastUpdated` before it edits that policy, or a cookie edit will move the Terms version too.
- Both agreement versions: `AGREEMENTS.service_agreement.version` and `AGREEMENTS.webline_agreement.version`. Webline buyers are asked again as well, not only Growth System clients.

What it does not do:

- It does not change any row already accepted, and no code marks older rows superseded.
- It does not re-prompt existing clients by itself. A client is asked again only when provisioning runs for them again (a Stripe checkout webhook, or an admin create or provision). Then a row at the new version is created and the portal lists it under "Needs your acceptance". A client who is never provisioned again is never asked in the portal.
- So the owner should email active clients about the change. Terms 19 says material changes are communicated to active Clients, and continued use after notice is what binds a client who is never re-prompted (owner decision D7).

Also before release:

- Look in the admin for open agreement rows (`sent` or `viewed`) at version 2026-10-06. After release such a client sees the new summary and a link to the new `/terms`, but accepting records version 2026-10-06, the version with the guarantee. Decide whether to void those rows first.
- Confirm the list of grandfathered clients: `guarantee_eligible = true` in `clients`, and the clients whose signed `service_agreement` rows are at 2026-10-06 or earlier. A plan change in the admin no longer clears `guarantee_eligible` (it used to recompute it from the plan, and every plan now says false), so those clients keep it unless staff switch it off by hand.
- Switch off the pay-later payment methods in the Stripe dashboard, so "by card" in Terms 5 is true at checkout as well as in code.

The comment above `termsLastUpdated` in `config/site.ts` was already rewritten in this release: it no longer calls the text "the owner's guarantee terms", it names the archive, and it points to the release guard.

## 7. Questions for counsel

1. Section 4 grandfather clause: is it enough to keep the guarantee for clients who had it, given the Updates clause in Section 19? Should "unless its Order Form states one in writing" be added?
2. Section 4 last paragraph: is the clarification of the "Section 19" reference acceptable as a correction of an obvious error, or should grandfathered clients be told separately?
3. Section 7 new ownership paragraph: does "the content of its website" sit well with Tekmadev IP (templates and tools embedded in a site) and with Section 5A's ownership on payment in full? And do the campaigns, audiences and other configurations Tekmadev builds inside the Client's advertising accounts belong to the Client with the account, or are they "configurations developed in the course of an engagement" that Tekmadev IP keeps? The new paragraph gives the Client its advertising accounts and keeps embedded Tekmadev IP for Tekmadev, which leaves that line to counsel. Also confirm the added export of website content on termination.
4. Data export: the FAQ says "we export your data to you on request"; Terms 7 adds "at the Client's cost where applicable". Drop the cost words if the owner never charges for it.
5. Summary and Terms mismatches, all client-favourable in the summary: "Cancel any month" against 30 days' written notice; "the moment it is live" against "on payment in full"; "when you ask" against a request within 30 days after the final period.
6. Late-payment interest (D5): keep, or replace with a flat late fee.
7. Older Terms versions (before 2026-10-06) with "Qualified Booked Call" and, for a few months in mid 2026, a refund remedy in Section 5: Section 4 now carries over every term, condition, remedy and exclusion of the accepted version wherever it appears (including its Fees section), and names both defined terms. Confirm that covers them, and that naming the 2026-10-06 version by its label, not a publication date, is right given that it went live on 2026-10-07 or later.

## 8. Phase 4: the included Review Magnet in Section 5A

Written 2026-11-29 on branch `release/3.5` (Phase 4, `docs/3.5/PHASE4_PLAN.md` 4.8). One change to the Terms of Service, for counsel to review with the rest of this file.

### 8.1 Section 5A, the Webline package: one Review Magnet added

`config/legal.ts`, Section 5A, the first Webline paragraph, end of the "the package includes" list.

Old:

> ...launch on the Client's domain with SSL; a walkthrough video; and 30 days of post-launch fixes limited to defects and minor content edits.

New:

> ...launch on the Client's domain with SSL; a walkthrough video; one Review Magnet, a custom-branded review stand with a tap chip and a QR code that opens the Client's Google review page, made with the Client's business name and shipped to one address in Canada or the United States; and 30 days of post-launch fixes limited to defects and minor content edits.

Reason: spec 3.5 section 5 includes one Review Magnet with every Webline purchase. From Phase 4 the site says so on `/webline` (the buy card, "What you get" and the FAQ), on the homepage Webline card, in `llms.txt` and in the Webline Stripe product description (`config/products.ts`). The Terms define what the package includes, so they now list it too, in the same words the product page uses.

What did not change:

- Nothing else in the legal text. `termsLastUpdated` in `config/site.ts` does not move for this: the whole 3.5 Terms version is dated by owner decision D7 (section 6 above), and the release guard in `config/legal.ts` stays.
- The Webline Agreement summary in `config/agreements.ts` (the portal's acceptance screen) does not list the magnet today. Left as it is, for counsel (question 2 below).

### 8.2 Questions for counsel (Phase 4)

1. The design-approval refund (Section 5A): if a buyer takes the full refund before approving the concept, what happens to a Review Magnet that is already made or shipped? Options: make it only after the concept is approved (the owner's decision, see the owner checklist), or let the buyer keep it. The Terms should say which.
2. Should the Webline Agreement summary in `config/agreements.ts` list the included Review Magnet as well? Changing it changes the text a Webline buyer accepts in the portal.
