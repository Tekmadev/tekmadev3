# Phase 2 map, area a-purchase: how a checkout starts

Status: COMPLETE (read-only map, branch release/3.5, 2026-11-27). Line numbers
confirmed with `rg -n`. Nothing in the repo, the database or Stripe was changed.

Scope: app/api/checkout/route.ts, lib/checkout.ts, lib/stripe-tax.ts,
lib/stripe-mode.ts, lib/test-mode.ts, app/portal/(app)/actions.ts,
components/webline/CheckoutButton.tsx, app/start/page.tsx,
components/sections/PricingTiers.tsx, plus Stripe Checkout research for the
three new products. The webhook, provisioning, product sync and admin pricing
belong to other areas; they are touched here only where the purchase path
hands them data (section 7).

---

## 1. Entry points (every place a Checkout Session is created)

All three call `createCheckoutSession()` (lib/stripe-tax.ts:98). It is the only
caller of `stripe.checkout.sessions.create` in the repo (lib/stripe-tax.ts:105,
121, 125, 131). Keep it that way.

| Entry | File:line | Signature | Picks mode by | Builds params with |
|---|---|---|---|---|
| Public site | app/api/checkout/route.ts:27 | `POST(req: NextRequest)`, body `{ tier?, product?, attribution?, deal? }` (:13-18) | `checkoutMode()` (lib/test-mode.ts:23) | `prepareCheckout()` |
| Portal, lead picks a plan | app/portal/(app)/actions.ts:562 | `startCheckoutAction(formData: FormData): Promise<ActionResult>`, reads `offer` (:567) | `modeOfClient(sess.client)` (:568) | `prepareCheckout()` |
| Portal, care plan card | app/portal/(app)/actions.ts:627 | `startCarePlanAction(): Promise<ActionResult>` (no input) | `modeOfClient(sess.client)` (:638) | `prepareCarePlan()` |
| Portal, Stripe billing portal | app/portal/(app)/actions.ts:531 | `billingPortalAction(): Promise<ActionResult>` | `modeOfClient(sess.client)` (:536) | `stripe.billingPortal.sessions.create({ customer, return_url })` (:542) |

Who calls them:
- `/api/checkout`: components/webline/CheckoutButton.tsx:76 (`{ product, attribution }`) and components/sections/PricingTiers.tsx:65 (`{ tier, attribution, deal }`).
- `startCheckoutAction`: app/portal/(app)/plans/page.tsx:104 (hidden `offer` = tier.id) and :159 (hidden `offer` = product.id, product loaded from `WEBLINE_ID` at :42).
- `startCarePlanAction` and `billingPortalAction`: app/portal/(app)/billing/page.tsx:143 and :222.
- `CheckoutButton` is rendered at components/webline/Hero.tsx:82, StickyBar.tsx:49, Sections.tsx:84 and :497 (all `/webline`).

## 2. lib/checkout.ts, function by function

Exports: `NOT_CONFIGURED` (:17), `CheckoutInput` (:23-40), `PreparedCheckout` (:42-44),
`prepareCheckout` (:217), `careFirstChargeAt` (:245), `CarePlanInput` (:253-263),
`prepareCarePlan` (:271). Private: `TEST_NOT_SET_UP` (:20), `cardOnly` (:66),
`withAttribution` (:71), `businessNameField` (:83), `common` (:95),
`prepareSubscription` (:110), `prepareProduct` (:172).

```ts
type CheckoutInput = { tier?; product?; attribution?: Record<string, unknown>; deal?;
  origin: string; urls?: { success; cancel }; customerEmail?; clientReferenceId?;
  businessName?; mode?: StripeMode };
type PreparedCheckout = { ok: true; params: Stripe.Checkout.SessionCreateParams }
                      | { ok: false; error: string; status: number };
```

### 2.1 `prepareCheckout(stripe: Stripe, input: CheckoutInput): Promise<PreparedCheckout>` (:217)
- `input.product` set: returns `prepareProduct(input)` (:218). Product WINS over tier.
- Else if mode is test: refuses with "Test mode covers Webline only..." (:221-223). Growth tiers have no sandbox ids.
- Else `prepareSubscription(stripe, input)` (:224).

