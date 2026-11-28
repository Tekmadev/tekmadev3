# Phase 2 map: c-admin-sync (prices, Stripe sync, admin pricing, test mode, coupons)

Branch release/3.5. Read only map. Every line number below was confirmed with `rg -n` or `cat -n` on 2026-11-27.
Neighbouring maps: `b-webhook-provisioning.md` (webhook, client creation), `d-portal-tiers.md` (portal, tiers). This file stops at checkout's door, except where checkout reads what the admin writes.

---

## 1. The data model (what exists today)

### 1.1 `products` table (one row per one-time offer)

Built by three migrations, all in `supabase/migrations/`:

| Migration | Lines | What it adds |
|---|---|---|
| `20260912000001_webline_products_orders.sql` | 20-34 | `id text pk, name, currency default 'cad', amount int (cents, >=0), compare_at_amount, stripe_product_id, stripe_price_id, active bool default true, sort_order, created_at, updated_at` |
| same | 39-44 | `products_set_updated_at` trigger, RLS on, no policies (service role only) |
| same | 46-48 | seed: `insert ('webline','Webline','cad',79700,10) on conflict (id) do nothing` (old $797; the live $997 was set later in the admin) |
| same | 53-96 | `orders` table, `orders.product_id text references products(id) on delete set null` (55). No quantity, no shipping columns. `raw jsonb` (92) |
| `20260915000001_webline_care_plan.sql` | 17-23 | `monthly_amount int null` (null = no care plan), `monthly_trial_days int not null default 30 check 1..365`, `stripe_monthly_product_id`, `stripe_monthly_price_id` |
| same | 34 | seed: `update products set monthly_amount = 7700 where id='webline'` |
| same | 40-43 | `subscriptions.kind text default 'plan' check (kind in ('plan','care'))`, `subscriptions.product_id references products(id)` |
| same | 56-62 | adds `billing` to the onboarding task kind checks |
| same | 66-72 | template `webline.welcome.care_plan` (kind billing, payload `{"product_id":"webline"}`) |
| `20260918000002_stripe_test_mode.sql` | 14-18 | `stripe_test_product_id, stripe_test_price_id, stripe_test_monthly_product_id, stripe_test_monthly_price_id` |
| same | 22-24 | `orders.livemode`, `subscriptions.livemode`, `clients.is_test` |

TypeScript mirror: `ProductRow` in `lib/products-data.ts:5-28` (all columns above).

### 1.2 `plans` table (growth tiers: convert, grow, lets-talk)

**Not created by any migration in this repo.** `rg "create table.*plans"` over the repo finds nothing; it was created out of band. Columns used by code (`PlanFull`, `lib/pricing-data.ts:11-24`): `id, name, currency, setup_amount, monthly_amount, stripe_product_id, stripe_setup_product_id, stripe_monthly_price_id, stripe_setup_price_id`. **No `stripe_test_*` columns**, so plans have no sandbox catalog (see 6 and `lib/checkout.ts:219-223`). The `coupons` table is also not in the repo's migrations (columns: `CouponRow`, `lib/coupon-data.ts:7-24`).

### 1.3 Metadata in code

- `config/products.ts:26` `export type ProductId = "webline";` Only used at `config/products.ts:29` (`ProductMeta.id`). Nothing imports `ProductId`; everything else takes `string` and calls `getProductMeta(id)`.
- `config/products.ts:28-81` `ProductMeta`: `id, name, path, tagline, stripe {name, description, statementDescriptor}, defaultAmount, currency:"cad", guarantee:false, onboarding {kickoffCall, targetLiveDays}, checkout {successPath, cancelPath, submitMessage}, care? {name, description, statementDescriptor, includes[], defaultMonthlyAmount, defaultTrialDays, taskKey, checkoutNote}`.
- `config/products.ts:83-128` `productMeta: ProductMeta[]` (one entry, Webline).
- `config/products.ts:130-133` `getProductMeta(id)`, `:135-137` `isProductPlan(id)`, `:140-143` `offerName(id)` (tier name first, then product name).
- `config/products.ts:19-21` comment: a product id doubles as `clients.plan_id`.
- `config/webline.ts:37` `WEBLINE_ID = "webline"`.
- `config/pricing.ts:10` `TierId = "convert" | "grow" | "lets-talk"`, `:13-33` `TierMeta` (`guarantee: boolean` at 28, `missing?` at 32), `:47` `INSTALL_NAME = "Build & Install"`, `:59-139` `tierMeta`, lets-talk `name: "Let's Talk"` at 125, `:141` `getTierMeta`.

---

## 2. Read path: functions and signatures

`lib/products-data.ts`
- `getProduct(id: string): Promise<ProductRow | null>` (50-55): `select * from products where id`.
- `getAllProducts(): Promise<ProductRow[]>` (57-62): `select *` ordered by `sort_order`.
- `getDisplayProduct(id: string): Promise<DisplayProduct | null>` (69-92): meta from config merged with the row. `amount = row?.amount ?? meta.defaultAmount` (73). `purchasable = row.active && row.stripe_price_id` (82, LIVE id only). `monthly` is null unless `meta.care` and an amount exist (83-90); `monthly.ready = Boolean(row.stripe_monthly_price_id)` (88). With no row (DB down) it falls back to `meta.care.defaultMonthlyAmount` (76).
- `DisplayProduct` (35-48) = `Omit<ProductMeta,"currency"> & { currency, amount, compareAtAmount, purchasable, monthly: {amount, trialDays, ready} | null }`.
- `allProductMeta()` (94-96).

