# Phase 2 map, area d: portal and tiers

Status: COMPLETE (read only). Branch release/3.5, 2026-11-27. Every file:line below was confirmed with `rg -n`.
Scope: `config/pricing.ts`, `config/products.ts` and their importers, the admin plan pickers and the admin API
`planOptions`, provisioning guarantee fields, the portal (layout nav, plans, billing, home, onboarding,
agreements), `config/agreements.ts`, and every hardcoded plan-id list (code and migrations).

Neighbouring maps: a-purchase.md (checkout), b-webhook-provisioning.md (webhook), c-admin-sync.md (admin
pricing + Stripe sync). Where this map touches their files it only names the portal/tier consequence.

---

## 1. The two config sources

### config/pricing.ts (tiers = subscription plans; prices live in DB table `plans`)

| Line | Symbol | Notes |
|---|---|---|
| 10 | `export type TierId = "convert" \| "grow" \| "lets-talk"` | id `lets-talk` must stay (spec 5). |
| 11 | `export type PaidTierId = "convert" \| "grow"` | No importer anywhere (rg). Dead; safe to keep or drop. |
| 13-41 | `export type TierMeta` | `guarantee: boolean` at L28 (comment L19-27). `missing?` L32, `install?` L39, `cta` L40. |
| 47 | `export const INSTALL_NAME = "Build & Install"` | Display name of the one-time fee. |
| 54-57 | `export const PROMO = { active, text }` | Banner on /start and portal Plans. |
| 59-139 | `export const tierMeta: TierMeta[]` | convert L60-93 (`guarantee: false` L65), grow L94-122 (L101), lets-talk L123-138 (`name: "Let's Talk"` L125, `guarantee: false` L128, `cta: contact /#book` L137). |
| 141 | `export function getTierMeta(id: string): TierMeta \| undefined` | |

### config/products.ts (one-time products; prices live in DB table `products`)

| Line | Symbol | Notes |
|---|---|---|
| 19-21 | header comment | "A product id doubles as a `clients.plan_id`". This is THE assumption every new product breaks (see 7). |
| 26 | `export type ProductId = "webline"` | Must grow. |
| 28-81 | `export type ProductMeta` | `guarantee: false` L44-45 (no reader anywhere, rg `\.guarantee`), `onboarding.kickoffCall` L48 (no reader anywhere), `onboarding.targetLiveDays` L50 (read by provisioning L214), `care?` L62-80 (one level only: one `name`, one `includes`, one `defaultMonthlyAmount`, one `taskKey`). |
| 83-128 | `export const productMeta: ProductMeta[]` | webline only. `care.taskKey: "webline.welcome.care_plan"` L123. |
| 130 | `export function getProductMeta(id: string \| null \| undefined): ProductMeta \| undefined` | |
| 135 | `export function isProductPlan(id: string \| null \| undefined): boolean` | `Boolean(getProductMeta(id))`. Means "this plan id is a product", which today also means "website, no bookings, care plan". |
| 140 | `export function offerName(id: string \| null \| undefined): string \| null` | tierMeta name, else product name. Imports tierMeta from pricing (L23). |

---

## 2. Every importer (rg, excluding docs)

### pricing.ts symbols

| File:line | Uses | Reads/writes |
|---|---|---|
| `lib/pricing-data.ts:2,36` | `tierMeta`, `TierMeta` | `getDisplayTiers()` merges tierMeta with `plans(id,currency,setup_amount,monthly_amount)`; a tier with no `plans` row gets `monthlyAmount: null` (renders "Custom"). |
| `lib/admin-api/pricing/view.ts:2,17,54,56,90,91` | `tierMeta`, `TierId`, `isPlanId` | `PLAN_IDS = new Set(tierMeta ids)` L54; `isPlanId` L56 (used by `pricing/write.ts:70`); L91 `name: row.name \|\| tierMeta name` (DB `plans.name` WINS). |
| `lib/checkout.ts:2,112` | `getTierMeta` | tier checkout (area a). |
| `lib/admin-api/clients/core/labels.ts:1,111` | `tierMeta` | `planOptions` (API `GET /meta`). Reads `t.guarantee`. |
| `lib/admin-api/clients/core/load.ts:1,234` | `getTierMeta` | subscription display name. |
| `lib/client-provisioning.ts:3,120` | `getTierMeta` | ONLY for guarantee fields L160-161, L181-182. |
| `lib/admin-api/coupons/scopes.ts:1,62-81` | `INSTALL_NAME` | labels. |
| `app/llms.txt/route.ts:3,63` | `INSTALL_NAME` | text. |
| `app/start/page.tsx:7,12,23` | `INSTALL_NAME` | deal text; `getDisplayTiers()` L50. |
| `components/sections/PricingTiers.tsx:8,104-107,205-215,236-238` | `INSTALL_NAME`, `PROMO` | /start cards; L236-238 comment names `tier.guarantee`. Renders `tier.install` L212-219 and `tier.missing` L263-269. |
| `app/portal/(app)/billing/page.tsx:2,48` | `getTierMeta` | Plan panel name L179-181. |
| `app/portal/(app)/page.tsx:4,47` | `getTierMeta` | planLabel L49, plan blurb L155-157 (`tier.id !== "convert"`). |
| `app/portal/(app)/plans/page.tsx:7,53` | `PROMO` | lead Plans page. |
| `app/admin/(dashboard)/clients/new/page.tsx:5,126-131` | `tierMeta` | plan `<select>`; L129 prints `" (guarantee)"` when `t.guarantee`. |
| `components/admin/clients/AccountForm.tsx:1,56` | `tierMeta` | plan `<select>` on the client page. |
| `config/products.ts:23,142` | `tierMeta` | `offerName`. |