### 2.2 `prepareSubscription(stripe, input)` (:110), tiers Convert and Grow
- Reads: `getTierMeta(tierId)` from config/pricing.ts:141; requires `meta.cta.type === "checkout"` (:113), so `lets-talk` can never be checked out.
- Reads table `plans` via `getPlan(tierId)` (lib/pricing-data.ts:48): `stripe_monthly_price_id` (required, else 503), `stripe_setup_price_id` (optional). LIVE ids only, no test columns.
- Metadata: `withAttribution({ tier }, attribution)` (:120). Put on session and on `subscription_data.metadata` (:138).
- Session: `mode: "subscription"`, `payment_method_types: cardOnly()`, `line_items: [{ price: monthly, quantity: 1 }]`, `subscription_data.trial_period_days: TRIAL_DAYS` where `TRIAL_DAYS = 30` is a local constant (:128), success/cancel default `/start?checkout=success|cancelled` (:136-137).
- Deal branch (:144-157): `stripe.promotionCodes.list({ code, active: true, limit: 1 })`, sets `metadata.deal`, `params.discounts = [{ promotion_code }]`, and OMITS the setup line. No deal (:157-160): pushes `{ price: setupPrice, quantity: 1 }` and sets `allow_promotion_codes: true`. The two are mutually exclusive by design (comment :141-143).
- Setup fee and trial: the one-time setup line sits on the first invoice, charged at checkout; the monthly starts after the 30-day trial (comment :123-127).
- No `customer` is ever passed, only `customer_email` via `common()` when the portal supplies it. A returning buyer gets a NEW Stripe customer on the public path.

### 2.3 `prepareProduct(input)` (:172), one-time products (Webline today)
- Reads: `getProductMeta(input.product)` (config/products.ts:130); table `products` via `getProduct(meta.id)` (lib/products-data.ts:50, `select("*")`); `productIds(row, mode).priceId` (lib/stripe-mode.ts:66). Refuses unless `row.active && priceId` (:178-180).
- Reads `row.monthly_amount`, `row.currency`, `row.monthly_trial_days` and `meta.care.checkoutNote` to append the care disclosure to the submit message (:187-193).
- Metadata: `withAttribution({ product: meta.id }, attribution)` (:182), copied to `invoice_creation.invoice_data.metadata` and `payment_intent_data.metadata`.
- Session: `mode: "payment"`, card only, `line_items: [{ price: priceId, quantity: 1 }]` (quantity HARDCODED 1, :199), `customer_creation: "always"`, `invoice_creation.enabled: true`, `custom_text.submit`, `submit_type: "pay"`, `allow_promotion_codes: true`, success/cancel from `meta.checkout.successPath/cancelPath` (`/webline?checkout=...`).
- No shipping, no adjustable quantity, no `discounts`.

### 2.4 `careFirstChargeAt(purchasedAt: Date, trialDays: number, now = new Date()): Date | null` (:245)
`purchasedAt + trialDays`; if under 48h away (Stripe minimum for `trial_end`) returns now + 48h10m (`MIN_TRIAL_MS`, :234); if already past returns null (charge today). Pure function, safe to reuse.

### 2.5 `prepareCarePlan(input: CarePlanInput): Promise<PreparedCheckout>` (:271)
```ts
type CarePlanInput = { productId: string;
  client: { id; business_name; stripe_customer_id: string | null };
  order: { id; paid_at: string | null; created_at: string } | null;
  email: string; urls: { success; cancel }; mode?: StripeMode };
```
- Reads `getProductMeta(productId)` and requires `meta.care` (:272-273); `products` row via `getProduct`; `productIds(row, mode).monthlyPriceId`; `row.monthly_amount` (required), `row.monthly_trial_days`.
- Clock: `input.order.paid_at ?? created_at ?? now` (:281).
- Metadata: `{ kind: "care", product: meta.id, client_id, order_id? }` (:288-293). NO attribution here. The webhook routes on `metadata.kind === "care"` (app/api/webhooks/stripe/route.ts:614).
- Session: `mode: "subscription"`, card only, ONE line `[{ price: monthlyPriceId, quantity: 1 }]` (:299), `customer` if the client has one else `customer_email` (:300), `client_reference_id`, `payment_method_collection: "always"`, `subscription_data.trial_end` from `careFirstChargeAt`, `allow_promotion_codes: true` (:310), `custom_text.submit` saying "Nothing is charged today..." (:284-286, :314-318).
- One care level only: the product has exactly one `monthly_*` price pair.

### 2.6 Helpers
- `cardOnly()` (:66) returns `["card"]`; used at :133, :198, :298. API rename trap documented at :60-64 (see section 10.5).
- `withAttribution(base, rawAttr)` (:71): copies base, then copies every string attribution value (<= 480 chars, key cut to 40) OVER it. See trap T1.
- `common(input, metadata)` (:95): `billing_address_collection: "required"`, `phone_number_collection`, `custom_fields: [business_name required]`, `metadata`, optional `customer_email`, `client_reference_id`. Used by tiers and products, NOT by care.

## 3. Tax, mode and test mode