`lib/pricing-data.ts`
- `getDisplayTiers(): Promise<DisplayTier[]>` (27-45): `select id,currency,setup_amount,monthly_amount from plans`, mapped over `tierMeta` (config order, config names).
- `getPlan(tierId: string): Promise<PlanFull | null>` (48-53): `select * from plans where id`.
- `getAllPlans(): Promise<PlanFull[]>` (55-60): ordered by `monthly_amount`.

`lib/stripe-mode.ts`
- `stripeSecret(mode)` (37-39): live = `STRIPE_SECRET_KEY`, test = `STRIPE_TEST_SECRET_KEY` (refused if it is a live key, 25-35). Never falls back across modes.
- `productIds(row, mode)` (66-92): picks live or `stripe_test_*` ids. One `priceId` and one `monthlyPriceId` per row.

Consumers of the prices (outside this area, listed so the architect knows who reads what the admin writes):
- `lib/checkout.ts:172-215` `prepareProduct` reads `getProduct` + `productIds(row, mode).priceId`, `line_items: [{ price, quantity: 1 }]` (199), card only, `allow_promotion_codes: true` (208), appends `meta.care.checkoutNote` with `{monthly}`/`{days}` from the row (187-193).
- `lib/checkout.ts:217-225` `prepareCheckout`: product checkouts work in test mode; plan checkouts in test mode are refused ("Test mode covers Webline only", 222).
- `lib/checkout.ts:110-160` `prepareSubscription` (plans): monthly price + setup price line; a deal link omits the setup line and applies one promo code (only one discount per checkout, 146-157).
- `lib/checkout.ts:271-320` `prepareCarePlan`: `productIds(row, mode).monthlyPriceId`, one line item, metadata `{kind:"care", product, client_id, order_id}` (288-293), trial from `row.monthly_trial_days`.
- `getDisplayProduct` callers: `components/sections/Webline.tsx:16`, `app/webline/page.tsx:54`, `app/webline/opengraph-image.tsx:17`, `app/grow/welcome/page.tsx:119`, `app/llms.txt/route.ts:168` (literal `"webline"`), `app/portal/(app)/billing/page.tsx:56`, `app/portal/(app)/plans/page.tsx:42`, `lib/client-provisioning.ts:276`.
- `getDisplayTiers` callers: `app/start/page.tsx:50`, `app/portal/(app)/plans/page.tsx:42`. `getPlan`: `lib/checkout.ts:115`, `app/portal/(app)/billing/page.tsx:53`.

---

## 3. Stripe sync functions (the "existing path")

`lib/product-sync.ts`
- `reconcileProductCopy(opts: { secret: string; meta: ProductMeta; productId: string }): Promise<boolean>` (17-24). Retrieves the Stripe product; if `name` or `description` differ from `meta.stripe.name` / `meta.stripe.description`, updates them. Does NOT touch `statement_descriptor` or `images`.
- `syncProductToStripe(opts: { secret; meta: ProductMeta; currency: string; amountCents: number; imageUrl?: string | null; existing: { productId?; priceId? } }): Promise<{ productId; priceId }>` (26-66).
  - Creates the Stripe product only when `existing.productId` is empty (39-48): `name/description/statement_descriptor (sliced to 22)` from `meta.stripe`, `images: [imageUrl]`, `metadata { product_id: meta.id, kind: "one_time" }`.
  - Always creates a new one-time price (50-55), `metadata { product_id }`.
  - Archives `existing.priceId` immediately, inside the function (57-63).
- `syncCarePlanToStripe(opts: { secret; meta; currency; monthlyCents; existing: { productId?; priceId? } }): Promise<{ productId; priceId }>` (75-115). Throws if `meta.care` is missing (82-83). Creates the care product only once (87-96) from `meta.care.name/description/statementDescriptor`, `metadata { product_id, kind: "care" }`. New recurring monthly price (98-104). Archives the old one (106-112).

**Why the care product's description is never reconciled.** `syncCarePlanToStripe` writes `care.description` only in the `products.create` branch (88-95). `reconcileProductCopy` is only ever called with the ONE-TIME product id (`stripe_product_id`): web `app/admin/(dashboard)/pricing/actions.ts:162-169`, API `lib/admin-api/pricing/write.ts:306-312`, and it compares against `meta.stripe`, not `meta.care`. Nothing calls it with `stripe_monthly_product_id`. The code says so itself: `config/products.ts:109-110` ("Written to Stripe only when the care product is first created; the live Stripe copy is edited by hand until the product sync covers it (owner checklist)") and `docs/3.5/PLAN.md:173` (4.8: "Reconciling the Care description in code is Phase 2, where the product sync changes anyway"). Same for the sandbox: `setupTestCatalog` never reconciles copy at all, for either product.

`lib/plan-sync.ts`
- `syncPlanToStripe(opts: { secret; name; currency; setupCents; monthlyCents; existing: { productId?; setupProductId?; monthlyPriceId?; setupPriceId? } }): Promise<{ productId; setupProductId; monthlyPriceId; setupPriceId }>` (17-67). Always creates a new monthly price, a new setup price when `setupCents > 0`, then archives both old ones (61-64).
- `createPlanMonthlyPrice({ stripe, name, currency, monthlyCents, productId? })` (76-96): product created as `Tekmadev ${name}` (86) on first use; no metadata.
- `createPlanSetupPrice({ stripe, name, currency, setupCents, setupProductId? })` (102-121): product `Tekmadev ${name} Setup` (112).
- `archiveStripePrice(stripe, priceId)` (124-131): best effort.
- The header comment (5-7) says it is "reused by ... the initial seed"; no seed script exists in the repo.

---

## 4. Admin web: Admin, Pricing