### products.ts symbols

| File:line | Uses | Assumption it carries |
|---|---|---|
| `app/portal/(app)/layout.tsx:4,38` | `isProductPlan` | `bookedCalls: !isProductPlan(client.plan_id)` hides "Bookings" for every product. |
| `app/portal/(app)/onboarding/page.tsx:4,18,39` | `isProductPlan` | empty state "Your website is live" for every product. |
| `app/portal/(app)/agreements/page.tsx:3,25-27` | `isProductPlan` | subtitle "What we build... when it goes live" for every product. |
| `app/portal/(app)/actions.ts:46,572` | `isProductPlan` | `startCheckoutAction` (L562): `product ? offer : undefined`; any product id posted as `offer` becomes a product checkout. Gate L565: only `status === "lead"` may buy. |
| `app/portal/(app)/actions.ts:630` | `getProductMeta` | `startCarePlanAction()` (L627, no formData): one care level from `client.plan_id`. |
| `app/portal/(app)/billing/page.tsx:3,47` | `getProductMeta` | product branch: care panel L89-155, Purchase panel L158-177, upsell L232-234. |
| `app/portal/(app)/page.tsx:5,48` | `getProductMeta` | welcome notice L66-68, done banner L81, "Your {product}" panel L151-154. All website copy. |
| `app/portal/(app)/plans/page.tsx:8,42` | `WEBLINE_ID` (config/webline) | hardcodes Webline as the only product card (L122-175). |
| `lib/client-provisioning.ts:4,122,211,214,274` | `getProductMeta` | `hasKickoff = !product` L211, `liveDays` L214, Webline welcome email only `product?.id === "webline"` L274. |
| `lib/client-ops.ts:1,47,77` | `getProductMeta` | `missingCarePlan()` L46, `goLiveClient()` L74: care gate for any product with `care`. |
| `lib/admin-api/clients/core/labels.ts:2,112` | `productMeta` | every product becomes a `planOptions` entry, `kind: "product"`, `guarantee: false`, `needsCarePlan: Boolean(p.care)`. |
| `lib/admin-api/clients/core/load.ts:2,220,233,248` | `getProductMeta`, `offerName` | `careRequired` L220, care name L233, order productName L248. |
| `lib/admin-api/clients/core/serialize.ts:1,115` / `list.ts:2,159` / `search.ts:2,248` / `lib/clients-data.ts:2,412` | `offerName` | display only. |
| `app/admin/(dashboard)/clients/new/page.tsx:6,134-138` | `productMeta` | every product listed as "(one-time, website only)". |
| `components/admin/clients/AccountForm.tsx:2,63` | `productMeta` | every product listed as a plan. |
| `app/admin/(dashboard)/clients/[id]/page.tsx:21,25,113,169` | `offerName`, `getProductMeta` | care banner text. |
| `app/admin/(dashboard)/clients/page.tsx:14,141,188` / `subscriptions/page.tsx:4,27` | `offerName` | display. |
| `lib/admin-api/billing/index.ts:2,212,279,297` | `offerName`, `getProductMeta` | L279 hardcoded fallback `getProductMeta("webline")?.care?.name ?? "Webline Care"`. |
| `lib/admin-api/coupons/scopes.ts:2,17,41,50,67` | `getProductMeta` | `COUPON_SCOPES = [..., "webline", "webline_care", ...]` L17, `isOneTime` L41 hardcode webline (area c). |
| `lib/coupon-scopes.ts:1,50-60` | `productMeta` | loops all products: `product:<id>` and `care:<id>` scopes (area c). |
| `lib/admin-api/testMode/index.ts:4,131-139` / `lib/test-mode-data.ts:2,32,102` | `productMeta` | loops all products for sandbox catalog (area c). |
| `lib/admin-api/pricing/view.ts:3,69,104,108,114,133` / `write.ts:3,185` / `app/admin/(dashboard)/pricing/page.tsx:4,84` / `actions.ts:9,98` / `app/api/admin/v1/pricing/products/[id]/route.ts:2,22` | product pricing admin (area c). `readProducts` L66-70 filters `products` rows to ids in productMeta. |
| `lib/products-data.ts:2,35,70,94` / `lib/product-sync.ts:2,17,28,77` / `lib/checkout.ts:3,173,272` / `app/api/checkout/route.ts:3,42` / `app/api/webhooks/stripe/route.ts:8,107,199,214,749` | purchase, sync, webhook (areas a, b, c). |
| `components/webline/Sections.tsx:7,172` | `getProductMeta("webline")?.care?.includes` | public Webline page care list. |