- `createCheckoutSession(stripe: Stripe, params: SessionCreateParams, mode: StripeMode): Promise<Stripe.Checkout.Session>` (lib/stripe-tax.ts:98). Reads `getSalesTaxSetting()[mode]` (table via lib/site-settings) and `getTaxStatus(mode)` (cached 5 min, :43-78; calls `stripe.tax.settings.retrieve` and `stripe.tax.registrations.list`). When on and ready, sends `withTax(params)` (:81): adds `automatic_tax: { enabled: true }`, forces `billing_address_collection: "required"`, and `customer_update.address: "auto"` only when `params.customer` is set. Retries untaxed on refusal and alerts admins (:124-143). Writes: `admin_notifications` rows through `notifyAdmins`.
- Product-agnostic: works for any new product unchanged. But: if a session uses `customer` (existing customer) AND collects shipping, `withTax` only sets `customer_update.address`; Stripe Tax on physical goods uses the SHIPPING address when present, so `customer_update.shipping: "auto"` is also needed for a returning customer (trap T9).
- lib/stripe-mode.ts: `StripeMode = "live" | "test"` (:21), `stripeFor(mode)` (:42, `new Stripe(secret)`, no apiVersion so the SDK pin applies), `modeOfClient(client)` (:57), `modeOfLivemode` (:61), `productIds(row, mode)` (:66-92) returns exactly four ids: `productId`, `priceId`, `monthlyProductId`, `monthlyPriceId`, mapped from `stripe_[test_]product_id`, `stripe_[test_]price_id`, `stripe_[test_]monthly_product_id`, `stripe_[test_]monthly_price_id`. Any new Stripe price a product needs (a care setup price, a second care level) needs new columns AND a change here.
- lib/test-mode.ts: `checkoutMode(): Promise<StripeMode>` (:23) returns test only when `testModeConfigured()` and cookie `tmd_stripe_test=1` and an admin with `testmode.write`. Public route only; the portal uses the client's `is_test`.
- Test catalog: lib/test-mode-data.ts iterates `productMeta` (:32, :102) and creates sandbox prices for `stripe_test_price_id` and, when `meta.care`, `stripe_test_monthly_price_id`. A new product row is picked up automatically for the base price; any extra price (Webline Plus setup) is not.

## 4. Portal actions (app/portal/(app)/actions.ts)

- `startCheckoutAction` (:562): role `admin` (:563); refuses unless `sess.client.status === "lead"` (:565); `isProductPlan(offer)` (:572, config/products.ts:135) decides product vs tier; passes `customerEmail`, `clientReferenceId = client.id`, `businessName`, `attribution` from `clients.metadata.attribution` (:573), portal URLs. Writes `activity_log` via `logActivity` event `checkout.started` (:590-599). Any `offer` that is a product id is accepted, not only the ones the page renders.
- `startCarePlanAction` (:627): care product = `getProductMeta(sess.client.plan_id)` (:630), so the care plan is keyed on `clients.plan_id`. Guard: `getCareSubscriptionForClient(client.id)` (lib/clients-data.ts:284, `subscriptions` where `kind = 'care'`, latest) and `careIsSetUp()` (:296, statuses `trialing|active|past_due`, :278) blocks a second care subscription (:633-636). Order: `getLatestOrderForClient(client)` (lib/orders-data.ts:143), latest `orders` row of ANY product for that client (trap T4). Writes `activity_log` `care.checkout_started`.
- `billingPortalAction` (:531): `stripe.billingPortal.sessions.create({ customer, return_url })`. No `configuration` passed, so the account default portal config applies (memory: bpc_1UGXpd..., cancel at period end). It cannot charge a setup fee, so it is not a Care to Plus upgrade path.

## 5. Public site: how a checkout starts, and the attribution payload

- `CheckoutButton({ productId, purchasable, children, className?, variant?, size?, location? })` (components/webline/CheckoutButton.tsx:27). `purchasable` false renders a "Book a call" link to `/#book` (:55-62). On click (:64): `attributionProps(getAttribution())` (lib/attribution.ts:137, keys `utm_source|utm_medium|utm_campaign|utm_term|utm_content`, `click_id`, `referrer`; `utm_source` defaults to `direct`/`referral`), plus `mctx` from `getMetaContextId()` (lib/meta-pixel.ts:102, only with marketing consent). Fires `trackMeta("InitiateCheckout", { content_name: productId })` and `captureEvent("begin_checkout", { product, location, ...attribution })`. POSTs `{ product, attribution }`. No quantity, no other fields.
- `PricingTiers({ tiers, deal?, dealInfo? })` (components/sections/PricingTiers.tsx:23). `startCheckout(tier)` (:51) only handles `tier.cta.type === "checkout"`; POSTs `{ tier: tier.id, attribution, deal }` (:68). Same attribution and `mctx` build as CheckoutButton (:56-62). It cannot start a product checkout (Pilot) today.
- app/start/page.tsx: `dynamic = "force-dynamic"` (:31), `robots: noindex, nofollow, nocache` (:33-43), loads `getDisplayTiers()` (lib/pricing-data.ts:27, table `plans`) and, with `?deal=`, `getCoupons()` to describe the deal (:50-58). Renders `<Nav/> <PricingTiers/> <Footer/>` only.
- Hardcoded copy in PricingTiers that the /start rewrite must change: "Monthly starts 30 days later." (:207, duplicates `TRIAL_DAYS` at lib/checkout.ts:128); "Not included, only on Grow" (:266); `isCustom = tier.monthlyAmount === null` renders "Custom" / "custom scope" (:168, :189-203), which is how Scale (`lets-talk`) shows; success banner (:40) promises a portal invite and onboarding "today".
- `/api/checkout` validates only that a product id exists (route.ts:42). "Unlisted" is a UI fact, not an access control: anyone can POST `{ product: "pilot" }`.