### 4.1 Page `app/admin/(dashboard)/pricing/page.tsx`
- `PricingAdmin` (23-81): `requireAdminCapability("pricing.view")` (28), `canEdit = adminCan(ctx, "pricing.write")` (30), `Promise.all([getAllPlans(), getAllProducts()])` (31). Renders `SalesTaxPanel` (48), one `PlanForm` per plans row (59-61), one `ProductForm` per products ROW (75-77; iterates the DB, not config).
- `NOTICES` (12-21). `stripe` notice says "Saved to the site, but the Stripe sync failed" (19), which is false for the product action (nothing is written to the DB on that path; see trap T1).
- Products intro copy (66-70) describes Webline's model (one-time fee plus care added in the portal). Empty state "Run the Webline migration." (74).
- `ProductForm({ product, canEdit })` (83-184): `meta = getProductMeta(product.id)`; `synced` = one-time price and, if care, monthly price (87). Fields: hidden `product` (100), `amount` "One-time fee" (105-114), `compare_at` (115-126), care block only if `meta.care` (128-163) with `monthly` (136-147) and `trial_days` (148-160); the care note copy (131-134) is Webline Care specific ("Required for as long as we host the site"); `active` "Purchasable ... Book a call button" (164-167); "Public page" link to `meta.path` (168-172).
- `PlanForm({ plan, canEdit })` (186-238): title is `plan.name` FROM THE DB (192). Fields `monthly`, `setup`.

### 4.2 Actions `app/admin/(dashboard)/pricing/actions.ts`
- `updatePlanAction(formData: FormData)` (20-85): `pricing.write` (21); parses dollars (23-25); `getPlan` (37); when `STRIPE_SECRET_KEY` is set (51) always calls `syncPlanToStripe` (54-66), no change detection, so every save makes new prices; writes `plans` (77); `revalidatePath("/start")` (83).
- `updateProductAction(formData: FormData)` (94-200): see 4.3.
- `setSalesTaxAction(formData)` (207-218): `switchSalesTax(mode, on, ctx.email)`, revalidates `/admin/pricing` (216).
- Uses `process.env.STRIPE_SECRET_KEY` directly (51, 141): admin pricing only ever writes LIVE Stripe ids. Never the sandbox.

### 4.3 What an admin edit of the Webline price does, end to end (web form)

1. Owner or manager opens `/admin/pricing`. `getAllProducts()` reads `products.*`. The Webline card shows `amount/100`, `compare_at_amount`, `monthly_amount`, `monthly_trial_days`, `active`.
2. Save posts to `updateProductAction` (actions.ts:94). Gate `requireAdminCapability("pricing.write")` (95).
3. Validation (107-120): amount >= 0, compare >= 0 or empty, and for a care product monthly > 0 and trial days an integer 1..365. Failure: redirect `?e=input`. No check that compare-at is above the amount (the API has one).
4. `getProduct("webline")` (122). Builds `update = { amount, compare_at_amount, active }` (129-133) and, because Webline has care, `monthly_amount, monthly_trial_days` (135-139).
5. If `STRIPE_SECRET_KEY` is set and the amount changed or `stripe_price_id` is empty (142): `syncProductToStripe` with `existing = { productId: stripe_product_id, priceId: stripe_price_id }`. Stripe: reuses product `stripe_product_id`, creates a new one-time CAD price, ARCHIVES THE OLD PRICE right away. Sets `update.stripe_product_id/stripe_price_id` (152-153). Stripe error: redirect `?e=stripe`, nothing written.
6. `reconcileProductCopy` on the one-time Stripe product (162-169): pushes `meta.stripe.name/description` if they drifted. Error only logged.
7. If the monthly amount changed or `stripe_monthly_price_id` is empty (172): `syncCarePlanToStripe` on the care product; new monthly price, old one archived (174-182). Error: redirect `?e=stripe`, nothing written (but step 5 already archived the old one-time price: trap T1).
8. One DB write: `products.update(update).eq("id","webline")` (189). `updated_at` set by trigger. Error: `?e=db` (after Stripe already moved: trap T1).
9. `revalidatePath("/webline")` via `meta.path` (195), `revalidatePath("/")` (197, the home page Webline block), `revalidatePath("/llms.txt")` (198). Redirect `?ok=1`.
10. Effects:
    - `/webline` (`revalidate = 600`, app/webline/page.tsx:21), home (`revalidate = 600`, app/page.tsx:23), `/llms.txt` (`revalidate = 3600`, route.ts:17) re-render with the new amount.
    - `/grow/welcome`, `/portal/plans`, `/portal/billing`, `/start` are `force-dynamic`, read live anyway.
    - NOT revalidated: `app/webline/opengraph-image.tsx` (reads `getDisplayProduct` at 17, has no `revalidate`/`dynamic` export). That image is also the Stripe product image URL (`${business.url}${meta.path}/opengraph-image`, actions.ts:149), set only when the Stripe product is first created.
    - Next live checkout: `prepareProduct` uses the new `stripe_price_id`. Care checkout uses the new monthly price; existing Care subscribers keep the archived price (Stripe still bills it).
    - Coupons scoped `product:webline` / `care:webline` keep working because the Stripe PRODUCT ids are reused (coupon-admin.ts:34-39 read product ids, not prices).
    - Sandbox: untouched. `stripe_test_price_id` still charges the old amount until someone runs Set up test catalog (`priceStillGood` compares amounts, test-mode-data.ts:67-75). The Test mode status still says ready, because it only checks the id is present (test-mode-data.ts:37-39; testMode/index.ts:136-138): trap T6.
    - No activity log, no admin notification, no audit of who changed a price (the tax switch does notify, `lib/stripe-tax.ts:111,132,199`; pricing does not).

### 4.4 Same edit through the mobile admin API