---

## 3. Hardcoded plan-id lists (code and migrations)

| Where | What | New product must be added? |
|---|---|---|
| `config/pricing.ts:10` | `TierId` union | no (tiers unchanged) |
| `config/products.ts:26` | `ProductId = "webline"` | yes: Pilot, Review Magnet, and Webline Plus if it is modelled as a product row |
| `lib/admin-api/clients/core/enums.ts:28` | `PLAN_IDS = ["convert", "grow", "lets-talk", "webline"] as const` (`AppPlanId` L29) | yes for Pilot (it is a `clients.plan_id`). NO for Review Magnet and Webline Plus (never a plan id). See trap T3. |
| `lib/admin-api/clients/core/serialize.ts:84` | `planIdOf()` returns null for any id not in `PLAN_IDS` | consequence of the line above |
| `lib/admin-api/clients/core/serialize.ts:313` | template `plans` silently drops ids not in `PLAN_IDS` | consequence |
| `lib/admin-api/clients/core/writes.ts:184,285,659-660,694` | create/update/template writes reject ids not in `PLAN_IDS` | consequence |
| `lib/admin-api/pricing/view.ts:54` | `PLAN_IDS` (tiers only) for the `plans` table | no |
| `lib/admin-api/coupons/scopes.ts:17,41,67` | `"webline"`, `"webline_care"` scopes | area c decides |
| `lib/client-provisioning.ts:274` | `product?.id === "webline"` for the purchase welcome email | Pilot needs its own branch or none |
| `lib/admin-api/billing/index.ts:279` | fallback care name "Webline Care" | Webline Plus needs a real lookup |
| `app/portal/(app)/plans/page.tsx:42` | `getDisplayProduct(WEBLINE_ID)` only | see 6.4 |
| `app/admin/(dashboard)/clients/templates/page.tsx:107` | placeholder `"grow, lets-talk"` (free-text field, `actions.ts:515` splits it) | no validation in the web admin, so a typo id is stored |
| `supabase/migrations/20260910000001_client_portal_schema.sql:544-625` | seed templates; `{grow,lets-talk}` at L569, L572, L593-597, L605 | applied, do not edit |
| `supabase/migrations/20260912000001_webline_products_orders.sql:120-143` | scopes 20 growth keys to `'{convert,grow,lets-talk}'` | applied, do not edit |
| `supabase/migrations/20260912000001_webline_products_orders.sql:146-170`, `20260915000001_webline_care_plan.sql:66-72` | `'{webline}'` templates | pattern to copy |

Templates still universal (`plan_ids = '{}'`, so they land on EVERY plan id, including any new one) after those
migrations: `intake.business_profile`, `intake.brand_assets`, `intake.access_domain`, `build.website`,
`review.website`, `go_live.publish`. Filter: `lib/onboarding-data.ts:357-359`
`t.plan_ids.length === 0 || (input.plan_id ? t.plan_ids.includes(input.plan_id) : false)` inside
`createOnboardingRun(input: { client_id; plan_id; kind?; created_by?; target_live_date? })` (L332).
Note: templates are editable in Admin (templates page and `PATCH` via writes.ts:694), so the live DB may differ from
the migrations. Any new migration must be guarded (`where key = ... and plan_ids = '{}'`), never a blind overwrite.