## 6. Data each step reads and writes

| Step | Reads | Writes |
|---|---|---|
| prepareSubscription | `plans.stripe_monthly_price_id`, `plans.stripe_setup_price_id`; Stripe promotionCodes.list | nothing |
| prepareProduct | `products.*` (active, stripe_[test_]price_id, monthly_amount, monthly_trial_days, currency) | nothing |
| prepareCarePlan | `products.*` (stripe_[test_]monthly_price_id, monthly_amount, monthly_trial_days, currency); `orders.paid_at/created_at` via caller | nothing |
| createCheckoutSession | site settings (sales tax switch), Stripe tax settings | Stripe Checkout Session; `admin_notifications` on tax fallback |
| route.ts on error | | `admin_notifications` (`checkout.error`, hourly dedupe, :73-82) |
| startCheckoutAction | `clients.status`, `clients.metadata.attribution` | `activity_log` |
| startCarePlanAction | `clients.plan_id`, `subscriptions` (kind=care), `orders` (latest) | `activity_log`; `admin_notifications` on error |

Stripe metadata contract the webhook reads (keys written here):
`product` (one-time), `tier` (subscription), `kind = "care"`, `client_id`, `order_id`, `deal`, `mctx`, UTM keys, `click_id`, `referrer`.

## 7. Downstream coupling (owned by other areas, listed so the purchase side does not break them)

- Webhook branch on `checkout.session.completed` (app/api/webhooks/stripe/route.ts:610): `mode === "subscription" && metadata.kind === "care"` goes to `handleCareSession` (:614, :210); `mode === "payment"` goes to `handleOrderSession` (:619, :51); anything else is treated as a tier subscription (:627-687).
- `handleOrderSession` (:51) writes `orders` via `orderFromSession` (lib/orders-data.ts:62) and, for EVERY paid order with an email, calls `provisionClient({ plan_id: productId, ... })` (:77-92). `orderFromSession` reads no quantity and no shipping; the `orders` table has no quantity or shipping columns (supabase/migrations/20260912000001_webline_products_orders.sql:53-100).
- `handleCareSession` (:210) writes `subscriptions` with `kind: "care"`, `product_id: meta?.id` (:230-248) and completes `meta.care.taskKey`. `subscriptions.kind` is CHECKed to `('plan','care')` and `subscriptions.product_id` references `products(id)` (supabase/migrations/20260915000001_webline_care_plan.sql:40-43).
- `provisionClient` (lib/client-provisioning.ts:118): matches client by `client_id`, then Stripe customer, then email (:133-146); creates a client with `plan_id` and status `pending`; on an EXISTING client sets `plan_id` only when it is empty (:179-183); creates an onboarding run only when none is active (:212-245); sends a portal invite (:250-264); sends the Webline welcome only when `product?.id === "webline"` (:274).

## 8. Every hardcoded "webline" or ProductId a new product must be added to

Type and registry:
- config/products.ts:26 `export type ProductId = "webline";` (the union every new id joins)
- config/products.ts:83-128 `productMeta` array (the registry; `getProductMeta` :130, `isProductPlan` :135, `offerName` :140)
- config/webline.ts:37 `WEBLINE_ID = "webline" as const`, used at app/portal/(app)/plans/page.tsx:8,42; components/sections/Webline.tsx:4,16; app/webline/page.tsx:10,54; app/webline/opengraph-image.tsx:3,17; app/grow/welcome/page.tsx:8,119

String literals in code:
- lib/client-provisioning.ts:274 `product?.id === "webline"` (welcome email)
- lib/admin-api/billing/index.ts:279 fallback `getProductMeta("webline")?.care?.name ?? "Webline Care"`
- lib/admin-api/meta/billing.ts:30 `{ value: "care", label: "Webline Care" }` (care kind label assumes one care product)
- lib/admin-api/clients/core/enums.ts:28 `PLAN_IDS = ["convert", "grow", "lets-talk", "webline"]`
- lib/admin-api/coupons/scopes.ts:17 `COUPON_SCOPES = [..., "webline", "webline_care", ...]`, :41 `isOneTime` (`scope === "webline"`), :50 `getProductMeta("webline")`, :67 `value: "webline"`
- components/webline/Sections.tsx:172 `getProductMeta("webline")?.care?.includes`
- app/llms.txt/route.ts:168 `getDisplayProduct("webline")`
- lib/checkout.ts:222 user-facing "Test mode covers Webline only." (string, not logic)