`PATCH /api/admin/v1/pricing/products/webline` (`app/api/admin/v1/pricing/products/[id]/route.ts:19-27`): `route({ method: "PATCH", capability: "pricing.write", body: z.unknown() })`, `getProductMeta(params.id)` else 404, `parseProductPatch(body, { hasCare })`, `updateProductSettings(requireDb(), meta.id, patch)`. `maxDuration = 60`.

- Body (`lib/admin-api/pricing/input.ts:47-63`): `{ amount?, compareAt?: number|null, monthly?, trialDays?, active? }`, integer CENTS (web form takes dollars), max 99,999,999 (20). `monthly` on a product without care: 400 "This product has no monthly plan." (52). Monthly 0 is allowed here (web requires > 0).
- `updateProductSettings(db, id, patch): Promise<{ product: PricingProductView; stripe: StripeSync }>` (`write.ts:180-323`):
  1. compare-at must exceed the amount, else 400 `compare_at` (194-199).
  2. Display settings first (`compare_at_amount`, `monthly_trial_days`, `active`), own DB write (201-222), kept even if a price later fails.
  3. Price changes collected (228-234). `stripeSecret("live")` (236). Without a key: amounts written to DB only (240-246).
  4. With a key: "reaches Stripe whole" adds a never-synced price (248-255). Each price: create in Stripe with `existing.priceId: null` (so nothing archived yet, 264-282), write the DB (293), on DB error archive the NEW price and throw (294-297), then archive the OLD price (298). This ordering is safer than the web action.
  5. `reconcileProductCopy` on the one-time product (306-312).
  6. Revalidates `meta.path`, `/`, `/llms.txt` when anything changed (314-319).
  7. Partial failure: 502 `stripe` with a message naming what was and was not saved (`stripeFailure`, 48-56; 321).
- Response `PricingProductView` (`view.ts:28-40`): `{ id, name, tagline, status: "selling"|"paused"|"not_in_stripe", amount, compareAt, monthly, currency, trialDays, active, inStripe }`. `stripe: "synced"|"skipped"`.

Other pricing routes:
- `GET /api/admin/v1/pricing` (`app/api/admin/v1/pricing/route.ts:12`, capability `pricing.view`) -> `getPricing(db)` (`view.ts:180-183`) -> `{ plans: PricingPlanView[], products: PricingProductView[], salesTax: SalesTaxView }`. `readProducts` (66-70) DROPS rows that have no config meta; `productViews` (132-135) orders by `productMeta` order. `readPlans` (59-63) drops plans not in `tierMeta`.
- `PATCH /api/admin/v1/pricing/plans/:id` (`plans/[id]/route.ts:18-21`) -> `updatePlanPrices(db, id, { monthly?, setup? })` (`write.ts:69-172`), per-price, revalidates `/start` (104, 169). `PricingPlanView` (`view.ts:16-24`): `{ id: TierId, name, monthly, setup, currency, inStripe, sort }`; `name` is `row.name` from the DB first (91).
- `PUT /api/admin/v1/pricing/sales-tax` (`sales-tax/route.ts:14-17`) -> `setSalesTaxMode` (`write.ts:333-340`).
- Permissions (`lib/admin-api/permissions.ts:38-40,147-158`): `pricing.view` = owner, manager, staff; `pricing.write` = owner, manager; `coupons.view` OMS; `coupons.write` OM; `testmode.view` and `testmode.write` = owner, manager. (PROMPT.md labels these screens "(owner)".)
- `GET /meta` pricing slice (`lib/admin-api/meta/pricing.ts:8-19`): `salesTaxStates`, `pricingProductStatuses`. Product statuses are generic; no per-product enum.

---

## 5. Revalidation on save (every path)

| Save | Paths revalidated | File:line |
|---|---|---|
| Web plan save | `/start` (force-dynamic, so effectively a no-op) | actions.ts:83 |
| Web product save | `meta.path`, `/`, `/llms.txt` | actions.ts:195-198 |
| Web tax switch | `/admin/pricing` | actions.ts:216 |
| API plan save | `/start` | write.ts:104, 169 |
| API product save | `meta.path`, `/`, `/llms.txt` | write.ts:315-318 |
| API tax switch | `/admin/pricing` | write.ts:338 |
| Web test catalog / purge | `/admin/test-mode`, purge also `/admin/clients` | test-mode/actions.ts:33, 41-42 |
| API test catalog / purge | `/admin/test-mode`, `/admin/clients` | testMode/index.ts:172, 189-190 |

`/` and `/llms.txt` are hardcoded because the home page and llms.txt carry the WEBLINE price (comments at actions.ts:196, write.ts:316). A new product's price on another page (for example Pilot on `/start`, Review Magnet on the home page or `/webline`) is only covered if that page is dynamic or is `meta.path`.

---

## 6. Test mode (Admin, Test mode) and `lib/test-mode-data.ts`

- `getTestModeStatus(): Promise<TestModeStatus>` (26-64): per `productMeta` entry, `oneTimeReady = Boolean(stripe_test_price_id)`, `monthlyNeeded = Boolean(meta.care)`, `monthlyReady = Boolean(stripe_test_monthly_price_id)` (31-42). `catalogReady` = every product ready (61). Presence only, never amount.
- `setupTestCatalog(): Promise<{ok:true; created: string[]} | {ok:false; error}>` (93-176). Per product in `productMeta` (102):
  - `getProduct(meta.id)`; **no row: silently `continue`** (103-104).
  - If the sandbox one-time price is missing, inactive or a different amount from `row.amount` (`priceStillGood`, 67-75): `syncProductToStripe` with the TEST secret, reusing `stripe_test_product_id` if it still exists (`productStillThere`, 77-85), `priceId: null` (old sandbox price not archived). Writes `stripe_test_product_id`, `stripe_test_price_id` (107-119).
  - If `meta.care` and `row.monthly_amount != null` and the sandbox monthly price is not good: `syncCarePlanToStripe` (121-132). Writes `stripe_test_monthly_product_id`, `stripe_test_monthly_price_id`.
  - One `products.update` per product (134-137).
  - Creates a sandbox billing portal configuration if none exists (143-171).
  - Never touches `plans` (no test columns). Never reconciles copy on a reused sandbox product.