---

## 4. Guarantee: the only readers of `TierMeta.guarantee`

1. `lib/client-provisioning.ts:120` `const tier = input.plan_id ? getTierMeta(input.plan_id) : undefined;`
   - L160-161 (new client): `guarantee_eligible: tier?.guarantee ?? false`, `guarantee_status: tier?.guarantee ? "not_started" : "not_eligible"`.
   - L179-183 (existing client that had no plan): same two expressions into `patch`.
2. `lib/admin-api/clients/core/labels.ts:111` `guarantee: t.guarantee` in `planOptions` (`PlanOption` type L107 keeps `guarantee: boolean`; served at `clientsMeta().planOptions` L190 = GET /meta).
3. `app/admin/(dashboard)/clients/new/page.tsx:129` `{t.guarantee ? " (guarantee)" : ""}` (help text L123).
4. Comment only: `components/sections/PricingTiers.tsx:236-238`, `config/pricing.ts:19-27`.

DB facts that matter: `clients.guarantee_eligible boolean not null default false` but
`clients.guarantee_status ... default 'not_started'` (`20260910000001_client_portal_schema.sql:56,61`). So a
client inserted without an explicit status reads "not_started" while not eligible. Provisioning MUST keep writing
`"not_eligible"` explicitly. The lead signup path already does (`lib/lead-accounts.ts:101-102`).
Admin plan changes already leave eligibility alone (`writes.ts:226-229`, `writes.ts:332-337`).
Existing eligible clients keep their tracker from `clients.guarantee_eligible` (portal home L46 `guaranteeSummary`,
billing L197, calls page L19), never from TierMeta.

---

## 5. The four asks: what must change

### 5.1 lets-talk displays as "Scale", id unchanged

- `config/pricing.ts:125` `name: "Let's Talk"` -> `"Scale"`. Blurb L126-127 and features L130-135 to spec 5
  ("Custom software, integrations and AI agents. Multi-location is one case of it"; PLAN.md row 64 has the
  proposed blurb). Keep `cta: contact` (never priced).
- Everything reading `tierMeta[].name` follows for free: `offerName` (products.ts:142), `planOptions`
  (labels.ts:111), both admin plan selects, portal plans/billing/home, `PricingTiers`, `load.ts:234`,
  admin search (`search.ts:248`, its normaliser handles "scale").
- DB: `lib/admin-api/pricing/view.ts:91` shows `plans.name` before tierMeta. If a `plans` row with id
  `lets-talk` exists, its `name` still says "Let's Talk" (PLAN.md L499). The `plans` table has no create
  migration in the repo, so this cannot be confirmed read-only. Either a guarded migration
  `update public.plans set name = 'Scale' where id = 'lets-talk' and name <> 'Scale';` or an owner-checklist line.
- Hardcoded strings: `app/admin/(dashboard)/clients/new/page.tsx:77` ("For Let's Talk deals"),
  comments `app/portal/(app)/page.tsx:150`, `lib/admin-api/pricing/view.ts:58`,
  `supabase/migrations/20261127000001_retire_guarantee_copy.sql:8` (applied/committed comment, leave).
  Docs: `docs/mobile-admin/PROMPT.md:22,411` (PLAN.md rows 45, 48) plus the change log (feedback rule: every
  admin edit ends with an admin-app prompt).
- Do NOT touch: `TierId` L10, template `plan_ids` arrays, `PLAN_IDS` enums.ts:28, Stripe metadata `tier`.

### 5.2 TierMeta has no guarantee field; new clients still never eligible; API keeps `guarantee`

1. `config/pricing.ts`: delete L19-28 (`guarantee` + comment) and `guarantee: false` at L65, L101, L128.
2. `lib/client-provisioning.ts`:
   - L160-161 -> literal `guarantee_eligible: false, guarantee_status: "not_eligible"` (same as lead-accounts.ts:101-102).
   - L179-183: drop the two guarantee lines and only set `plan_id`. Today they write false/not_eligible, which
     would strip a no-plan client an admin had marked eligible; not touching them matches writes.ts:226.
   - L3 `getTierMeta` import and L120 `tier` become unused; remove both (lint).
3. `lib/admin-api/clients/core/labels.ts:111` -> `guarantee: false` literal. Keep `PlanOption.guarantee: boolean`
   (L107) so the GET /meta contract is unchanged for the mobile app.