SQL (do not edit applied migrations; add new ones):
- supabase/migrations/20260912000001_webline_products_orders.sql:47 seed `('webline', 'Webline', 'cad', 79700, 10)`
- supabase/migrations/20260915000001_webline_care_plan.sql:34, :71, :82 (care seed, task template `{webline}`, backfill)
- subscriptions.kind check `('plan','care')` (same file :41-42)

Places that iterate `productMeta` generically (pick up a new product with no edit, which may be WRONG for an unlisted or no-account product): lib/test-mode-data.ts:32,102; lib/admin-api/clients/core/labels.ts:112 (plan options); lib/products-data.ts:94 `allProductMeta()`; anything calling `isProductPlan()`.

## 9. Assumptions that break

### (a) A product with no portal account: Review Magnet
- handleOrderSession provisions every paid one-time order (webhook :77). A stranger buying a Review Magnet gets a `clients` row with `plan_id = "review-magnet"`, an owner membership, a portal invite and an onboarding run (provisioning :149-264). Needs a meta flag (for example `account: "none"`) checked before `provisionClient`.
- An existing client buying more stands: `provisionClient` keeps their `plan_id` (:179) and their active onboarding (:212), so that path is harmless, but `getLatestOrderForClient` now returns the stand order (trap T4).
- `prepareProduct` puts the care disclosure only when `meta.care` (:188), fine. `meta.checkout.submitMessage` for Webline promises a portal invite; Review Magnet needs its own.
- `common()` makes `business_name` required (:89), fine for branding, but the stand also needs the review link or Google profile name and artwork; Checkout allows up to 3 `custom_fields` (docs.stripe.com/api/checkout/sessions/create.md, custom_fields).

### (b) A care level, not a standalone product: Webline Plus
- `productIds()` and `ProductRow` hold exactly one monthly price pair. Plus needs a second monthly price ($297) and a one-time setup price ($497), live and test. Either new columns on the `webline` row or a separate `products` row (`webline-plus`) whose `amount` is the setup and `monthly_amount` the monthly.
- If it becomes its own `productMeta` entry, every generic consumer treats it as a buyable product: `/api/checkout` would sell the $497 setup alone through `prepareProduct` (route.ts:42 passes), the webhook would provision `plan_id = "webline-plus"`, the admin plan options and test catalog would list it. Needs a `kind: "care_level"` (or `parent: "webline"`) field and guards in route.ts:42, `isProductPlan`, `prepareCheckout`, labels.ts:112.
- `startCarePlanAction` takes no input and derives the plan from `clients.plan_id` (:630): it cannot choose between Care and Plus. It needs a `level` form field.
- `prepareCarePlan` builds one line item (:299). Plus needs `[monthly, setup]`; Stripe puts one-time lines on the initial invoice and charges them at checkout even with a trial, so the submit text "Nothing is charged today" (:285, :316) becomes false and must state the $497 today.
- Upgrade Care to Plus for a client whose Care is running is blocked by `careIsSetUp` (:634), and the billing portal cannot charge the setup. Needs a server-side `stripe.subscriptions.update` (swap the item price) plus a one-off invoice item for the setup, or the owner does it by hand. Not a Checkout.
- `handleCareSession` writes `product_id: meta?.id`, so a Plus subscription records `webline` unless the level is in metadata and a column (`care_level`) exists; `meta.care.taskKey` and `meta.care.name` are single values.

### (c) Quantity and physical shipping: Review Magnet
- `quantity: 1` is hardcoded (lib/checkout.ts:199); no `adjustable_quantity`, no `shipping_address_collection`, no `shipping_options`. Shipping options work only in payment mode (fine for this product).
- The `products` table has no shipping amount, max quantity or tax code; `orders` has no `quantity`, shipping address, shipping cost or fulfillment status. The session object does not include line items: quantity must come from `stripe.checkout.sessions.listLineItems(id)` (SDK cjs/resources/Checkout/Sessions.d.ts:45), shipping from `session.collected_information.shipping_details` (SDK :100, :394; there is no top-level `shipping_details` in the dahlia types) and `session.shipping_cost` (SDK :276).
- `withTax()` sets only `customer_update.address`; with a passed `customer` and a shipping address, also set `customer_update.shipping: "auto"` so tax follows the ship-to province.
- Stripe Tax uses the product tax code; product-sync sets none (lib/product-sync.ts has no `tax_code`), so a physical stand is taxed with the account default (likely a services code). Set `tax_code` on the Stripe product (tangible goods) and `txcd_92010001` on the shipping rate.
- Included stands (1 with Webline, 2 with Convert and Grow) are an entitlement created at provisioning, not a purchase; nothing in the purchase path records them. Optional upsell inside the Webline checkout is possible with `optional_items` (SDK :2216; payment mode, max 10, not with `ui_mode` elements or form), but then Webline would also need a shipping address.