- `purgeTestData()` (203-239): deletes `clients where is_test`, `admin_notifications where is_test`, `orders where not livemode`, `subscriptions where not livemode`, and disposable logins.
- Web page `app/admin/(dashboard)/test-mode/page.tsx`: capability `testmode.view` (39). Copy is hardcoded to Webline: 49 ("Buy Webline on the live site"), 52, 75, 85-86 ("Go buy Webline" link to `/webline`), 118 ("the same Webline and Webline Care"). Actions `setupTestCatalogAction` (actions.ts:25-35), purge (38-43), `switchTestModeAction`.
- API: `GET /api/admin/v1/test-mode` -> `getTestMode` (`lib/admin-api/testMode/index.ts:110-158`), `catalog: productMeta.map -> { productId, name, priceReady, carePlanReady }` (131-140); `POST /test-mode/catalog` -> `rebuildTestCatalog` (165-174), `maxDuration = 120`; `POST /test-mode/purge { confirm: true }` -> `purgeTestModeData` (184-192). Docstring at 160-163 says "Webline and Webline Care".

---

## 7. Coupons

- `lib/coupon-scopes.ts:17` `CouponScope = "monthly" | "setup" | "order" | \`product:${string}\` | \`care:${string}\``. `isOneTimeScope` (20-22: `setup` or `product:*`), `scopeProductId` (25-28), `scopeOptions()` (36-71) GENERATES `product:<id>` and `care:<id>` from `productMeta` (50-63), so the web admin picks up new products with no change. `scopeLabel` (74-82) handles removed products.
- `lib/coupon-admin.ts:21-42` `couponProducts(scope, plans, products)`: `monthly` -> every `plans.stripe_product_id`; `setup` -> every `plans.stripe_setup_product_id`; `product:<id>` -> that row's `stripe_product_id`; `care:<id>` -> that row's `stripe_monthly_product_id`. LIVE ids only. One product per scope, one care product per product id.
- `createCoupon(opts)` (58-147): Stripe coupon + promotion code (`lib/coupon-sync.ts:15-69`, `applies_to.products`, `metadata.scope`), then `coupons` insert; DB failure deactivates the code. `disableCoupon(id)` (155-175).
- Web form validation `app/admin/(dashboard)/coupons/actions.ts:17-25` `isKnownScope` is generic (`getProductMeta`, `meta.care`). Live key only (46).
- Mobile app scopes are HARDCODED: `lib/admin-api/coupons/scopes.ts:17` `COUPON_SCOPES = ["growth_monthly","growth_setup","webline","webline_care","anything"]`, mapping 24-30 (`webline -> "product:webline"`, `webline_care -> "care:webline"`), `isOneTime` 41, `isDealScope` 44, `couponScopeOptions()` 49-85 (reads `getProductMeta("webline")` at 50), served as `GET /meta couponScopes` (`lib/admin-api/meta/coupons.ts:10`). `couponView` returns null for any stored scope not in that list (`lib/admin-api/coupons/index.ts:79-81`), so codes for a new product are invisible in the app until the list grows. Create body uses `z.enum(COUPON_SCOPES)` (index.ts:178).
- Checkout: product checkout `allow_promotion_codes: true` (checkout.ts:208); care checkout too (310); plan checkout either a deal promo (one discount) or `allow_promotion_codes` (146-160).
- Coupons are live only: `withLiveCouponState` (coupon-data.ts:48-63) and `disableCoupon` use `STRIPE_SECRET_KEY`; no sandbox coupons, so a test checkout cannot redeem a scoped code.

---

## 8. docs/mobile-admin/PROMPT.md sections in this area

- Line 23: product intro ("Webline ... plus a required care plan, Webline Care").
- 411: Add client plan picker ("One-time products: Webline").
- 454: go live `care_required` for Webline.
- 569-575 `### 8.12 More: Pricing (owner)`: Products card is described as Webline only (574): one-time fee, compare-at, "Webline Care monthly", first charge after, Purchasable.
- 577-583 `### 8.13 More: Coupons (owner)`: scopes come from the API.
- 589-594 `### 8.15 More: Test mode (owner)`: "buy Webline", catalog per product (price ready, care plan ready).
- 672: `GET /meta` lists "plans and products (ids, names)", "coupon scopes".
- 816+ `## 14. Change log` (last entry 823, 2026-11-27).
Memory rule: every admin change ends with a ready-to-paste prompt for the Tekmadev Admin app session and a PROMPT.md + change log update.

---

## 9. Every hardcode a new product must be added to (this area and its direct readers)