4. `app/admin/(dashboard)/clients/new/page.tsx:129` delete the suffix; reword help L123.
5. `components/sections/PricingTiers.tsx:236-238` comment.
6. Optional cleanup: `ProductMeta.guarantee: false` (products.ts:44-45, L99) has no reader; drop it with the same
   reasoning. `DisplayProduct = Omit<ProductMeta,"currency">` (products-data.ts:35) is unaffected.
7. `tsc` will flag any missed reader, since `t.guarantee` no longer exists on `TierMeta`.

### 5.3 A Pilot client gets a sensible portal

Pilot = `clients.plan_id = "pilot"` (it provisions an account with its own onboarding). Today every product-plan
branch in the portal assumes "website + care". What has to change:

- Classification: replace the bare `isProductPlan()` gates with metadata. Suggested fields on `ProductMeta`:
  `role: "plan" | "addon" | "care_level"` (who becomes `clients.plan_id`), `portal: { bookings: boolean; kind: "website" | "pilot" }`,
  optional `care`. Then:
  - `app/portal/(app)/layout.tsx:38` -> `bookedCalls: product ? product.portal.bookings : true`. Pilot: TRUE
    (the run's output is bookings from existing leads; the Bookings page and `call_events` are the proof the
    Convert/Grow pitch at day 21 rests on).
  - Nav for Pilot (`components/portal/PortalShell.tsx:48-61`, filter L115-119): Home, Onboarding, Your business,
    Access, Files, Approvals (follow-up scripts can be approved, `approval_kind` `follow_up_sequence` exists in the
    DB check), Agreements, Bookings, Billing, Team, Settings. `/plans` stays hidden for non-leads (L117).
    No PortalShell change needed beyond the `features.bookedCalls` input.
- Copy that is website-only today and wrong for Pilot (branch on `product.portal.kind`):
  - `app/portal/(app)/page.tsx:66-68` welcome ("We start designing"), L81 ("Your website is live"),
    L151-154 ("one-time build... plug straight into this site"). Pilot: "Your 21-day run" panel and the
    credit line ("what you paid is credited toward setup if you move to Convert or Grow").
  - `app/portal/(app)/onboarding/page.tsx:39` empty state.
  - `app/portal/(app)/agreements/page.tsx:25-27` subtitle.
  - `app/portal/(app)/billing/page.tsx:73` subtitle ("hosting and care plan"), L232-234 upsell (Webline wording).
    The care panel L89 is skipped automatically (no `care`). L168 "None. One-time purchase." is correct.
  - `lib/client-provisioning.ts:301-303` welcome notification: binary kickoff/website text keyed on
    `hasKickoff` (L211, L221 = a task with key `welcome.book_kickoff`). A Pilot checklist without that exact key
    gets "We start designing...". Either give Pilot a `welcome.book_kickoff`-keyed task (keys are unique,
    so it would have to be the shared template with `plan_ids` widened) or make the text product-driven.
  - `lib/client-provisioning.ts:274` welcome email is Webline only; Pilot gets only the first-sign-in fallback
    unless a pilot email is added (lib/mail, transactional-email rules).
