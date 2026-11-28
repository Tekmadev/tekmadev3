# Phase 2 map, area b: webhook and provisioning

Read only. No code, database or Stripe object was touched. Every line number
below was confirmed with `rg -n` or a direct read on branch release/3.5
(HEAD a1708f2). Template state is from the migrations; the live
`onboarding_task_templates` table can differ, because staff edit templates in
the admin. Check it with a read query before relying on it.

Files read: app/api/webhooks/stripe/route.ts, lib/orders-data.ts,
lib/client-provisioning.ts, lib/onboarding-data.ts, lib/client-ops.ts,
lib/clients-data.ts (care + welcome helpers), lib/mail/welcome.ts,
lib/meta-conversions.ts, lib/meta-capi.ts, lib/admin-notify.ts,
lib/checkout.ts, config/products.ts, config/agreements.ts,
supabase/migrations/20260910000001, 20260912000001, 20260915000001,
20260918000002, plus callers in app/portal/(app)/actions.ts and
lib/admin-api/clients/core/*.

---

## 1. What the checkout puts on the session (the webhook's only input)

lib/checkout.ts

| Session | Built by | mode | metadata | Other |
|---|---|---|---|---|
| One-time product | `prepareProduct(input)` 172-215 | `payment` | `{ product: meta.id, ...utm/click ids }` (182) on session, PaymentIntent (211) and invoice (203) | `line_items: [{ price, quantity: 1 }]` (199), `customer_creation: "always"` (200), `invoice_creation` (201), custom field `business_name` (83-92, via `common` 95-104), `client_reference_id` only when the portal passes `clientReferenceId` (102) |
| Tier | `prepareSubscription(stripe, input)` 110-163 | `subscription` | `{ tier, ...utm, deal? }` (120, 155) on session and `subscription_data` (138) | setup price as a second line (158), 30 day trial (128) |
| Care plan | `prepareCarePlan(input: CarePlanInput)` 271-324 | `subscription` | `{ kind: "care", product: meta.id, client_id, order_id? }` (288-293) on session and `subscription_data` (305) | one recurring line `monthlyPriceId` (299), `trial_end` from `careFirstChargeAt` (245-251, 307), `client_reference_id = client.id` (301), reuses the client's Stripe customer (300). No utm, no `mctx`. |

`prepareCheckout(stripe, input)` 217-225 routes on `input.product` first; tiers
refuse test mode (221-223), products work in both modes through
`productIds(row, mode)` (lib/stripe-mode.ts 70-92).

Entry points: public `/api/checkout` (app/api/checkout/route.ts 42 rejects an
unknown `body.product` via `getProductMeta`), portal
`startCheckoutAction` (app/portal/(app)/actions.ts 562-615, leads only: 565
refuses any client whose status is not `lead`), portal
`startCarePlanAction` (actions.ts 627-680).

---

## 2. Webhook event branches, app/api/webhooks/stripe/route.ts

`POST(req)` 569-826. Order of work:

1. 570-590 signature: `verifyEvent(body, sig)` 384-408 tries the live then the
   test secret (`webhookSecret(mode)`, `stripeFor(mode)` from
   lib/stripe-mode.ts); refuses an event whose `livemode` disagrees with the
   secret (394-398). Failure: `notifyAdmins` `stripe.webhook_signature_failed`
   at most once an hour (579-588), 400.
2. 593-597 no Supabase: 200 and nothing stored.
3. 607 `after(() => runCrmOutbox(...))` drains CRM jobs after the response.
4. 609-809 the branches below, inside one try. 810-823 any throw:
   `notifyAdmins` `stripe.webhook_error` (dedupe `stripe_err:${event.id}`) and
   **500**, so Stripe retries for days.

| Event | Lines | Handler | Writes |
|---|---|---|---|
| `checkout.session.completed` | 610-687 | `reportPurchaseToMeta(s)` 612 always first, then by mode | see 2a-2c |
| . `mode=subscription && metadata.kind==="care"` | 614-617 | `handleCareSession(stripe, s)` 210-291 | `subscriptions` upsert, `onboarding_tasks`, `clients.stripe_customer_id`, `client_activity`, `client_notifications` |
| . `mode=payment` | 619-625 | `handleOrderSession(stripe, s, paid or pending)` 51-134 | `orders`, then everything `provisionClient` writes, `admin_notifications` |
| . anything else (tier subscription) | 627-687 | inline | `subscriptions` upsert (629-649, `tier` from metadata 637), `notifyAdmins subscription.created` (651-661), `provisionClient({ plan_id: s.metadata.tier, subscription_id })` (666-686) |
| `checkout.session.async_payment_succeeded` | 688-690 | `reportPurchaseToMeta` + `handleOrderSession(..., "paid")` | same as payment |
| `checkout.session.async_payment_failed` | 691-692 | `handleOrderSession(..., "failed")` | `orders.status = failed`, `order.payment_failed` notification |
| `charge.refunded`, `charge.dispute.created` | 693-694 | `handleChargeEvent(event)` 294-366 | `orders` patch, `admin_notifications`, `client_activity` |
| `invoice.paid`, `invoice.payment_failed` | 695-696 | `notifyInvoice(event)` 534-563 | `admin_notifications` only (skips the first invoice, 544) |
| `customer.subscription.created/updated/deleted` | 697-809 | inline + `notifySubscriptionChange` 417-526 | `subscriptions` upsert (711-732), `clients.status = churned` on delete (746-748), `client_activity`, `client_notifications` |

Note: the async-payment branches have no care or tier path. They only ever
call `handleOrderSession`. Checkout is card only, so they should not fire
today.

### 2a. handleOrderSession(stripe: Stripe, s: Stripe.Checkout.Session, status: OrderStatus) 51-134

1. 52 `productId = s.metadata.product` as a raw string. **Not validated**
   against `getProductMeta`.
2. 55-64 retrieves the PaymentIntent with `latest_charge` to read
   `payment_method_details.type`.
3. 66 `getOrderBySession(s.id)`; 67 `orderFromSession(s, { productId, paymentMethodType, status })`.
4. 68-71 keeps an earlier `paid_at` and never downgrades a FINAL status
   (`FINAL` 42: refunded, partially_refunded, disputed).
5. 72 `upsertOrder(row)` on `stripe_checkout_session_id`. Throws on DB error
   (orders-data.ts 117), which becomes the 500 above.
6. 77 gate: `order.status === "paid" && order.email`.
7. 78 business name: `order.business_name || order.name || email domain || "New client"`.
8. 80-92 `provisionClient({ client_id: s.client_reference_id, business_name, email, name, phone, plan_id: productId, stripe_customer_id, order_id: order.id, actor_type: "system", is_test: !s.livemode })`.
   A throw is caught (93-96): logged and `notifyProvisionFailed(s, email, err)`
   137-148 (`client.provision_failed`, dedupe `provision_failed:${s.id}`). The
   webhook still answers 200, so Stripe does **not** retry provisioning.
9. 104-133 unless the existing order was FINAL: `notifyAdmins` with event
   `order.paid` / `order.payment_failed` / `order.pending` (110), title uses
   `getProductMeta(productId)?.name ?? "a one-time purchase"` (107), url to the
   client or `/admin/subscriptions` (118), dedupe `order:${s.id}:${order.status}` (123),
   `data.product = productId` (126).

### 2b. handleCareSession(stripe: Stripe, s: Stripe.Checkout.Session) 210-291

1. 213 `clientId = metadata.client_id || client_reference_id`.
2. 214 `meta = getProductMeta(s.metadata.product)` (the parent product, e.g. webline).
3. 219-225 retrieves the subscription.
4. 230-248 upserts `subscriptions` on `stripe_subscription_id`: `kind: "care"`,
   `tier: null`, `product_id: meta?.id ?? null`, `client_id`, `status`,
   `current_period_end` (`periodEndOf` 178-182), `amount_total` =
   first item's `unit_amount` or session total (242), `livemode`, `raw`. 249
   throws on error (500, retry).
5. 251-257 no client id or no client: stop. Mode mismatch (`client.is_test`
   vs `s.livemode`): logged and skipped.
6. 258-260 backfills `clients.stripe_customer_id`.
7. 262-263 **the care task tick**: `getActiveOnboarding(client.id)` then
   `completeTaskByKey(onboarding.id, meta.care.taskKey, "stripe")`.
   `taskKey` is `"webline.welcome.care_plan"` (config/products.ts 123).
8. 265 `planName = meta.care.name` ("Webline Care").
9. 271-279 `logActivity` `care.started` (visibility client).
10. 280-290 `createNotification` `care_started`, action `/billing`.

No `notifyAdmins` for a new care plan here (the `customer.subscription.created`
branch only notifies on cancel / status transitions, 471-525).

### 2c. Subscription lifecycle 697-809

- 704 `careColumns(sub.metadata)` 195-202: `kind: "care"` only when
  `metadata.kind === "care"`; `product_id` only if `getProductMeta(meta.product)`
  knows it (199), else null; `client_id` from metadata.
- 711-732 upsert: `tier` null for care (715), cancellation columns, `livemode`.
- 734 `notifySubscriptionChange(event, sub, scheduled, endsAt, isCare, careClientId)`
  417-526: label `"care plan"` vs `"<tier> subscription"` (426); events
  `subscription.canceled` 471-482, `subscription.cancel_scheduled` /
  `cancel_undone` 491-501, `subscription.past_due` / `recovered` 503-525.
- 739-741 client = by `care.client_id`, else by Stripe customer.
- 743 same-mode guard.
- **746-748: any `customer.subscription.deleted` (care or tier) sets the
  client to `churned`.**
- 749 label = `getProductMeta(care.product_id)?.care?.name ?? "Care plan"`.
- 772-786 `logActivity billing.subscription_*`; 787-804 client notification on
  a cancel flip, with the "move to hosting in your name" line for care (797-799).

### 2d. handleChargeEvent(event: Stripe.Event) 294-366

- 296-298 finds the order by `payment_intent` (`getOrderByPaymentIntent`).
- 299-318 no order row (tier or care charges): only `notifyAdmins`
  `order.disputed` / `order.refunded`, url `/admin/subscriptions`, dedupe
  `evt:${event.id}`.
- 322-330 refund: `amount_refunded`, `status` refunded or partially_refunded,
  `refunded_at`. 331-333 dispute: `status = disputed`.
- 338 `updateOrder`; 340-354 `notifyAdmins`; 355-365 `logActivity` on the client.
- Nothing reverses provisioning, the onboarding run, or the client status on a
  refund or dispute. Nothing reverses a Pilot credit either (there is none yet).

### 2e. reportPurchaseToMeta(s) 157-176 and lib/meta-conversions.ts

- 160 skipped for sandbox; 161 skipped unless `payment_status === "paid"` and
  `metadata.mctx` exists (set only with ad consent).
- `reportPurchase({ contextId, sessionId, email, name, phone, amountTotal, currency, item })`
  lib/meta-conversions.ts 93-116: skips `amountTotal <= 0` (103);
  `eventId = purchaseEventId(sessionId)` = `purchase:${sessionId}`
  (lib/meta-events.ts 11); **`sourceUrl` hardcoded `${business.url}/start`** (109);
  `value = amount_total / 100` (110, the session total, tax included);
  `currency` default `"cad"` (111); `custom = { content_name: item }` (112) where
  `item = metadata.product ?? metadata.tier` (route.ts 171). No `contents`,
  `num_items` or `content_ids`.
- lib/meta-capi.ts `sendMetaEvent(input)` 75-...: claims a row in
  `ad_conversion_events` (121-135, unique on platform+event+event_id) before
  sending, so retries cannot double count. `custom_data` = custom + value +
  currency uppercased (151-153).
- Care sessions carry no `mctx` (checkout.ts 288-293), so a care plan or any
  setup fee charged in a care session is never reported as a Purchase.

---

## 3. lib/orders-data.ts

- `OrderStatus` 10; `OrderRow` 12-52 (no quantity, no line items, no shipping,
  no fulfillment columns).
- `orderFromSession(s, extra: { productId; paymentMethodType; status })` 62-108:
  reads metadata utm (66-68) and click ids (69-73), `business_name` custom field
  (74), promotion code (77-78), amounts from the session totals (91-95),
  `paid_at = now` only when status paid (104), `livemode` (105), `raw` (106).
- `upsertOrder(row)` 111-119 conflict key `stripe_checkout_session_id`, throws.
- `getOrderBySession` 121, `getOrderByPaymentIntent` 126, `updateOrder` 131.
- `getLatestOrderForClient(client)` 143-175: newest order of **any product**,
  same mode, by client_id, then Stripe customer, then email. It feeds the care
  plan's start clock (actions.ts 642-643, checkout.ts 281).
- `listOrders` 178 (live only), `paymentMethodLabel` 191, `paidThroughProvider` 217.

DB (migration 20260912000001): `orders.product_id text references products(id) on delete set null`;
unique `stripe_checkout_session_id` and `stripe_payment_intent_id`; status CHECK
of the six values. 20260918000002 adds `orders.livemode`.

---

## 4. lib/client-provisioning.ts

`provisionClient(input: ProvisionInput): Promise<ProvisionResult>` 118-309.
`ProvisionInput` 49-68 (`plan_id` is the only product signal; `order_id`,
`subscription_id`, `send_invite` default true, `is_test`).

1. 120 `tier = getTierMeta(plan_id)`; 122 `product = getProductMeta(plan_id)`.
2. 130-146 find the client, same mode only: `client_id` (mode mismatch
   **throws**, 137-141), then `getClientByStripeCustomer`, then
   `getClientByEmail(email, isTest)`.
3. 149-174 new client: `createClient({ business_name, is_test, primary_email, primary_phone, plan_id, stripe_customer_id, lead_id, status: "pending", source: "stripe" | "admin", guarantee_eligible: tier?.guarantee ?? false, guarantee_status, created_by })`,
   `logActivity client.created` ("Account created (plan_id)").
4. 175-186 existing client: backfill only. **`plan_id` is written only when the
   client has none (179-183).** A second purchase never changes `clients.plan_id`.
5. 190 `linkDemoRequestsToClient`.
6. 193-198 links `subscriptions.client_id` (by row id) and `orders.client_id`.
7. 201-207 `upsertMember({ client_id, email, name, role: "owner", invited_by })`
   into `client_members`.
8. 210-248 onboarding:
   - 211 `hasKickoff = !product` (a product starts with false).
   - 212 `getActiveOnboarding(client.id)` (newest run with `completed_at` null).
   - none: 214 `liveDays = product?.onboarding.targetLiveDays ?? 14`;
     215-220 `createOnboardingRun({ client_id, plan_id: client.plan_id, created_by, target_live_date })`.
     **Uses `client.plan_id`, not `input.plan_id`.** 221 hasKickoff from the
     tasks; 224-227 completes `intake.business_profile` if an intake was
     submitted; 228-230 lead set to `converted`; 233 `ensureSupportingRows`;
     234-242 `logActivity onboarding.started`; 243-245 status pending/lead ->
     `onboarding`.
   - an active run exists: 247 `ensureSupportingRows(client, listTasks(run))`
     only. **No second run is created for a second purchase.**
9. 250-264 invite: only when `send_invite !== false` and the member is
   `invited` and never accepted: `sendPortalInvite(email, name)` 92-116
   (Supabase `generateLink` invite, falling back to recovery for an existing
   auth user; email from lib/mail/portal-invite.ts via `sendMail`), then
   `logActivity member.invited` / `member.invite_failed`.
10. 266-306 only on a new run (`createdOnboarding`):
    - 274 **`if (shouldInvite && product?.id === "webline")`** builds
      `weblineWelcomeEmail` (277-289) with care name and price from
      `getDisplayProduct(product.id)` (276) and `formatMoney(..., { code: true })`.
    - 295-305 `createNotification({ template_key: "welcome", email?: weblineWelcome, subject: "Welcome to Tekmadev, ...", body by hasKickoff, action_url: "/onboarding" })`.

`ensureSupportingRows(client, tasks)` 315-341 (private):
- `access_grant` tasks: one `client_access_grants` row per provider in
  `payload.provider` (319-324, `accessProvider(provider)` from
  lib/access-providers.ts).
- `esign` tasks: `payload.agreement_kind` (326) looked up in
  `AGREEMENTS` (config/agreements.ts 38); unknown kind is skipped silently
  (328); creates `client_agreements` with `kind = def.kind`, title, version,
  url and `agreementHash(kind, version, url)` 343-345.

`inviteMember` 348-377 is the teammate path (not used by the webhook).

Other `provisionClient` caller: admin "Add client"
lib/admin-api/clients/core/writes.ts 201-213 (plan_id from the form; the
allowed ids are `PLAN_IDS` in lib/admin-api/clients/core/enums.ts 28).

---

## 5. lib/onboarding-data.ts

- `STAGES` 37-46 (welcome, intake, kickoff, build, review, go_live,
  optimizing, complete). Stage set is global; a product cannot add a stage.
- `getActiveOnboarding(clientId)` 282-292: newest uncompleted run.
- `createOnboardingRun(input: { client_id; plan_id; kind?; created_by?; target_live_date? })`
  332-385: inserts `client_onboardings` (`kind` defaults `"initial"`, 348;
  `"upgrade"` exists in the type at 59 but nothing creates it), then
  **357-359 template filter: `t.plan_ids.length === 0 || t.plan_ids.includes(plan_id)`**
  over active templates, copies each into `onboarding_tasks` with
  `due_at = now + due_offset_days` (374) and the template `payload` (375).
- `completeTaskByKey(onboardingId, key, by)` 508-515: sets done where key
  matches and status is not done. Returns void and **does not check the
  supabase error**; a missing key is a silent no-op.
- `taskProgress` 523-528, `stagesInRun(tasks)` 542-545 (stages that have at
  least one task, so Webline shows five steps), `derivedStage` 547-558.

Seeded templates and what a new plan id inherits:

- Universal (`plan_ids = '{}'`) after migration 20260912000001 scoped the
  growth ones: `intake.business_profile`, `intake.brand_assets`,
  `intake.access_domain`, `build.website`, `review.website`, `go_live.publish`
  (seeded in 20260910000001 547-622). **Any new plan id, including
  `review-magnet` and `pilot`, gets these six website tasks.**
- Growth only (`{convert,grow,lets-talk}`): welcome.sign_agreement,
  welcome.book_kickoff, intake.access_gbp, kickoff.*, build.receptionist ...
  build.mid_checkpoint, review.receptionist, review.live_test,
  go_live.switch_on, go_live.training, go_live.clock_start, optimizing.*
  (20260912000001 120-143). `{grow,lets-talk}`: access_meta,
  access_google_ads, build.ads/funnels/social/email_sms/payments, review.ads.
- Webline (`{webline}`), 20260912000001 145-170 and 20260915000001 66-72:
  `webline.welcome.sign_agreement` (esign, `agreement_kind: webline_agreement`),
  `webline.welcome.care_plan` (billing, `payload.product_id: webline`),
  `webline.intake.brief_call`, `webline.build.copywriting`,
  `webline.build.design_concept` (approval), `webline.build.seo_foundation`,
  `webline.go_live.search_submit`, `webline.go_live.handoff`.
- 20260915000001 also widened the task `kind` CHECK to include `billing`
  (56-62) and backfilled the care task into open Webline runs (76-87).

---

## 6. lib/client-ops.ts (go live)

- `missingCarePlan(client)` 46-51: `getProductMeta(client.plan_id)?.care`; then
  `getCareSubscriptionForClient(client.id)` (clients-data.ts 284-294: newest
  `subscriptions` row with `kind = 'care'` for the client, **any product, any
  level**) and `careIsSetUp` (296-298, `CARE_OK_STATUSES` trialing, active,
  past_due at 278).
- `goLiveClient(client, { by, override?, strict? })` 74-150: refuses with
  `care_required` unless override (80-106); sets `clients.status = live`,
  `live_at`, guarantee clock only for already eligible clients (108-122);
  moves the run to `optimizing` (124-127) and completes
  `go_live.clock_start`, `go_live.switch_on`, `go_live.publish` (128-130);
  logs `client.live`; notification `go_live` with action `/calls` (140-148).
  Note the go-live copy says "Your bookings will start showing on your
  dashboard" for every plan, Webline included.

---

## 7. Which email a buyer gets

| Buyer | At purchase | At first sign in (`activateMembershipsForUser`, clients-data.ts 377-428) |
|---|---|---|
| Webline, new run | portal invite (`sendPortalInvite`) + `weblineWelcomeEmail` (welcome.ts 147-207) through `createNotification` template `welcome` (client-provisioning.ts 295-305) | general `clientWelcomeEmail` is held back only if `welcomedAtPurchase(client_id, to)` (431-443) finds a sent `welcome` email row |
| Tier (Convert, Grow) | portal invite + in-app `welcome` only | `clientWelcomeEmail({ planName: offerName(plan_id), isOwner })` (welcome.ts 62-124), steps say agreement + intake, CTA kickoff link |
| Any other product id today | portal invite + in-app `welcome` only | `clientWelcomeEmail` with `planName = offerName(id)` |
| Existing client buying again (active run) | nothing (no new run, member already active, so no invite) | n/a |

`weblineWelcomeEmail(opts: { businessName; firstName?; access: "invited" | "self_serve" | "signed_in"; care: { name; monthly; trialDays } | null })`
mirrors the Webline checklist by hand (comment 132-135). Any checklist change
must be mirrored there.

---

## 8. Admin notifications emitted for orders (lib/admin-notify.ts)

Registry entries: `order.paid` 56, `order.pending` 57, `order.payment_failed` 58,
`subscription.created` 59, `order.refunded` 68, `order.disputed` 69,
`client.provision_failed` 80. `notifyAdmins(input: AdminNotifyInput)` 244,
`resolveAdminNotifications` 314, `moneyLabel(cents, currency)` 338.
Dedupe keys: `order:${session}:${status}`, `provision_failed:${session}`,
`evt:${event.id}`, `sub:${sub}:created|canceled`, `invoice:${id}:...`,
`stripe_err:${event.id}`. Nothing product specific except the product name in
the title (route.ts 107) and `data.product` (126). No notification for "ship
this" or "Pilot started".

---

## 9. Migrations in scope (applied; never edit them)

- 20260912000001_webline_products_orders.sql: `products` (id text pk, name,
  currency, amount, compare_at_amount, stripe_product_id, stripe_price_id,
  active, sort_order) 20-44; seed `('webline','Webline','cad',79700,10)` 46-48
  (stale amount; `config/products.ts` 96-97 keeps the fallback at 99700, "equal
  to the live price"); `orders` 53-112; template scoping 120-143; Webline
  templates 145-170.
- 20260915000001_webline_care_plan.sql: `products.monthly_amount`,
  `monthly_trial_days` (default 30, 1-365), `stripe_monthly_product_id`,
  `stripe_monthly_price_id` 17-23 (**one monthly price per product row**);
  seed webline 7700 (34); `subscriptions.kind` CHECK `('plan','care')` 41-42 and
  `subscriptions.product_id references products(id)` 43; index
  `(client_id, kind)` 50; task kind `billing` 56-62; care template 66-72;
  backfill 76-87.
- 20260918000002_stripe_test_mode.sql: `products.stripe_test_product_id`,
  `stripe_test_price_id`, `stripe_test_monthly_product_id`,
  `stripe_test_monthly_price_id` 14-18; `orders.livemode`,
  `subscriptions.livemode`, `clients.is_test` 22-24.
- `clients.plan_id` and `client_onboardings.plan_id` are plain `text`, no FK
  and no CHECK (20260910000001 49, 143). `onboarding_task_templates.plan_ids`
  is `text[]` (179). `client_agreements.kind` CHECK
  `('service_agreement','order_form','guarantee_terms','dpa','other')`
  (20260910000001 390-391).

---

## 10. Step by step today

### Webline purchase to portal account and checklist

1. Buyer pays on Stripe Checkout built by `prepareProduct` (metadata
   `product=webline`, card only, `customer_creation: always`).
2. Stripe sends `checkout.session.completed`, `mode=payment`,
   `payment_status=paid`.
3. route.ts 574 verifies, 612 `reportPurchaseToMeta` (live + consent only:
   Purchase, value = total/100, content_name `webline`, source url `/start`).
4. 619-623 `handleOrderSession(stripe, s, "paid")`: PaymentIntent lookup,
   `orders` upsert with `product_id = 'webline'`, `status = paid`, `paid_at`.
5. `provisionClient({ plan_id: "webline", order_id, client_id: client_reference_id, is_test: !livemode })`:
   finds or creates `clients` (status pending, `plan_id = webline`,
   `guarantee_eligible = false`), links `orders.client_id`, upserts the owner
   in `client_members` (status invited).
6. No active run, so `createOnboardingRun` with `plan_id = client.plan_id`
   (webline), target live = now + `WEBLINE_TARGET_DAYS`. Tasks = six universal
   + eight `webline.*`. Intake task auto-completed if a lead intake exists.
7. `ensureSupportingRows`: `client_access_grants` row for `domain_dns`
   (`intake.access_domain`); `client_agreements` row kind `order_form` for
   `webline_agreement` (`webline.welcome.sign_agreement`).
8. `logActivity onboarding.started`; client status -> `onboarding`.
9. `sendPortalInvite` (invite link email) and `logActivity member.invited`.
10. `weblineWelcomeEmail` built with Webline Care $77 CAD / 30 days from the
    products row, sent through `createNotification` template `welcome`
    (logged in `client_notifications`).
11. Back in the route: `notifyAdmins order.paid` ("X paid $997 for Webline").
12. 200. After the response, `runCrmOutbox`.
13. Buyer sets a password: `activateMembershipsForUser` flips the member to
    active, and skips the general welcome email because step 10 is logged as
    sent.

### Care subscription to the care task being ticked

1. Portal Billing: `startCarePlanAction` (actions.ts 627-680) checks
   `getProductMeta(client.plan_id)?.care`, refuses if `careIsSetUp`, reads
   `getLatestOrderForClient`, calls `prepareCarePlan` (metadata `kind=care`,
   `product=webline`, `client_id`, `order_id`; trial to purchase + 30 days).
2. Stripe sends `checkout.session.completed` (`mode=subscription`,
   `metadata.kind=care`) and separately `customer.subscription.created`.
3. route.ts 612 `reportPurchaseToMeta`: no `mctx`, skipped.
4. 614-616 `handleCareSession`: `subscriptions` upsert (`kind=care`,
   `product_id=webline`, `client_id`, status trialing); mode check; backfill
   Stripe customer; **262-263 `completeTaskByKey(activeRun.id, "webline.welcome.care_plan", "stripe")`**;
   `logActivity care.started`; `createNotification care_started`.
5. `customer.subscription.created` upserts the same row through
   `careColumns` (no client email, no task work).
6. `goLiveClient` now passes `missingCarePlan`.

---

## 11. Every hardcoded "webline" / ProductId point a new product must pass

In this area:

| file:line | What it does | Impact |
|---|---|---|
| config/products.ts 26 | `export type ProductId = "webline"` | add each new id |
| config/products.ts 83-128 | the only `productMeta` entry | add entries; `care` is a single object, one level only |
| config/products.ts 123 | `taskKey: "webline.welcome.care_plan"` | care tick key |
| lib/client-provisioning.ts 274 | purchase-time welcome email only for `product?.id === "webline"` | other products get no purchase email |
| lib/client-provisioning.ts 211, 301-303 | `hasKickoff = !product`; welcome body text assumes website build when no kickoff | wrong copy for Review Magnet / Pilot |
| lib/client-provisioning.ts 214 | `product?.onboarding.targetLiveDays ?? 14` | required field on every ProductMeta |
| app/api/webhooks/stripe/route.ts 52 | `metadata.product` taken raw, not validated | unknown id hits the `orders.product_id` FK and 500s |
| app/api/webhooks/stripe/route.ts 199, 214, 263, 265, 749 | care identity is `metadata.product` -> `ProductMeta.care` | Webline Plus needs a level, see 12b |
| app/api/webhooks/stripe/route.ts 614 | care branch keyed on `metadata.kind === "care"` | |
| app/api/webhooks/stripe/route.ts 746-748 | any deleted subscription churns the client | breaks a care level switch |
| lib/meta-conversions.ts 109 | Purchase `sourceUrl` always `/start` | wrong for /webline and Review Magnet |
| lib/client-ops.ts 46-51, 77-106 | care gate keyed on `client.plan_id` product's `care` | |
| lib/clients-data.ts 284-294 | newest `kind=care` row, no product or level filter | |
| lib/mail/welcome.ts 147-207 | `weblineWelcomeEmail`, Webline copy | one builder per product |
| config/agreements.ts 38 | `Record<"service_agreement" \| "webline_agreement", ...>` | new agreement needs a key AND a distinct `kind` (portal looks up by kind: app/portal/(app)/agreements/page.tsx 34) |
| supabase seeds | `plan_ids '{webline}'`, `payload.product_id: webline` | templates per new id |

Seen outside this area (other maps own them, listed so nothing is missed):
lib/admin-api/clients/core/enums.ts 28 `PLAN_IDS` (and labels.ts 110-112
`planOptions` is typed to it, so a new ProductId that is not in PLAN_IDS fails
type-check); lib/admin-api/billing/index.ts 279 care name falls back to
`getProductMeta("webline")`; lib/admin-api/coupons/scopes.ts 17, 41, 50-67
`webline`, `webline_care` scopes; lib/coupon-scopes.ts 50-60 loops
`productMeta`; lib/admin-api/pricing/view.ts 69, 105, 114-125, write.ts 185-253;
lib/test-mode-data.ts 32, 102-131; lib/admin-api/testMode/index.ts 131-146;
lib/admin-api/clients/core/load.ts 218-233; lib/product-sync.ts 76-110 (care
Stripe product with `metadata { product_id, kind: "care" }`);
app/portal/(app)/billing/page.tsx 47-168; app/portal/(app)/onboarding/page.tsx
18 (`isProductPlan` -> "Your website is live" copy); app/llms.txt/route.ts 168;
components/webline/Sections.tsx 172; lib/email-templates.generated.ts 71.

---

## 12. Assumptions that break, per new product

### 12a. Review Magnet (no portal account, quantity, ships physically)

- **Provisioning is unconditional for any paid payment-mode order** (route.ts
  77-97). A Review Magnet buyer becomes a `clients` row, an owner member, a
  portal invite and an onboarding run. There is no "this product has no
  account" switch on `ProductMeta`.
- An existing client (matched by email or `client_reference_id`) who buys
  extra magnets: `plan_id` untouched (good), but if their run is complete a
  **brand new run is created using their old `client.plan_id`** (215-220),
  e.g. a whole second Webline checklist and a second "Welcome to Tekmadev".
  If their run is active, nothing at all records the magnet on it.
- A new buyer gets the six universal website tasks (section 5) and the
  "Your build has started" welcome body.
- Quantity: `prepareProduct` hardcodes `quantity: 1` (checkout.ts 199) and
  `orders` has no quantity column. The webhook payload does not include line
  items; reading quantity needs `stripe.checkout.sessions.listLineItems(s.id)`
  in `handleOrderSession`.
- Shipping: no `shipping_address_collection` in checkout and no shipping
  columns on `orders`; `billing_address_collection: "required"` (checkout.ts
  97) is not a ship-to address. Nothing creates a fulfillment record or an
  admin "to ship" item; `order.paid` is the only signal.
- Tax: a physical good is a different tax code than a service; checkout tax is
  behind an owner switch (memory: sales tax). Check before launch.
- Included magnets (1 with Webline, 2 with Convert and Grow) have no
  entitlement model. Simplest fit with today's code: a `tekmadev`-owned
  template per plan (`plan_ids '{webline}'` and `'{convert,grow}'`) such as
  `review_magnet.ship` with `payload.quantity`, plus a client task to confirm
  the ship-to address and logo.
- Meta: `content_name` is the product id and value the total; no
  `num_items`.
- Refund of one magnet in a multi-quantity order goes through the
  partial-refund path (fine), but nothing restocks or cancels shipping.

### 12b. Webline Plus (a care level, not a standalone product)

- Care identity is one `ProductMeta.care` per product and one monthly price
  per `products` row (`monthly_amount`, `stripe_monthly_price_id`,
  `stripe_test_monthly_price_id`). A second level needs either a new
  `products` row (e.g. `webline-plus`) with its own monthly + setup prices, or
  new level columns on `webline`.
- If `metadata.product` stays `webline`, `handleCareSession` names it
  "Webline Care" (265), the lifecycle label says "Webline Care" (749), and
  `subscriptions` cannot tell the levels apart (no level or price column; only
  `raw`). Add a `care_level` (or price id) to the metadata and a column to
  `subscriptions`.
- If `metadata.product` becomes `webline-plus` and that id is a ProductMeta,
  `careColumns` keeps it (199) but `missingCarePlan` still keys on the
  client's `plan_id` product (`webline`) and accepts any `kind=care` row, which
  is the right gate. The care task tick uses `meta.care.taskKey` of the
  metadata product, so Plus must reuse `webline.welcome.care_plan` or its own
  template must exist in Webline runs.
- `subscriptions.product_id` is an FK to `products(id)`: a `webline-plus`
  product row must exist before the first event, or the upsert errors and the
  webhook 500s.
- The $497 setup: in a subscription-mode session it is a one-time line on the
  first invoice (like tiers, checkout.ts 158). No `orders` row is written for
  it (orders are payment mode only), so a refund of it lands in the
  "no order" branch (route.ts 299-318), and no Meta Purchase is sent (no
  `mctx` on care sessions).
- `prepareCarePlan` applies the Webline trial (`careFirstChargeAt` from the
  original order). Plus bought later should probably charge now; the trial
  logic is per product row.
- Switching levels: if done as cancel old + new subscription, the
  `customer.subscription.deleted` of the old one **churns the client**
  (746-748) and sends "Webline Care cancelled". Do it as a price swap on the
  same subscription (`subscriptions.update` items), which only fires
  `updated`, or exempt a superseded care sub from the churn rule.
- `startCarePlanAction` refuses when any care sub is set up (633-636), so an
  upgrade from Care to Plus has no portal path today.
- `notifySubscriptionChange` label is just "care plan" (426).

### 12c. Pilot (provisions a client with its own onboarding)

- Works through the Webline path if `pilot` is a ProductMeta: order, client,
  run with `plan_ids` containing `pilot`. Needs `pilot.*` templates, and must
  avoid the six universal website tasks (scope them to the website plans, or
  accept them).
- `hasKickoff` is false unless a template with key exactly
  `welcome.book_kickoff` is in the run (221). A Pilot kickoff template with
  another key gets the "Your build has started" welcome body.
- No purchase-time email (274 is webline only); the first sign-in
  `clientWelcomeEmail` will say "Your Pilot account ... book your kickoff".
- Agreement: needs a new `AGREEMENTS` key with a distinct `kind`. `order_form`
  is taken by Webline and the portal looks definitions up by `kind`. The DB
  CHECK allows only five kinds, so the free one is `other` (or
  `guarantee_terms`/`dpa`, which are wrong), or widen the CHECK in a new
  migration.
- **Credit toward Convert or Grow**: when a Pilot client later buys a tier,
  `provisionClient` keeps `clients.plan_id = 'pilot'` (179-183) and, while the
  Pilot run is open, creates no Convert/Grow run (212, 247). Nothing applies
  the $1,497 credit at checkout; `prepareSubscription` supports only a
  `deal` promo code (144-156), and portal checkout is leads-only (actions.ts
  565). The credit must be modelled (a Stripe coupon or a waived setup line,
  plus a record linking the Pilot order) and the plan change must be explicit:
  set `plan_id`, close the Pilot run, create a run with `kind: "upgrade"`.
- 21 days: `targetLiveDays` is an internal admin target; never show it to the
  client as a delivery promise (owner rule on build times). Whether the
  21-day window needs an end date on the run (`target_live_date`) or a task
  `due_offset_days` is a design choice.
- `goLiveClient` has no care gate for Pilot (correct) but its copy talks about
  bookings and calls (140-148).
- Meta: `sourceUrl` `/start` happens to be right for Pilot.

---

## 13. Risks and traps

1. **Unknown product id in metadata 500s the webhook.** route.ts 52 writes the
   raw `metadata.product` into `orders.product_id`, an FK to `products`. Seed
   the `products` row in the migration before any checkout can be created.
2. **Provisioning failure does not retry.** It is caught (93-96) and the route
   returns 200. The only trace is `client.provision_failed`. Any new
   product-specific step added inside `provisionClient` inherits this.
3. **`createOnboardingRun` uses `client.plan_id`, not the purchased id**
   (client-provisioning.ts 217). Second purchases by existing clients spawn a
   run for the old plan when the last run is complete.
4. **`clients.plan_id` never changes after the first purchase** (179-183).
   Upgrades (Pilot to Convert/Grow, Webline to Convert) are not handled by any
   code path; `kind: "upgrade"` is never written.
5. **Deleted subscription = churned client** (746-748), including care. A care
   level switch done as cancel + recreate churns a paying client.
6. **`completeTaskByKey` is silent** (onboarding-data.ts 508-515): a wrong
   `taskKey` or a run without the template never errors.
7. **Universal templates** (`plan_ids = '{}'`) apply to every new id.
8. **Hand-mirrored copy**: `weblineWelcomeEmail` mirrors the checklist; the
   template `description` for the care task names "30 days" in DB text
   (20260915000001 70) while the trial days are editable.
9. **Agreement `kind` collisions** (config/agreements.ts 34-36, DB CHECK).
10. **Mode**: products work in test mode, tiers do not. A new product needs
    `stripe_test_*` ids synced (lib/test-mode-data.ts) or the test checkout
    returns `TEST_NOT_SET_UP`. Every write must keep `livemode` / `is_test`.
11. **Meta value is the session total** (tax included) and `sourceUrl` is
    always `/start`; care sessions never report.
12. **Type coupling**: adding to `ProductId` without adding to `PLAN_IDS`
    (enums.ts 28) breaks `planOptions` (labels.ts 112) at type-check.
13. **Do not edit applied migrations**; the `products` seed for webline in
    20260912000001 (79700) is stale on purpose (`on conflict do nothing`).
14. **Guarantee fields**: `provisionClient` reads `tier?.guarantee` (160-161,
    181-182). If Phase 2 deletes `guarantee` from `TierMeta` instead of keeping
    it `false`, these lines and `planOptions` stop compiling.
15. **Portal checkout is leads only** (actions.ts 565): an existing client
    cannot buy Review Magnets or Plus from the portal without new actions.

---

## 14. How to add a product here, step by step

1. **Migration** (new file, never edit an applied one):
   `insert into public.products (id, name, currency, amount, monthly_amount, sort_order, active) values (...) on conflict (id) do nothing;`
   For Webline Plus, either a `webline-plus` row with `monthly_amount 29700`
   plus a setup price column, or level columns; add `subscriptions.care_level`
   (or a price id column) if levels share a product. For Review Magnet add
   quantity and shipping columns to `orders` (or a `fulfillments` table). If a
   new agreement kind is needed, widen `client_agreements.kind`'s CHECK. Seed
   `onboarding_task_templates` with `plan_ids '{<id>}'` and, if the six
   universal tasks must not apply, rescope them to `'{webline,convert,grow,lets-talk}'`.
   Add included-magnet templates to `'{webline}'` and `'{convert,grow}'`.
2. **config/products.ts**: extend `ProductId` (26) and add a `ProductMeta`
   entry (`defaultAmount`, `stripe`, `onboarding`, `checkout` paths, `care?`).
   Add any new flags the webhook needs: e.g. `provisionsAccount: false` for
   Review Magnet, `quantity: { max }`, `ships: true`, `careLevel` for Plus,
   `creditsTowardSetup` for Pilot.
3. **lib/admin-api/clients/core/enums.ts 28**: add the id to `PLAN_IDS` if it
   can be a client plan (Pilot yes, Review Magnet no; then `planOptions`
   must filter it out instead).
4. **Checkout** (lib/checkout.ts `prepareProduct`): quantity
   (`adjustable_quantity`), `shipping_address_collection` for Review Magnet,
   success/cancel paths, and the Pilot credit on the tier checkout.
5. **Webhook** (route.ts):
   - 52: validate `productId` with `getProductMeta`; on unknown, record the
     order with `product_id null` and notify, rather than 500.
   - 77: gate `provisionClient` on the product's provisioning flag. For Review
     Magnet, link the order to an existing client by customer/email without
     creating one, and emit a "to ship" admin notification (new
     `ADMIN_EVENTS` key in lib/admin-notify.ts).
   - In `handleOrderSession`, read line items for quantity when the product
     has one, and shipping details from the session.
   - Care: carry the level in metadata and record it; make
     `handleCareSession`'s plan name and the lifecycle label level-aware;
     protect 746-748 from churning on a superseded care subscription.
6. **lib/client-provisioning.ts**: pass `input.plan_id` (not only
   `client.plan_id`) when a purchase should start its own run; handle the
   upgrade case (set `plan_id`, close the old run, `kind: "upgrade"`); replace
   the `product?.id === "webline"` check (274) with a per-product welcome
   builder; make the welcome body not depend on `hasKickoff` alone.
7. **lib/mail/welcome.ts**: a purchase-time email per product that needs one,
   prices read from the `products` row, CAD code included, no delivery days.
8. **config/agreements.ts**: a new key with a distinct `kind` if the product
   has its own terms (legal text: separate commit, owner review).
9. **lib/client-ops.ts**: nothing for Review Magnet and Pilot; for Plus,
   `missingCarePlan` already accepts any care level.
10. **Meta**: pass the right `sourceUrl` per product (lib/meta-conversions.ts
    109) and, for quantity, `num_items`.
11. **Admin pricing and Stripe sync** (other area): products table row editable
    in Admin, Pricing; `lib/product-sync.ts` for live; test catalog in
    lib/test-mode-data.ts.
12. **Verify**: run a sandbox purchase end to end in admin test mode (product
    checkouts support it) and check `orders`, `clients`, `client_onboardings`,
    `onboarding_tasks`, `client_agreements`, `client_notifications`,
    `admin_notifications`, `subscriptions` for the expected rows.