| File:line | What is hardcoded | Needed for |
|---|---|---|
| `config/products.ts:26` | `ProductId = "webline"` | all three |
| `config/products.ts:83-128` | `productMeta` has only Webline | all three |
| `config/products.ts:104-105` | `submitMessage` promises a portal invite (per product, but the type forces every product to have one) | Review Magnet |
| `config/products.ts:44-45` | `guarantee: false` literal type | fine |
| `config/products.ts:46-51` | `onboarding` required on every product | Review Magnet (no onboarding) |
| `app/admin/(dashboard)/pricing/page.tsx:66-70, 74, 105, 131-134, 166` | Webline model copy: "One-time fee", Care note, "Run the Webline migration", "Book a call button" | all three |
| `app/admin/(dashboard)/pricing/actions.ts:196-198` | revalidates `/` and `/llms.txt` because of Webline | Pilot (`/start`), Review Magnet (wherever shown) |
| `app/admin/(dashboard)/pricing/actions.ts:149`, `lib/admin-api/pricing/write.ts:269`, `lib/test-mode-data.ts:113` | Stripe image URL `${business.url}${meta.path}/opengraph-image` | Pilot (`/start` has no opengraph-image; `ls app/start` = page.tsx only), Review Magnet |
| `lib/admin-api/pricing/write.ts:316-318` | same revalidation | as above |
| `lib/admin-api/pricing/index.ts:2-3`, `view.ts:65` | docs say "Webline" | cosmetic |
| `lib/admin-api/coupons/scopes.ts:17, 24-30, 41, 44, 50-52, 66-77` | app coupon scopes | all three |
| `app/admin/(dashboard)/test-mode/page.tsx:49, 52, 75, 85-86, 118` | Webline copy and link | all three |
| `lib/admin-api/testMode/index.ts:160-163` | docstring | cosmetic |
| `app/llms.txt/route.ts:168` | `getDisplayProduct("webline")` | if new products should be in llms.txt |
| `components/sections/Webline.tsx:16`, `app/webline/page.tsx:54`, `app/portal/(app)/plans/page.tsx:42`, `app/grow/welcome/page.tsx:119` | `getDisplayProduct(WEBLINE_ID)` | Webline Plus line, Review Magnet inclusion |
| `lib/admin-api/clients/core/enums.ts:28` | `PLAN_IDS = ["convert","grow","lets-talk","webline"]` (validates `planId` in `writes.ts:184, 285, 659`, `serialize.ts:84, 313`) | Pilot (if it becomes a `clients.plan_id`) |
| `lib/admin-api/clients/core/labels.ts:110-113` | `planOptions` maps EVERY `productMeta` entry to a client plan option typed `id: AppPlanId`. Widening `ProductId` without adding the id to `PLAN_IDS` is a compile error, and adding it makes Review Magnet and Webline Plus appear as client plans in the app's Add client picker | all three (filter to products that are plans) |
| `lib/admin-api/billing/index.ts:279` | fallback `getProductMeta("webline")?.care?.name` | Webline Plus |
| `lib/client-provisioning.ts:274` | `product?.id === "webline"` gates the invite | Pilot, Review Magnet (other map) |
| `lib/checkout.ts:199` | `quantity: 1` | Review Magnet |
| `lib/checkout.ts:222` | "Test mode covers Webline only" (plans) | Pilot credit flow |
| `supabase/migrations/20260915000001_webline_care_plan.sql:42` | `subscriptions.kind in ('plan','care')` | Webline Plus (fits `care`) |
| `docs/mobile-admin/PROMPT.md:23, 411, 574, 591` | Webline only | all three |
| `config/pricing.ts:125` | `name: "Let's Talk"` | Scale rename |
| DB `plans.name` for `lets-talk` | shown first by `page.tsx:192` and `view.ts:91` | Scale rename (also `docs/3.5/PLAN.md:499`) |

Generic already (no change needed): `lib/coupon-scopes.ts` options, web coupon `isKnownScope`, `getAllProducts`, `ProductForm` per row, `updateProductAction` / `updateProductSettings` (keyed by meta), `syncProductToStripe`, `setupTestCatalog` loop, `getTestModeStatus` loop, `getTestMode` catalog, `readProducts`/`productViews`, `productIds()`.

---

## 10. Assumptions that break, per new product

### (a) Review Magnet has no portal account
- `ProductMeta.onboarding` and `checkout.submitMessage` are required and Webline-shaped (`config/products.ts:46-57`). The type needs a "no account" flag; provisioning (`lib/client-provisioning.ts:274`) and the webhook decide, not this area.
- `config/products.ts:19-21`: "a product id doubles as a `clients.plan_id`". A Magnet buyer must not become a client with `plan_id = "review-magnet"`.
- Admin pricing is fine (one-time price only). Test mode builds it automatically, but the Test mode page only links `/webline` (page.tsx:85-86), so there is no way to rehearse it from the page.
- Orders list labels (`getProductMeta(o.product_id)?.name`, testMode/index.ts:146) work.

### (b) Webline Plus is a care level, not a standalone product
Every layer assumes ONE care plan per product row:
- `ProductMeta.care` singular (`config/products.ts:62-80`).
- One `monthly_amount`, one `stripe_monthly_product_id/price_id`, one `stripe_test_monthly_*` per row (migrations 20260915000001:17-23, 20260918000002:14-18; `ProductRow` 13-23).
- `productIds()` returns one `monthlyPriceId` (`stripe-mode.ts:66-92`); `prepareCarePlan(productId)` uses it (checkout.ts:271-279).
- `syncCarePlanToStripe` reads `opts.meta.care` (product-sync.ts:82).
- Coupon scope `care:<productId>` maps to one `stripe_monthly_product_id` (coupon-admin.ts:37-39); app scope `webline_care` (scopes.ts:28).
- Test catalog builds one care price per meta (test-mode-data.ts:121-132); status has one `monthlyReady` (38-39) / `carePlanReady` (testMode/index.ts:138).
- Admin form renders one care block (page.tsx:128-163); API view has one `monthly`/`trialDays` (view.ts:28-40); patch has one `monthly` (input.ts:52).
- Plus also has a $497 SETUP, and the care checkout is subscription mode with one line item (checkout.ts:299); the one-time product checkout is payment mode. Today no checkout charges "setup + monthly" except plans (`prepareSubscription` adds a setup price line, checkout.ts:158).
- Modelling options the architect must pick between:
  1. A second `products` row (for example `webline-plus`) with `amount` = setup and `care` meta. Zero change to sync, admin, API, test mode and web coupons; app coupon scopes need two entries. But the client's `plan_id` stays `webline`, and everything that finds "the client's care plan" via `getProductMeta(client.plan_id).care` (portal billing, go-live `care_required`, `lib/admin-api/billing/index.ts:279`) finds Webline Care, not Plus. `meta.path` would be `/webline` (shared page, revalidated anyway). The "Purchasable" flag and "One-time fee" label are misleading for it.
  2. Extra columns on the `webline` row (`plus_monthly_amount`, `stripe_plus_*`, `stripe_test_plus_*`): touches every function in section 3, 4, 6, 7.
  3. A `care_levels` table (product_id, level, amounts, live and test Stripe ids). Cleanest data model, most new code.