- Checklist (new migration, `on conflict (key) do nothing`, pattern `20260912000001:146-170`):
  - Scope the universal website templates away from Pilot, guarded:
    `update onboarding_task_templates set plan_ids = '{convert,grow,lets-talk,webline}' where plan_ids = '{}' and key in ('build.website','review.website','go_live.publish','intake.access_domain')`
    (decide `intake.brand_assets`). Side effect: a client created with "No plan yet" stops getting these four
    (today they are the only tasks such a client gets besides intake). Owner decision.
  - Keep universal `intake.business_profile` (provisioning L224-227 auto-completes it from a lead's intake).
  - Add `pilot.*` rows, e.g. `pilot.welcome.sign_agreement` (esign, payload `{"agreement_kind":"pilot_agreement"}`),
    kickoff call, `pilot.intake.lead_list` (upload; `client_assets.kind` check allows only
    logo/photo/brand_guide/document/video/other, so use `document`), access grants for wherever the leads live
    (provider keys in `lib/access-providers.ts`), internal run tasks, and a day-21 readout call. No due dates or
    day counts in client-facing descriptions (owner rule), `due_offset_days` is internal.
- Agreement: `config/agreements.ts:38` `AGREEMENTS: Record<"service_agreement" | "webline_agreement", ...>`
  must gain a `pilot_agreement` key. The portal finds the summary by `kind` (`agreements/page.tsx:34`), so it needs
  a distinct kind. `AgreementKind` (L21) and the DB check
  `client_agreements.kind in ('service_agreement','order_form','guarantee_terms','dpa','other')`
  (`20260910000001_client_portal_schema.sql:390-391`) both need a new value (migration), or Pilot uses the unused
  `other`. This is legal text: separate commit, owner and counsel review (spec Phase 1 item 8), plus a Terms
  section for Pilot (credit, 21 days, refund terms).
- `ProductMeta.onboarding.targetLiveDays` drives `target_live_date` (provisioning L214-219). Internal only.
- No guarantee: provisioning already writes not_eligible (5.2).
- Upgrade path (credit toward setup) is where the current model breaks hardest, see trap T5.

### 5.4 A Review Magnet buyer gets no portal account at all

- The account is created by `provisionClient()` from `handleOrderSession()` in
  `app/api/webhooks/stripe/route.ts:76-97` for EVERY paid one-time order, `plan_id: productId` (area b). A
  metadata flag (e.g. `role: "addon"` or `provisionsAccount: false`) must short-circuit it. If the checkout carried
  a `client_reference_id` (an existing client buying an extra magnet), link the order (`orders.client_id`)
  without calling provisioning: provisioning on an existing client with no active run would create a NEW
  onboarding run for its old plan (L212-233) and send a welcome notification (L266-305).
- Keep Review Magnet out of every plan list: `labels.ts:112` (`planOptions`), `clients/new/page.tsx:134`,
  `AccountForm.tsx:63`, `enums.ts:28 PLAN_IDS`. Filter `productMeta` by role in each, or export a
  `planProducts` helper from config/products.ts and use it everywhere a plan picker iterates.
- `isProductPlan("review-magnet")` would return true; any caller that treats that as "this client's plan" is
  wrong for it. After the change, `isProductPlan` should mean "a product that can be a plan" (role === "plan").
- `startCheckoutAction` (`actions.ts:572`) would accept `offer=review-magnet` from a lead (form field is not
  allow-listed). Allow-list offers there.
- Physical and quantity (area a/b own the checkout; consequences here): checkout line items hardcode
  `quantity: 1` (`lib/checkout.ts:199`); `orders` has no quantity, shipping or fulfilment columns
  (`20260912000001:53-...`). The admin sees a portal-less order only in `/admin/subscriptions`
  (`subscriptions/page.tsx:27`, webhook notify URL fallback route.ts:118). Branding inputs (business name, Google
  review link, logo) must be collected at checkout (`custom_fields`) or by email, because there is no portal.
- Included magnets (1 with Webline, 2 with Convert and Grow): these clients DO have a portal. Add a client
  checklist task per plan (confirm shipping address and review link) and an internal "ship Review Magnet" task,
  scoped `{webline}` and `{convert,grow}`. This is the clean place to record entitlement without a second
  checkout.

### 5.5 Webline Plus (care level) in the portal

- Today one care level per product: `ProductMeta.care` (products.ts:62-80), DB `products.monthly_amount` +
  `stripe_monthly_price_id` (+ test twins) (`20260915000001:17-23`, `20260918000002:14-18`),
  `subscriptions.kind in ('plan','care')` + `product_id` (`20260915000001:40-43`).
- Portal consumers of "the" care level: billing page L55-56 (`getCareSubscriptionForClient(client.id)` =
  latest `subscriptions` row `kind='care'`, `lib/clients-data.ts:284-294`; `getDisplayProduct(product.id)`),
  panel title L91, text L106 ("Hosting and maintenance"), includes L108, terms L131, button L145
  (`startCarePlanAction`, takes no level). `startCarePlanAction` (`actions.ts:627-681`) -> `prepareCarePlan`
  (`lib/checkout.ts:271`, metadata `{kind:"care", product, client_id, order_id}` L288-293, one `monthlyPriceId`).
  Webhook `careColumns()` (route.ts:195-202) stores `product_id` only if it is in productMeta; `handleCareSession`
  completes `meta.care.taskKey` (route.ts:263).
- Two viable models (architect's call; consequences for this area):
  - A: `webline-plus` as its own `products` row with `role: "care_level"`, `parent: "webline"`
    (`amount` = $497 setup, `monthly_amount` = $297). Reuses product sync and admin pricing unchanged; the
    subscription's `product_id` records the level. Must be excluded from plan lists (as Review Magnet) and from
    `isProductPlan`. Portal billing then picks name/includes from the care subscription's `product_id`, not from
    `client.plan_id`; `startCarePlanAction` needs a `level` form field (allow-listed to the parent's levels);
    `careColumns` keeps working because the id is in productMeta; `handleCareSession` must complete the parent's
    `taskKey` (look up parent) or both levels share `taskKey`.
  - B: a second level inside `ProductMeta.care` plus new `products` columns (plus_monthly_amount,
    plus_setup_amount, 4+4 Stripe id columns). Wider table, custom sync path (area c).
- Either way: `missingCarePlan()` (client-ops.ts:46) and `careIsSetUp()` stay level-agnostic (any care sub
  satisfies go-live), which is correct. `lib/admin-api/billing/index.ts:279` fallback must resolve the real level
  name. A Webline Care client moving to Plus cannot do it in the portal today: Plans is lead-only (plans/page.tsx:26-40)
  and the Stripe customer portal config (cancel at period end) is not set for plan switching. Needs an owner
  decision: "email us" (current copy) or a portal upgrade action.
- Public Webline page reads `getProductMeta("webline")?.care?.includes` (`components/webline/Sections.tsx:172`):
  Plus shows "as a line inside Webline" (spec 5), so Sections needs the Plus line too (area: public pages).

---

## 6. Other portal facts the architect needs

6.1 `requireClient()` gives `{ client, member, memberships, email }`; layout counts (layout.tsx:16-28) read
`onboarding_tasks`, `client_approvals`, `client_agreements`, in-app notifications. No plan gating there.

6.2 `/calls` is reachable by URL even when the nav hides it (`calls/page.tsx` does not check the plan).

6.3 `ProductMeta.onboarding.kickoffCall` is never read; `hasKickoff` comes from task keys (provisioning L211, L221).

6.4 Portal Plans (lead only) shows tiers + exactly Webline (plans/page.tsx:42, L122-175, Webline copy and
`webline.stack.items` from config/webline). Spec: Pilot is `/start` only, so leave it out unless the owner says
otherwise; Review Magnet could be an add-on card later but needs no portal.

6.5 `getDisplayTiers()` returns ALL tierMeta, so `/start` and portal Plans render whatever is in tierMeta. Pilot
on `/start` must come from products (`getDisplayProduct("pilot")`) because it is not a tier.

6.6 `TierMeta.missing` (pricing.ts:32) is rendered on `/start` only (PricingTiers.tsx:263-269). Spec Phase 2.1:
Convert's missing list must still make sense after Grow's new scope (Convert lacks: search work, ads, landing
pages). Convert `install` L89 and features L75 say Convert includes "Your website, built to be found on Google
and AI search"; spec 5 notes say Convert includes the website and 2 Review Magnets, and "monthly Google and AI
search work" is Grow. Keep "website" in Convert, move ongoing search work to Grow only.

---

## Risks and traps

- T1. `plans.name` beats tierMeta in the admin pricing view (view.ts:91). Renaming in code alone leaves "Let's
  Talk" in Admin, Pricing if a `lets-talk` row exists. No create-table migration for `plans` in the repo.
- T2. `clients.guarantee_status` defaults to `'not_started'`. Removing the explicit `"not_eligible"` write from
  provisioning (instead of replacing it with a literal) makes every new client look like a guarantee in waiting
  to any code that reads status without eligibility.
- T3. `PLAN_IDS` (enums.ts:28) is the admin API allow-list. A Pilot client whose id is missing from it reads as
  `planId: null` over the API (serialize.ts:84), cannot be created or edited by the mobile app (writes.ts:184,285),
  and editing a `{pilot}` template from the app silently strips `pilot` from `plan_ids` (serialize.ts:313 drops it,
  writes.ts:694 writes what the app sends back). Adding Review Magnet or Webline Plus to it would be wrong the
  other way (they would become pickable plans). Also update `docs/mobile-admin/PROMPT.md` (planOptions list).
- T4. Universal templates (`plan_ids = '{}'`) attach website tasks to every new plan id, Pilot included.
  Scoping them changes what a "No plan yet" client gets. The live DB may have admin edits; guard the update.
- T5. Pilot to Convert/Grow does not work today. `provisionClient` only sets `plan_id` when the client had none
  (L179), so the client stays `plan_id = "pilot"`; if the Pilot run is still open no new run is created
  (L212-213, `getActiveOnboarding`); `createOnboardingRun` supports `kind: "upgrade"` (DB check
  `client_onboardings.kind in ('initial','upgrade','reonboarding')`) but nothing uses it. Portal checkout is
  lead-only (actions.ts:565). The setup credit must be applied at checkout (coupon scoped `growth_setup` for the
  Pilot amount, or a `discounts` line) and is a Stripe/checkout question (area a). The same gap already exists
  for Webline to Convert, and the portal copy promises it ("If you upgrade your plan, a new checklist appears
  here", onboarding/page.tsx:39).
- T6. Review Magnet through the existing webhook path creates a client, an owner member, a Supabase invite and an
  onboarding run (route.ts:80). For an existing client buying one, it can open a new run for their old plan.
- T7. `isProductPlan()` is overloaded (product, website, no bookings, care). Every new product inherits all four
  meanings unless the gates move to explicit metadata. Grep list in section 2.
- T8. `startCheckoutAction` and `startCarePlanAction` take ids from form data / plan id; the offer field is not
  allow-listed (`actions.ts:567` reads it, L572 classifies it). New products become buyable from the portal as soon as they enter
  productMeta.
- T9. `config/agreements.ts` is legal text. The `AgreementKind` union, the `AGREEMENTS` key type, and the DB check
  constraint must change together, and the change needs owner and counsel review.
- T10. Welcome notification and welcome email are hardwired to two shapes (growth with kickoff, Webline website)
  at provisioning L274 and L301-303.
- T11. Never state build or run durations in client copy (owner rule). "21-day run" is the product's stated length
  (spec 5), but checklist descriptions must not promise per-step days.
- T12. Webline Plus as a product row (model A) appears automatically in coupons, test mode, pricing admin and
  plan pickers (all loop `productMeta`), which is good for pricing and wrong for plan pickers.

---

## How to add a product here, step by step (portal and tier side)

1. `config/products.ts`: add the id to `ProductId` (L26). Add a `ProductMeta` entry with the new discriminator
   (`role: "plan" | "addon" | "care_level"`, `portal: { bookings, kind }`, `care?`). Export helpers
   `planProducts` (role plan) and keep `isProductPlan` meaning role plan only. `offerName` needs no change.
2. If it becomes a `clients.plan_id` (Pilot): add to `PLAN_IDS` (`lib/admin-api/clients/core/enums.ts:28`).
   Otherwise (Review Magnet, Webline Plus) do not.
3. Plan pickers: `labels.ts:112`, `app/admin/(dashboard)/clients/new/page.tsx:134-138` (its label says
   "website only", make it per product), `components/admin/clients/AccountForm.tsx:63`: iterate `planProducts`.
4. Portal gates: `app/portal/(app)/layout.tsx:38` from `portal.bookings`; product copy in
   `app/portal/(app)/page.tsx:66-68,81,151-154`, `onboarding/page.tsx:39`, `agreements/page.tsx:25-27`,
   `billing/page.tsx:73,106,131,232-234` from `portal.kind` or per-product strings in config.
5. Portal actions: allow-list `offer` in `startCheckoutAction` (`actions.ts:567-572`); give `startCarePlanAction`
   (L627) a level if care levels exist.
6. Provisioning (`lib/client-provisioning.ts`): guarantee literals (5.2); skip entirely for `role !== "plan"`
   (the webhook should not call it, area b); welcome text L301-303 and email L274 per product.
7. Migration (new file, never edit applied ones): `products` seed row (`insert ... on conflict (id) do nothing`,
   pattern `20260912000001:46-48`; extra columns if model B); `onboarding_task_templates` rows for the new plan id
   (`on conflict (key) do nothing`); guarded re-scoping of universal templates; `client_agreements.kind` check if a
   new agreement kind is added; for Scale, guarded `plans.name` update.
8. `config/agreements.ts`: new definition + kind (legal review, separate commit).
9. Admin API/mobile: `planOptions` keeps `guarantee: false`; update `docs/mobile-admin/PROMPT.md` and its change log
   and write the ready-to-paste admin-app prompt (new plan id, Scale display name, Review Magnet orders).
10. Verify: `tsc` (TierMeta.guarantee readers), `rg -n "isProductPlan|productMeta\.map|PLAN_IDS"` to recheck
    every gate, then a sandbox purchase per product in admin test mode (Pilot provisions a client with the Pilot
    checklist and Bookings in the nav; Review Magnet creates an order and no client; Webline Plus records a
    `kind = 'care'` subscription with the right `product_id`).