### (d) A product that provisions a client with its own onboarding: Pilot
- It fits `prepareProduct` (payment mode, one line) and `provisionClient` (creates client, onboarding run keyed on `plan_id = "pilot"`), so templates for `pilot` must exist (other area). `meta.onboarding.targetLiveDays` and `kickoffCall` exist already on `ProductMeta`.
- Pilot to Convert/Grow breaks in three places:
  1. Portal: `startCheckoutAction` refuses any client whose status is not `lead` (:565). A Pilot client is `onboarding` or later.
  2. Provisioning: on the tier webhook, the existing Pilot client is matched by email or customer, but `plan_id` stays `pilot` because it is set only when empty (lib/client-provisioning.ts:179), and no Convert/Grow onboarding starts because one is active (:212).
  3. Credit: the public `/start` checkout is anonymous and passes neither `customer` nor `client_reference_id`, so it cannot know the buyer ran a Pilot; the tier session also creates a new Stripe customer (no `customer` param), so a customer-balance credit on the Pilot customer would never apply.
- Success/cancel paths for Pilot must be `/start?...`, not `/webline` (taken from `meta.checkout`).
- `prepareCheckout` sends any `product` to `prepareProduct` before looking at `tier` (:218), so a body with both `product: "pilot"` and `tier: "convert"` buys the Pilot.

## 10. Stripe research (SDK pin and current docs)

SDK: `stripe` 22.2.1 (package.json:24 `^22.2.1`), pinned API `2026-05-27.dahlia` (node_modules/stripe/cjs/apiVersion.js:5). `new Stripe(secret)` in lib/stripe-mode.ts:44 uses that pin. Current public docs are on `2026-11-18.endive` (the create-session reference shows `Stripe-Version: 2026-11-18.endive`).

### 10.1 Physical product with quantity (Review Magnet)
- `line_items[].adjustable_quantity: { enabled, minimum?, maximum? }` (SDK Sessions.d.ts:3220-3238). Docs: default minimum 0, maximum 99, maximum up to 999999; "Checkout prevents the customer from removing an item if it's the only item remaining"; read the final quantity from the session's line items after completion. https://docs.stripe.com/payments/checkout/adjustable-quantity.md?ui=full-page
- `shipping_address_collection: { allowed_countries: [...] }` (SDK :2877-2883) and `shipping_options: [{ shipping_rate } | { shipping_rate_data: { type: "fixed_amount", fixed_amount: { amount, currency }, display_name, delivery_estimate?, tax_behavior?, tax_code? } }]`, up to 5 (SDK :2884-2893, :4423-4452). Docs: "Only Checkout Sessions in payment mode support shipping options." and "Shipping rates only support fixed amount values for the entire order. You can't adjust the shipping rate based on the number of items in the order." Shipping tax code `txcd_92010001`. Selected rate and amount are in `shipping_cost`. https://docs.stripe.com/payments/during-payment/charge-shipping.md?ui=full-page
- A shipping rate's amount cannot be edited once set (archive and recreate), so if the owner sets shipping in the admin, use inline `shipping_rate_data` per session or recreate the rate on change.

### 10.2 Subscription with a one-time setup line plus a trial (Webline Plus, and the tiers today)
- Docs for `line_items`: "For `subscription` mode, there is a maximum of 20 line items with recurring Prices and 20 line items with one-time Prices. Line items with one-time Prices will be on the initial invoice only." (also in SDK :2172-2177). https://docs.stripe.com/api/checkout/sessions/create.md
- Trials: `subscription_data.trial_period_days` (>= 1) or `subscription_data.trial_end` (at least 48 hours out) (SDK :2947-2953). Max trial 730 days. `payment_method_collection: "if_required"` skips the card when nothing is due; Plus has a setup due today, so keep `always`. https://docs.stripe.com/payments/checkout/free-trials.md?ui=full-page
- So `[{ price: plusMonthly }, { price: plusSetup }]` with `trial_end = careFirstChargeAt(...)` charges $497 today and $297 from the trial end. This is the same pattern prepareSubscription already relies on (lib/checkout.ts:123-127).

### 10.3 Crediting a past one-time purchase (Pilot) against a later subscription checkout
Option A, one-off coupon via `discounts` (recommended):
- Create per buyer: `stripe.coupons.create({ amount_off: <pilot subtotal in cents>, currency: "cad", duration: "once", max_redemptions: 1, applies_to: { products: [<setup Stripe product id>] }, metadata: { pilot_order_id } })` (SDK Coupons.d.ts CouponCreateParams), then on the Convert/Grow session `discounts: [{ coupon: couponId }]` (SDK Sessions.d.ts:2470-2479).
- `duration: "once"`: "Duration defaults to `once`, which applies only to the first invoice." With a trial, the first invoice is the one carrying the one-time setup line, so the coupon lands on the setup. Restrict `applies_to` to the SETUP product: restricted to the monthly product it would be spent on the $0 trial line. Verify in the sandbox before shipping. https://docs.stripe.com/billing/subscriptions/coupons.md
- A coupon is a pre-tax discount, so GST/HST is charged on setup minus credit, which keeps tax right across the two purchases.
- Coupons cannot be restricted to a customer; promotion codes can (`customer`), but a customer-restricted code only works when the session passes that same `customer`. Docs: same page, table "Restrict to a specific customer: Coupon unsupported, Promotion code supported".
- Use `orders.amount_subtotal - amount_discount` (pre-tax), never `amount_total`, for `amount_off`.