- `subscriptions.kind = 'care'` with `product_id` fits options 1 and 3. An upgrade from Care to Plus is a subscription price swap; the Stripe portal has `subscription_update: { enabled: false }` (test-mode-data.ts:167, and the live config per memory), so it must be done by code or by the owner.

### (c) Review Magnet has a quantity and ships physically
- `prepareProduct` hardcodes `quantity: 1`, no `adjustable_quantity`, no `shipping_address_collection`, no shipping rate (checkout.ts:195-212).
- `orders` has no quantity and no shipping columns (migration 20260912000001:53-96); only `raw jsonb`.
- `syncProductToStripe` sets no `tax_code` (product-sync.ts:40-46). GST/HST on a tangible good shipped to a province differs from a service; `lib/stripe-tax.ts:164` only checks the account default `defaults.tax_code`. Verify with Stripe docs before building.
- Price is per unit, so a coupon `product:review-magnet` applies per line as Stripe defines it. Fine.
- "1 included with Webline, 2 with Convert and Grow" is fulfilment, not a price. Nothing in pricing, `products` or `plans` records an included quantity; it belongs in config (meta) and in fulfilment, not in Stripe.
- Admin pricing has no field for shipping cost, max quantity or stock.

### (d) Pilot provisions a client with its own onboarding
- One-time sync is fine. `meta.path` is the problem: Pilot is sold on `/start` only, which has no opengraph-image (Stripe image URL 404) and is force-dynamic (revalidation moot). `getDisplayTiers` is the only `/start` read today; `/start` must also read `getDisplayProduct("pilot")`.
- "Unlisted": there is no `listed` flag. `active` means purchasable (`getDisplayProduct` 82). Nothing lists products automatically except the admin, test mode and coupon scopes, so unlisted is the default as long as no public page reads it.
- "Credited toward setup if they buy Convert or Grow": NO mechanism exists. Options and their limits:
  - A coupon via `createCoupon` with scope `setup` (`couponProducts` gives all plans' setup products) and `amount_off` = what they paid. A promotion code is a shareable string; `createCouponInStripe` does not set the Stripe `customer` restriction, and plan checkout allows only one discount (checkout.ts:146-157), and a deal link drops the setup line entirely.
  - A Stripe customer balance credit on the Pilot customer, which needs the plan checkout to reuse that customer.
  - Either way, test mode cannot rehearse it: plan checkouts are refused in test mode (checkout.ts:219-223) and coupons are live only.
- Pilot as `clients.plan_id` needs `PLAN_IDS` (`lib/admin-api/clients/core/enums.ts:28`) and onboarding templates scoped `{pilot}` (template pattern: migration 20260912000001:146-170). Then a later upgrade to Convert/Grow changes `plan_id` on the same client.

### Tier metadata changes (Convert, Grow, Scale, no guarantee)
- `TierMeta.guarantee` (config/pricing.ts:28) is still read at `lib/client-provisioning.ts:160-161,181-182` and `lib/admin-api/clients/core/labels.ts:111` (re-checked 2026-11-27; the portal plans page and PricingTiers no longer read it after Phase 1, PLAN.md:633 is stale there). Removing the field breaks those two at compile time, and the mobile app reads `guarantee` on plan options (PROMPT.md:411), so the API field should stay (always false) even if the config field goes.
- Scale: change `config/pricing.ts:125` AND `plans.name` for `lets-talk` (admin shows DB name, page.tsx:192, view.ts:91). Existing Stripe product names (`Tekmadev Let's Talk`, if one was ever created by `createPlanMonthlyPrice`, plan-sync.ts:86) are not renamed by any code.

---

## Risks and traps

- **T1 (pre-existing bug, web product save).** `updateProductAction` archives the old one-time price inside `syncProductToStripe` (product-sync.ts:57-63) BEFORE the care sync (actions.ts:172-187) and before the DB write (189). If the care sync throws or the DB write fails, the action redirects with nothing saved, but `products.stripe_price_id` still points at the now ARCHIVED price, so checkout for that product fails until the next successful save. The notice then says "Saved to the site" (page.tsx:19), which is untrue. The API path (write.ts:257-301) does it right (create, write, then archive). Any new product saved from the web form inherits this. Same shape in `updatePlanAction` (syncPlanToStripe archives at plan-sync.ts:61-64 before `plans.update` at actions.ts:77).
- **T2. Web and API disagree.** Web: dollars, monthly must be > 0, no compare-at > amount check, every plan save makes new prices. API: cents, monthly may be 0, compare-at check, change detection. A new product field must be added to both, plus `PricingProductView`, plus PROMPT.md 8.12.
- **T3. Web shows DB rows, API shows config rows.** `page.tsx:75` renders every `products` row (a row without meta shows no care block); `readProducts` (view.ts:66-70) hides rows without meta. Ship the migration and the config entry together.
- **T4. `plans` and `coupons` DDL are not in the repo.** A migration that alters `plans` (for example test columns or a Scale rename) has no CREATE to read in git; inspect the live schema first.
- **T5. Admin pricing is live only.** It writes `stripe_*` live ids with `STRIPE_SECRET_KEY` (actions.ts:51,141; write.ts:96,236). The sandbox is only built by Set up test catalog.
- **T6. Test catalog says "ready" when it is stale.** Status checks id presence (test-mode-data.ts:37-39, testMode/index.ts:136-138), not amount. After any price change, or after adding a product, the owner must run Set up test catalog. And `setupTestCatalog` skips a product with no row silently (103-104), so a missing migration looks like "not ready" forever with no error.
- **T7. Care copy never reaches Stripe after creation** (section 3). Webline Plus as a new care product gets its description once; later edits need code (reconcile against `meta.care` with `stripe_monthly_product_id`, live and test) or the Stripe dashboard.
- **T8. Stripe image and descriptor are create-only.** `images` and `statement_descriptor` are set only on `products.create` (product-sync.ts:43-44, 92) and never reconciled.
- **T9. App coupon scopes are a closed enum.** New product codes made on the web disappear from the app (`couponView` null). `isOneTime` and `isDealScope` must be extended by hand.
- **T10. No price audit.** Price saves write no activity log and no admin notification.
- **T11. Revalidation is Webline-specific.** `/` and `/llms.txt` are hardcoded; `app/webline/opengraph-image.tsx` is never revalidated.
- **T12. Prices are DB, not code.** Seed defaults in a migration with `on conflict do nothing`; `defaultAmount` in config is only a fallback when the DB is unreachable (config/products.ts:96-97). The memory rule "read the products table, never memory" applies. Spec prices: Webline Plus $297/mo + $497 setup (setup still "owner to confirm"), Review Magnet $197, Pilot $1,497.
- **T13. `active` defaults to true**, but `purchasable` needs a live `stripe_price_id`, so a seeded product is not sellable until the owner presses Save in Admin, Pricing (web: actions.ts:142 `!row.stripe_price_id`; API: write.ts:248-255).
- **T14. No em dashes** anywhere (owner rule), including Stripe descriptions and seed text.
- **T15. `ProductId` widening is not free.** `ProductId` itself is used only at `config/products.ts:29`, but `lib/admin-api/clients/core/labels.ts:112` assigns every `productMeta` id to `AppPlanId` (`enums.ts:28-29`). A new id fails `tsc` until `PLAN_IDS` grows, and growing `PLAN_IDS` turns every product into a client plan in the app. Add a meta flag (for example `isPlan`) and filter there.

---

## How to add a product here, step by step

1. **Decide the shape** (architect): for Webline Plus pick option 1, 2 or 3 in 10(b). For Review Magnet add meta fields for quantity, shipping and "no account". For Pilot add "unlisted" and the credit mechanism.
2. **Config** `config/products.ts`: widen `ProductId` (26), add a `ProductMeta` entry to `productMeta` (83-128) with `id, name, path, tagline, stripe {name, description, statementDescriptor <= 22 chars}, defaultAmount (cents, equal to the seed), currency "cad", guarantee false, onboarding, checkout, care?`. Make optional the fields that do not apply (onboarding, portal invite text). `productMeta` order is the order in the admin API, test mode and coupon options.
3. **Migration** `supabase/migrations/2026MMDD000001_<name>.sql`: `insert into public.products (id, name, currency, amount, monthly_amount, monthly_trial_days, active, sort_order) values (...) on conflict (id) do nothing;` (sort_order after Webline's 10). No Stripe ids. Add any new columns (`quantity`, shipping on `orders`, or the care-level model). Test columns already exist for every row. Onboarding templates scoped `{<id>}` if the product provisions a client (Pilot). If the product becomes a `clients.plan_id`, check every `plan_id` consumer.
4. **Stripe sync**: no change for a one-time product (`syncProductToStripe`). For a care level, extend `syncCarePlanToStripe` or add a sibling per the chosen shape. Consider `tax_code` for a physical good and reconciling the care copy (T7). Make the Stripe image URL safe for products without an opengraph-image route.
5. **Admin web** `app/admin/(dashboard)/pricing/page.tsx`: the card appears automatically (per row). Fix labels per product (setup vs one-time vs each), the care note (131-134) from meta, the intro (66-70). In `actions.ts`, fix T1 (create, write, then archive, like the API), and revalidate the paths that show this product (move `/` and `/llms.txt` into meta, for example `meta.revalidate: string[]`).
6. **Admin API** `lib/admin-api/pricing/*`: generic for one-time products. Add any new field to `PricingProductView` (view.ts:28-40), `productPatchSchema` (input.ts:47-56), `updateProductSettings` (write.ts:180-323), and the same revalidation list.
7. **Coupons**: web is automatic. App: extend `COUPON_SCOPES`, `STORED`, `isOneTime`, `isDealScope`, `couponScopeOptions` in `lib/admin-api/coupons/scopes.ts`.
8. **Test mode**: catalog is automatic. Update page copy and links (test-mode/page.tsx:49-118) so each product can be rehearsed, and the API docstring.
9. **Readers**: `/start` reads Pilot via `getDisplayProduct`, `/webline` reads the Plus line and the included Magnet, `llms.txt` if wanted (route.ts:168).
10. **Mobile app**: update `docs/mobile-admin/PROMPT.md` 8.12 (574), 8.13, 8.15 (591), line 23, 411, the change log (816+), and write the ready-to-paste prompt for the Tekmadev Admin app session.
11. **Owner steps** (owner checklist): apply the migration; open Admin, Pricing and press Save on each new product (creates the live Stripe product and price; card shows "Live in Stripe"); set the real price there; run Admin, Test mode, Set up test catalog; rename `lets-talk` to Scale in `plans.name` if not done by migration; edit the Care descriptions in Stripe until T7 is fixed.