Option B, customer invoice balance:
- `stripe.customers.createBalanceTransaction(customerId, { amount: -149700, currency: "cad" })` (SDK Customers.d.ts:56). Docs: "The invoice balance automatically applies to the next invoice finalized for the customer.", "A credit invoice balance is applied up to the invoice total amount.", "The invoice balance and the invoice currencies must match.", and "The invoice balance doesn't apply to invoices created by Checkout Sessions with invoice_creation enabled." Timing: applied "after taxes and billing credits". https://docs.stripe.com/billing/customer/balance.md
- Weaknesses here: it only works if the later checkout passes the SAME `customer` (prepareSubscription never does); it cannot target the setup line (any next finalized invoice of that customer, for example a care or plan renewal, consumes it); it applies after tax, so HST is charged on the full setup; and it is invisible at checkout until the invoice finalizes. Applying credit to a specific open invoice needs the `2026-11-18.preview` API, not available on the dahlia pin.

### 10.4 `discounts` vs `allow_promotion_codes`
- Docs: `discounts`: "The coupon or promotion code to apply to this Session. Currently, only up to one may be specified." (https://docs.stripe.com/api/checkout/sessions/create.md?query=discounts; https://docs.stripe.com/payments/checkout/discounts.md?ui=full-page says "Checkout Sessions currently support up to one coupon or promotion code.")
- The current docs do not print a sentence saying the two parameters cannot be combined; the repo already relies on Stripe rejecting both together (lib/checkout.ts:141-143, the deal branch sets `discounts` and drops `allow_promotion_codes`). Treat them as mutually exclusive and confirm the exact error in the sandbox. Consequences: a session that carries the Pilot credit cannot also accept a typed promo code, and cannot carry a startup deal (`?deal=`), which also uses `discounts` (:156). The architect must set a precedence (deal vs Pilot credit) and say so on the page.

### 10.5 API version trap (already in code, still live)
- lib/checkout.ts:60-64: from `2026-09-30.endive` Stripe renames `payment_method_types` to `allowed_payment_method_types`. Confirmed: the current create-session reference lists `allowed_payment_method_types` ("acts as a filter on the dynamically computed set of eligible payment methods") and no `payment_method_types`. Any SDK bump past dahlia must rename it at :133, :198, :298 and in every new session builder.

## 11. Risks and traps

- T1, metadata spoofing through attribution (pre-existing, becomes worse with more products). `withAttribution` (lib/checkout.ts:71-79) writes client-supplied attribution keys OVER the base keys. A browser can POST `attribution: { product: "webline" }` while buying a $197 Review Magnet, or `{ tier: "grow" }` while buying Convert, and the webhook provisions from `metadata.product` / `metadata.tier` (webhook :52, :676). Today this already lets a Convert buyer be provisioned as `grow`. Fix: apply base keys after attribution, or allow-list attribution keys (UTM, `click_id`, `referrer`, `mctx`).
- T2, "unlisted" is not enforced. route.ts:42 and actions.ts:572 accept any id in `productMeta`. Pilot ("/start only") and Webline Plus (care level) need an explicit `sellableFrom` / `kind` check server-side.
- T3, product beats tier. `prepareCheckout` (:218) ignores `tier` when `product` is present. /start will send both kinds of request from one component; keep them as separate requests.
- T4, wrong clock for care. `getLatestOrderForClient` (lib/orders-data.ts:143) returns the newest order of any product. After a Webline client buys a stand, `prepareCarePlan` starts the care clock from the stand's `paid_at`. Filter by `product_id = <care parent>`.
- T5, every paid one-time order provisions a portal account (webhook :77). Review Magnet must skip it; Webline Plus setup must never reach this branch (it must be a subscription-mode session with `kind: "care"`).
- T6, Pilot client cannot upgrade: `status !== "lead"` gate (actions.ts:565), `plan_id` never overwritten (client-provisioning.ts:179), no second onboarding (:212).
- T7, credit cannot coexist with deal or typed promo codes (section 10.4).
- T8, test mode: tiers refuse test mode (lib/checkout.ts:221). Pilot and Review Magnet as products are test-capable, but any extra price column (Plus setup, shipping) needs a `stripe_test_*` twin and a `productIds()` change, or test checkouts will 503 with `TEST_NOT_SET_UP` or, worse, reach for a live id with a sandbox key. Rule 2 in lib/stripe-mode.ts:12-14: never fall back across modes.
- T9, tax on shipped goods: no product tax code, no shipping tax code, `customer_update.shipping` missing in `withTax` for returning customers.
- T10, "Nothing is charged today" copy in `prepareCarePlan` (:285, :316) and the care disclosure in `prepareProduct` (:187-193) become false for Plus (setup today) and must read the setup amount from the DB, never from memory or copy.
- T11, the 30-day trial is a constant in two places (lib/checkout.ts:128 and PricingTiers.tsx:207). The /start rewrite should read one value.
- T12, `orders` has no quantity, shipping or fulfillment columns; adding stands to the same table needs a migration (other area) and `orderFromSession` changes.
- T13, `customer_creation: "always"` plus `invoice_creation` on every product: fine for stands, but means a stand buyer gets a Stripe customer that a later Webline purchase will NOT reuse (public checkouts never pass `customer`). Matching then falls back to email in provisioning.
- T14, no em dashes in any new copy, CAD on every visible price, no payment plans (`cardOnly()` on every new session), no build-time promises (memory rules and spec section 3).

## 12. How to add a product here, step by step

1. Metadata: add the id to `ProductId` (config/products.ts:26) and an entry to `productMeta` (:83). Add new fields rather than overloading `care`: a `kind` (`"build" | "care_level" | "physical" | "engagement"`), `sellableFrom` (`"public" | "start" | "portal"`), `provisionsAccount: boolean`, and for stands `shipping` and `maxQuantity` defaults. Seed values are cents.
2. Migration (new file, never edit applied ones): insert the `products` row (id, name, currency `cad`, amount, sort_order, `active`); add columns the product needs (for Plus: setup price and second monthly price, live and test; for stands: shipping amount, max quantity; for orders: quantity, shipping columns). Extend `subscriptions.kind`/a `care_level` column if Plus is recorded separately.
3. Types and ids: extend `ProductRow` (lib/products-data.ts:5) and `productIds()` (lib/stripe-mode.ts:66) for any new price; keep live and test strictly separate.
4. Stripe sync: route the new product through the existing admin save path (lib/product-sync.ts `syncProductToStripe`, `syncCarePlanToStripe`; other area). Set a Stripe `tax_code` for the physical stand.
5. Server guard: in app/api/checkout/route.ts:42 and `startCheckoutAction` (actions.ts:572) refuse products whose `sellableFrom`/`kind` does not allow that entry point. Never trust the page.
6. Session builder in lib/checkout.ts:
   - Pilot: reuse `prepareProduct`, with its own `checkout.successPath`/`cancelPath` under `/start` and its own submit message.
   - Review Magnet: a `preparePhysical` (or branch in `prepareProduct`) with `adjustable_quantity`, `shipping_address_collection: { allowed_countries: ["CA"] }`, `shipping_options` from the DB, metadata `{ product, kind: "physical" }`.
   - Webline Plus: extend `prepareCarePlan` with a `level` input, two line items (monthly + setup), metadata `{ kind: "care", product: "webline", care_level: "plus" }`, corrected submit text.
   - Pilot credit: in `prepareSubscription`, when the buyer is a known Pilot client (portal path, or a signed token), create or reuse a one-off coupon (section 10.3 option A) and set `discounts`, dropping `allow_promotion_codes`; decide precedence against `deal`.
   - Always `payment_method_types: cardOnly()`; always apply base metadata AFTER attribution (T1).
7. Entry points: /start gets a product button (CheckoutButton or a PricingTiers branch posting `{ product: "pilot" }`); the portal billing page gets a level choice for Care vs Plus; a stand buy button wherever Review Magnet is sold. Same attribution and `mctx` payload as CheckoutButton.tsx:68-79.
8. Webhook and provisioning (other areas): branch on `metadata.kind`; skip `provisionClient` for stands; record quantity and shipping; let a tier purchase upgrade a Pilot client's `plan_id` and start the right onboarding.
9. Replace the hardcoded `"webline"` sites in section 8 that should now cover the new product (coupon scopes, PLAN_IDS, care labels, welcome email).
10. Test in the sandbox: switch test mode on, run the test catalog setup, buy each product, confirm the session (quantity, shipping, tax, discount on the setup line, trial end) and the webhook rows. Then owner sets live prices in Admin, Pricing.

## 13. Decisions for the architect or owner

- Webline Plus as columns on `webline` vs its own `products` row with `kind: "care_level"`.
- Upgrade path Care to Plus for running clients (subscription update plus invoice item, or manual).
- Pilot credit: coupon (recommended) vs balance; where the Convert/Grow purchase happens for a Pilot client (portal, so the customer and client are known); precedence vs a startup deal.
- Review Magnet: countries shipped to, shipping charge, max per order, which custom fields at checkout, whether extra stands can be added to the Webline checkout.
- Whether the attribution overwrite (T1) is fixed in Phase 2 (recommended, it is a one-line order swap).
