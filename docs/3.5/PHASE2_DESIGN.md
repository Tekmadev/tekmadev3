# Tekmadev 3.5 Phase 2: design (offers and pricing structure)

Written 2026-11-27 on branch `release/3.5` (HEAD a1708f2), before any Phase 2
code. Sources: `TEKMADEV_3_5_MASTER_PROMPT.md` sections 2, 3, 5, 7 (Phase 2)
and 11; `docs/3.5/PLAN.md` sections 3 (canon) and 4; the four maps in
`docs/3.5/_phase2/`. Every code fact below was re-read in the code. The live
database was read once (SELECT only, nothing written) to confirm: `plans` has
rows for `convert` (setup 299700, monthly 84700) and `grow` (499700 / 149700)
and **no `lets-talk` row**; `products` has only `webline` (99700 / 7700,
active); the six "universal" templates still have `plan_ids = '{}'`; the
growth templates the Pilot reuses still have `'{convert,grow,lets-talk}'`;
`orders` has none of the new columns.

Editors build from this file without asking. Where this file and a map
disagree, this file wins. Where this file and the spec disagree, section 13
says so.

Contents

1. What Phase 2 delivers, and the boundaries with Phases 3 to 6
2. Data model and the migration (full SQL)
3. Config: `ProductMeta`, the four products, `TierMeta`, tier copy
4. Data layer: products, orders, pure checkout math, Pilot credit
5. Purchase: session builders, `/api/checkout`, `CheckoutButton`
6. Webhook and provisioning
7. Portal: care step, Pilot upgrade, copy
8. Admin: pricing, Stripe sync, admin API, test mode, coupons, mobile docs
9. `/start`: layout and full copy
10. Every function signature that changes
11. Runbooks (Care to Plus by hand, Pilot credit by hand)
12. Owner checklist items
13. Challenges (where a decision needs a smaller alternative)
14. Work split, order, acceptance checks, fake-session fixtures

Voice rules for every string in this file and in the code it produces: no em
dashes (also not in SQL comments or Stripe text), never "agency", no vendor
behind the service, no guarantees, no payment plans, CAD on every price a
visitor, lead or client reads (`formatMoney(..., { code: true })`), primary
button "Book a call", no build or delivery day counts. "21 days" is the Pilot's
stated length and may be printed; the 30-day first-charge delay is a billing
fact and may be printed.

---

## 0. Amendments by the release lead (2026-11-27, binding, they override the sections below)

**A1. Grow keeps its existing extras.** Section 3.4 dropped three Grow features. Spec section 5 adds lead generation to Grow; it does not remove what Grow already included, and removing scope needs the owner. So the Grow `features` list is the five items in 3.4, then these three, kept true to what was sold before 3.5: "Email and SMS campaigns that wake up old leads", "Payments and invoicing built in", "A dedicated strategist on your account, plus front-of-line support". Convert's `missing` list (heading "Only on Grow") gains the same three after its three lead-generation items. The owner checklist item becomes "Confirm Grow still includes email and SMS campaigns, payments and invoicing, and a dedicated strategist". Everything else in 3.4 stands, including the follow-up wording that replaces "12 automatic follow-ups".

**A2. A paid order is never lost if the code deploys before the migration.** Section 13 lists this as an ordering risk with a fallback "not built". Build it (WP3): when an `orders` upsert fails with Postgres error 42703 (undefined column), retry once with only the columns that existed before this migration, log the error, and emit an admin notification (severity high) saying the Phase 2 migration is missing and the order was saved without its new fields (quantity, shipping, credit). Apply the same guard to any other write of the new columns on the payment path. The order of steps in the checklist stays: migration first, then code.

**A3. Nothing touches live Stripe during the build.** `.env.local` holds the LIVE secret key. No editor or reviewer may run anything that calls Stripe (no POST to /api/checkout, no portal checkout, no coupon creation, no sync script). Verify with pure fixtures and type checks only.

**A4. Two copy lines were built differently on purpose; keep the code.** `/start` has no `Your plan` eyebrow (9.2, 9.3): an eyebrow over the H1 is a banned AI tell. The portal upgrade footnote (7.3) reads `Checkout opens on a secure payment page. Prices are in CAD.`, not `Checkout is handled by Stripe. Prices in CAD.`: client copy names no vendor. Do not put either back.

**A5. Fixes from the Phase 2 review (2026-11-27), built.** They override the sections named.
- 5.1 Pilot credit coupon: one coupon per Pilot order, not one per tier and hour. It applies to the setup product of every tier in the Pilot's `upgradeTo`, has `max_redemptions: 1` and no `redeem_by`, and is reused (from `orders.credit_coupon_id`) while it is unredeemed and still matches the amount, currency and products. A stale one is deleted before a new one is made. A redeemed one refuses the checkout (409, "Your Pilot credit was just used on another checkout"). Idempotency key `pilot_credit:{orderId}:{currency}:{amount}:{products}`, with one retry under a per-minute key after a transient Stripe error. With a Pilot credit, a setup price and no setup amount, the checkout refuses (503) instead of charging the full setup.
- 6.1 Webhook: a re-delivery whose line items cannot be read keeps the stored quantity and unit price. A full refund of an unshipped Review Magnet sets `fulfillment_status = cancelled` and resolves its `order.fulfil` item; a partial refund or dispute adds "Not shipped yet: hold it until this is settled". A refund or dispute on a Pilot order already credited says so and sends `pilot.credit_conflict`. `markPilotCredited` reads the row back and returns `marked_refunded` when the Pilot no longer covers the credit (refunded or disputed while the checkout was open); the webhook sends `pilot.credit_conflict` instead of `pilot.credited`. The "no credit on the session" notice is skipped under a deal, and says "No Pilot credit was attached to this checkout" for a portal checkout. A care session that starts a second running care plan for the client sends `care.duplicate` (billing, critical, owner, needs action).
- 6.7 Provisioning: a client on one plan who buys another it cannot move up to (Webline and the Pilot, either way, or a tier) keeps the plan; the order and member are linked but no run, welcome or purchase email is made. `ProvisionResult.planConflict` is set, the activity `client.plan_conflict` is logged, and both webhook callers send `client.plan_conflict` (clients, warning, needs action). Run target, welcome text and the Webline purchase email follow the client's plan after step 1.
- 4.3 `findCreditablePilotOrder`: the customer and email fallbacks only consider an order that is unlinked or this client's. New `hasUsedPilotCredit(client)`: Plans says "already been used" only when it is true, otherwise "We could not find a Pilot payment to credit on this account. Email {email} and we apply it by hand."
- 7.1 Care step: before a new care checkout opens, the client's previous one (the last `care.checkout_started`) is expired when still open; a just-paid one not yet recorded refuses with "Your card was just added and your plan is being set up."
- 7.2 Billing: every first-charge sentence uses `careFirstChargeAt` (a date, or "today" once the delay has passed).
- 9 `/start`: the Pilot card and the lede's last sentence show only when the Pilot is in the database and there is no deal (`COPY.ledeNoPilot`). Cards are a 4-row subgrid (head, price, button, the rest); "What your Build & Install covers" and Convert's "Only on Grow" are both collapsed `<details>`. The header is left-aligned below sm.
- 2.1 Migration: `build.follow_up` is retitled "Build the follow-up sequence" and `kickoff.quick_win` made plan-neutral, only where they hold their seeded words; open `webline.welcome.care_plan` tasks with the seeded text get the new description.
- 3.3 `isProductPlan` and `quantityFor` were removed: nothing called them. Review Magnet's `amountLabel` is "Unit price".


## 1. What Phase 2 delivers

| Offer | Id | Kind | How it is sold in Phase 2 | Account? |
|---|---|---|---|---|
| Webline | `webline` | standalone | unchanged (`/webline`, portal Plans for leads) | yes, `plan_id = webline` |
| Webline Plus | `webline_plus` | care_level (parent `webline`) | portal Billing care step only, as the alternative to Webline Care | no new account; a `kind = care` subscription with `product_id = webline_plus` |
| Review Magnet | `review_magnet` | physical | `/api/checkout` with `{ product, quantity }`; `CheckoutButton` gets `quantity`; a rehearsal button on Admin, Test mode. No public page section (Phase 3/5) | never |
| Pilot | `pilot` | standalone | `/start` card | yes, `plan_id = pilot`, own checklist |
| Convert, Grow | tiers | subscription | `/start`; portal Plans for leads; portal Plans for Pilot clients with the Pilot credit | yes |
| Scale | `lets-talk` | tier, contact only | `/start` row "Scoped on a call" | n/a |

Not in Phase 2 (named so nobody builds it early): the Webline Plus line and
included Review Magnet copy on `/webline` (Phase 4); the Review Magnet public
section and its on-page success notice (Phase 3/5); the `track()` helper and
event map (Phase 6, which must keep `reportPurchase` as reshaped here); a
self-serve Care to Plus switch; an admin button to mark a stand shipped or a
credit used; Webline to Convert upgrades.

Key design choices (each explained where it is built):

- Every new offer is a `products` row plus a `ProductMeta` entry, as decided.
  Webline Plus needs **no new product columns**: its `amount` and
  `stripe_price_id` are the one-time setup, its `monthly_amount` and
  `stripe_monthly_price_id` are the $297 plan. The existing sync functions
  build both Stripe products unchanged.
- Seeds are inserted **paused** (`active = false`). Nothing is sellable until
  the owner sets the price, presses Save (creates the live Stripe price) and
  ticks Purchasable. Test checkouts ignore Purchasable so a paused product can
  be rehearsed. See 13.3.
- Stripe metadata base keys can no longer be overwritten by browser-supplied
  attribution (trap T1 in the maps). This is a prerequisite for routing three
  new products on `metadata.product`.
- The Pilot credit is a one-off Stripe coupon restricted to the plan's setup
  Stripe product, created when a signed-in Pilot client starts a Convert or
  Grow checkout in the portal. The mark lives on the Pilot `orders` row and is
  written by the webhook with a conditional update, so it can be used once.
- A Pilot client buying Convert or Grow is **upgraded**: `plan_id` changes,
  the Pilot run closes, a run of kind `upgrade` opens. Today's code would keep
  `plan_id = pilot` and never start the growth checklist.

---

## 2. Data model and the migration

### 2.1 The migration file

New file `supabase/migrations/20261127000002_phase2_offers.sql`. The owner
applies it; nobody else runs it. It is safe to run twice. Code must work
before it is applied (section 4 says how each reader degrades).

```sql
-- Tekmadev 3.5 Phase 2: Webline Plus, Review Magnet and Pilot.
--
-- FOR THE OWNER TO APPLY, after 20261127000001_retire_guarantee_copy.sql.
-- Written 2026-11-27 and never run by the release work. Safe to run twice.
--
-- What it does:
--   1. Seeds three products, PAUSED (active = false). Prices are the spec's
--      defaults; set the real ones in Admin, Pricing, press Save (that creates
--      the Stripe prices), rehearse in test mode, then tick Purchasable.
--   2. Adds the order columns the new offers need: quantity and unit price,
--      the ship-to address, what the buyer typed at checkout, fulfilment
--      status, and the Pilot credit bookkeeping.
--   3. Onboarding templates: the Pilot checklist, the included Review Magnet
--      tasks for Webline, Convert and Grow, and five website tasks that stop
--      landing on every plan id.
--   4. Shows the lets-talk plan as Scale, if a plans row for it exists.
--
-- Read before applying: step 3 replaces the text of webline.welcome.care_plan
-- and re-scopes five templates. If any of them was edited in Admin, Clients,
-- Templates, check them there first. Nothing here touches onboarding_tasks
-- already issued to a client, and nothing is backfilled into open runs: a
-- client who bought before 3.5 did not buy an included Review Magnet.

-- ---------------------------------------------------------------------------
-- 1. Products (prices in cents, CAD). Paused until the owner is ready.
-- ---------------------------------------------------------------------------
insert into public.products (id, name, currency, amount, monthly_amount, monthly_trial_days, active, sort_order)
values
  -- A care level of Webline: amount is the one-time setup, monthly_amount the plan.
  ('webline_plus',  'Webline Plus',  'cad',  49700, 29700, 30, false, 20),
  -- Price each. Shipping to Canada and the United States is included.
  ('review_magnet', 'Review Magnet', 'cad',  19700, null,  30, false, 30),
  -- One payment. Credited toward the Convert or Grow setup from the portal.
  ('pilot',         'Pilot',         'cad', 149700, null,  30, false, 40)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- 2. Orders: quantity, shipping, fulfilment, checkout fields, Pilot credit.
-- ---------------------------------------------------------------------------
alter table public.orders
  add column if not exists quantity integer not null default 1,
  add column if not exists unit_amount integer,
  add column if not exists shipping_name text,
  add column if not exists shipping_address jsonb,
  add column if not exists shipping_amount integer,
  add column if not exists checkout_fields jsonb not null default '{}'::jsonb,
  add column if not exists fulfillment_status text,
  add column if not exists shipped_at timestamptz,
  add column if not exists credit_amount integer,
  add column if not exists credited_at timestamptz,
  add column if not exists credited_session_id text,
  add column if not exists credit_coupon_id text,
  add column if not exists credit_note text;

alter table public.orders drop constraint if exists orders_quantity_check;
alter table public.orders add constraint orders_quantity_check check (quantity >= 1);

alter table public.orders drop constraint if exists orders_fulfillment_status_check;
alter table public.orders add constraint orders_fulfillment_status_check
  check (fulfillment_status is null or fulfillment_status in ('unfulfilled', 'shipped', 'delivered', 'cancelled'));

alter table public.orders drop constraint if exists orders_credit_amount_check;
alter table public.orders add constraint orders_credit_amount_check
  check (credit_amount is null or credit_amount >= 0);

-- A credit is either unused (both null) or used (both set), never half marked.
alter table public.orders drop constraint if exists orders_credit_marked_check;
alter table public.orders add constraint orders_credit_marked_check
  check ((credited_at is null) = (credit_amount is null));

create index if not exists orders_to_fulfil_idx
  on public.orders (created_at desc) where fulfillment_status = 'unfulfilled';
create index if not exists orders_pilot_uncredited_idx
  on public.orders (client_id) where product_id = 'pilot' and credited_at is null;

comment on column public.orders.quantity is 'Units bought (Review Magnet buyers pick 1 to 10). 1 for everything else.';
comment on column public.orders.unit_amount is 'Cents per unit, from the Checkout line item.';
comment on column public.orders.shipping_address is 'Stripe address object (line1, line2, city, state, postal_code, country) for shipped products.';
comment on column public.orders.checkout_fields is 'Every custom field the buyer filled in at checkout, by key (business_name, review_link).';
comment on column public.orders.fulfillment_status is 'Shipped products only: unfulfilled, shipped, delivered, cancelled. Null for everything else.';
comment on column public.orders.credit_amount is 'Pilot orders: cents credited toward a growth plan setup. Set together with credited_at, once.';
comment on column public.orders.credited_session_id is 'The Stripe Checkout Session of the Convert or Grow purchase that used this credit.';
comment on column public.orders.credit_coupon_id is 'The Stripe coupon made for the credit (the latest one offered, then the one redeemed).';
comment on column public.orders.credit_note is 'How a credit applied by hand was given (owner runbook).';

-- ---------------------------------------------------------------------------
-- 3. Onboarding templates.
-- ---------------------------------------------------------------------------

-- 3a. Five website tasks were universal ('{}'), so they would land on a Pilot
-- checklist. They now apply to the plans that build a website. Side effect: a
-- client added in the admin with "No plan yet" gets only intake.business_profile.
update public.onboarding_task_templates
   set plan_ids = '{convert,grow,lets-talk,webline}'::text[]
 where plan_ids = '{}'::text[]
   and key in ('intake.brand_assets', 'intake.access_domain', 'build.website', 'review.website', 'go_live.publish');

-- 3b. Growth tasks the Pilot reuses. Never appended to a universal template
-- ('{}' already covers pilot, and appending would scope it to pilot alone).
update public.onboarding_task_templates
   set plan_ids = array_append(plan_ids, 'pilot')
 where key in (
         'welcome.book_kickoff',
         'kickoff.call',
         'kickoff.quick_win',
         'build.crm_pipeline',
         'build.follow_up',
         'build.booking_calendar',
         'review.live_test'
       )
   and cardinality(plan_ids) > 0
   and not ('pilot' = any (plan_ids));

-- 3c. Pilot-only tasks. due_offset_days are internal targets, never shown as a promise.
-- pilot.welcome.sign_agreement is inserted INACTIVE: the Pilot agreement text
-- does not exist yet (legal commit, counsel review). The owner turns it on in
-- Admin, Clients, Templates once config/agreements.ts has pilot_agreement.
insert into public.onboarding_task_templates
  (key, title, description, plan_ids, stage, owner, kind, required, due_offset_days, sort_order, payload, active)
values
  ('pilot.welcome.sign_agreement', 'Review and accept your Pilot agreement',
   'What the Pilot covers, what you own, and how the credit toward Convert or Grow works.',
   '{pilot}', 'welcome', 'client', 'esign', true, 1, 10, '{"agreement_kind":"pilot_agreement"}', false),
  ('pilot.review.follow_up', 'Approve your follow-up messages',
   'Read the replies and follow-up messages your leads will get, and tell us what to change before we switch them on.',
   '{pilot}', 'review', 'client', 'approval', true, 5, 15, '{"approval_kind":"follow_up_sequence"}', true),
  ('pilot.go_live.switch_on', 'Start your 21-day Pilot',
   'Missed-call text-back, replies, follow-up and online booking switched on for the leads you already get. The 21 days start the day this is done.',
   '{pilot}', 'go_live', 'tekmadev', 'internal', true, 7, 15, '{}', true),
  ('pilot.optimizing.results_call', 'Pilot results call',
   'We go through every lead the Pilot handled and every booking it made, and what Convert or Grow would add.',
   '{pilot}', 'optimizing', 'tekmadev', 'call', true, 28, 10, '{}', true)
on conflict (key) do nothing;

-- 3d. Included Review Magnets (1 with Webline, 2 with Convert and Grow).
-- Internal, and not required: making and shipping a stand must never hold up
-- the go-live tracker. The payload quantity matches includedReviewMagnets in
-- config/products.ts (Webline) and config/pricing.ts (Convert, Grow).
insert into public.onboarding_task_templates
  (key, title, description, plan_ids, stage, owner, kind, required, due_offset_days, sort_order, payload, active)
values
  ('webline.review_magnet.ship', 'Make and ship your included Review Magnet',
   'One Review Magnet comes with Webline. We confirm your business name, your Google review link and where to ship it, then make it and send it to you.',
   '{webline}', 'go_live', 'tekmadev', 'internal', false, 14, 50, '{"review_magnets":1}', true),
  ('review_magnet.ship', 'Make and ship your 2 included Review Magnets',
   'Two Review Magnets come with your plan. We confirm your business name, your Google review link and where to ship them, then make them and send them to you.',
   '{convert,grow}', 'go_live', 'tekmadev', 'internal', false, 14, 50, '{"review_magnets":2}', true)
on conflict (key) do nothing;

-- 3e. The care step now offers Webline Care or Webline Plus, and Plus charges
-- a setup today, so "nothing is charged today" and the fixed "30 days" go.
update public.onboarding_task_templates
   set description = 'Pick your hosting and care plan and add the card for it. Your site goes live once this is set.'
 where key = 'webline.welcome.care_plan';

-- ---------------------------------------------------------------------------
-- 4. Scale is the display name of lets-talk (the id never changes). The plans
-- table is not created by a migration in this repo, so guard on it. As of
-- 2026-11-27 there is no lets-talk row, so this changes nothing today.
-- ---------------------------------------------------------------------------
do $$
begin
  if to_regclass('public.plans') is not null then
    update public.plans set name = 'Scale' where id = 'lets-talk' and name is distinct from 'Scale';
  end if;
end $$;
```

### 2.2 What does not change in the schema

- `products`: no new columns. `ProductRow` in `lib/products-data.ts` keeps its shape.
- `subscriptions`: no change. A Plus subscription is `kind = 'care'`, `product_id = 'webline_plus'` (the FK needs the seeded row, which every Plus checkout already requires).
- `client_agreements.kind`: no change in Phase 2. The future Pilot agreement uses `other` (section 13.1).
- `clients.plan_id`: plain text, gains the value `pilot`.

### 2.3 Before the migration is applied (graceful degradation)

| Reader | No row behaviour |
|---|---|
| `/start` | Pilot card hidden (`getDisplayProduct("pilot").inDb === false`) |
| `/api/checkout` `{ product: "pilot" \| "review_magnet" }` | 503 `NOT_CONFIGURED` from `prepareProduct` / `preparePhysical` (no Stripe call) |
| Portal care step | Plus card hidden (`getCareLevels` drops a level with no row) |
| Admin, Pricing | Card "Not in the database yet" with no form |
| Admin, Test mode | Product row "Not in the database yet"; `catalogReady` counts only products that have a row, so test mode can still be switched on for Webline |
| Webhook | Never sees these products (no checkout can be created) |
| Orders columns | Only the webhook writes them. If code ships first and a Webline order arrives, the upsert names columns that do not exist yet and fails. **So the migration must be applied before the code is deployed** (owner checklist, already "apply migrations on go-live day"). |

The last row is the one hard ordering rule: migration first, then deploy.

---

## 3. Config

### 3.1 `ProductMeta` (config/products.ts)

Replace the type and the header comment's last paragraph ("A product id
doubles as a clients.plan_id") with: "A product that provisions a client
(`provisionsClient`) doubles as a `clients.plan_id` (Webline, Pilot). A care
level and a shipped product never become a plan."

```ts
import { tierMeta, type PaidTierId } from "@/config/pricing";
import { WEBLINE_TARGET_DAYS } from "@/config/webline-delivery";

export type ProductId = "webline" | "webline_plus" | "review_magnet" | "pilot";

/**
 * standalone: a one-time checkout from a page; may provision a client (Webline, Pilot).
 * care_level: another care plan for a parent product, sold only at the portal
 *             care step (Webline Plus). amount = one-time setup, monthly = the plan.
 * physical:   a shipped good, one-time, adjustable quantity, never an account (Review Magnet).
 */
export type ProductKind = "standalone" | "care_level" | "physical";

export type ShippingCountry = "CA" | "US";

export type ProductMeta = {
  id: ProductId;
  kind: ProductKind;
  name: string;
  /** Public page the admin links to. Webline Plus: the parent page. */
  path: string;
  tagline: string;
  /** One-line promise for cards (Pilot, Review Magnet). */
  promise?: string;
  /** What it includes, in display order (Pilot, Review Magnet). Care levels use care.includes. */
  includes?: readonly string[];
  /** Admin, coupon and API label for the one-time amount: "One-time fee", "Setup fee", "Price each", "Pilot fee". */
  amountLabel: string;
  stripe: {
    name: string;
    description: string;
    /** Up to 22 characters. */
    statementDescriptor: string;
    /** Site path of the image Stripe shows on Checkout, or null for none. */
    imagePath: string | null;
    /** Stripe Tax product code. Unset: the account default. */
    taxCode?: string;
  };
  /** Cents. Seeds the row; after that the DB is the source of truth. */
  defaultAmount: number;
  currency: "cad";
  /** A paid order creates or updates a portal account with this id as plan_id. */
  provisionsClient: boolean;
  /** Where a checkout may start. Enforced on the server, never trusted from the page. */
  sellFrom: { publicCheckout: boolean; portalPlans: boolean };
  /** Extra paths to revalidate when the price is saved (meta.path is always revalidated). */
  revalidate: readonly string[];
  /** care_level only: the product whose care plan this replaces. */
  parent?: ProductId;
  /** physical only. */
  quantity?: { min: number; max: number };
  shipping?: { countries: readonly ShippingCountry[] };
  /** Review Magnets that come with this product. Fulfilled by the onboarding template payload; keep equal. */
  includedReviewMagnets?: number;
  /** A client on this plan may move to these tiers from the portal (Pilot). */
  upgradeTo?: readonly PaidTierId[];
  /** What was paid for this product is credited toward the tier setup on upgrade (Pilot). */
  creditsTowardSetup?: boolean;
  /** provisionsClient products only. */
  onboarding?: {
    /** Internal go-live goal in days, for the admin tracker. Never shown to the client. */
    targetLiveDays: number;
    /** The in-app welcome notification body when the run starts. */
    welcomeBody: string;
  };
  /** provisionsClient products only: how the portal frames the account. */
  portal?: { kind: "website" | "pilot"; bookings: boolean };
  checkout: {
    successPath: string;
    cancelPath: string;
    /** Shown under the pay button. Care levels: unused, the care step uses care.submitMessage. */
    submitMessage: string;
  };
  care?: {
    name: string;
    /** Stripe monthly product description. Kept in step on every Save (reconcileCareCopy). */
    description: string;
    statementDescriptor: string;
    includes: readonly string[];
    defaultMonthlyAmount: number;
    defaultTrialDays: number;
    /** Onboarding task completed when this plan is set up. Every level of one parent shares it. */
    taskKey: string;
    /** Appended to the parent's one-time checkout message. "" on a care level (never used). */
    checkoutNote: string;
    /** Closing sentence on the care checkout page, after the charge sentence. */
    submitMessage: string;
    /** Shown above the care fields in Admin, Pricing. */
    adminNote: string;
  };
};
```

Removed from the type (no reader anywhere, confirmed with rg): `guarantee:
false` and `onboarding.kickoffCall`.

`checkout` stays required and `care.checkoutNote` stays required on purpose:
`lib/checkout.ts` reads both today, and making them optional would break the
build before the purchase package lands (section 14 ordering).

### 3.2 The four entries (exact values)

`webline` (changed fields only; everything not listed stays as it is today):

```ts
kind: "standalone",
amountLabel: "One-time fee",
stripe: { ...unchanged, imagePath: "/webline/opengraph-image" },
provisionsClient: true,
sellFrom: { publicCheckout: true, portalPlans: true },
// The home page and llms.txt carry the Webline price.
revalidate: ["/", "/llms.txt"],
includedReviewMagnets: 1,
onboarding: {
  targetLiveDays: WEBLINE_TARGET_DAYS,
  welcomeBody:
    "Your build has started. Two quick things to do today: accept your agreement and tell us about your business. We start designing the moment we have them.",
},
portal: { kind: "website", bookings: false },
care: {
  ...unchanged name, description, statementDescriptor, includes, defaultMonthlyAmount, defaultTrialDays, taskKey,
  // Replace the comment above `description`: "Kept in step with Stripe on every Save in Admin, Pricing (lib/product-sync.ts reconcileCareCopy)."
  checkoutNote:
    "Includes a hosting and care plan, Webline Care at {monthly} a month, starting {days} days from today. You add a card for it in your portal; nothing more is charged today. A care plan is required while we host your site and is month to month.",
  submitMessage:
    "Webline Care is required while we host your site and is month to month. You can cancel from your portal, and we move your site to hosting in your name when you ask.",
  adminNote:
    "Required for as long as we host the site. Month to month. If the client cancels, we move the site to hosting in their name when they ask.",
},
```

`webline_plus`:

```ts
{
  id: "webline_plus",
  kind: "care_level",
  parent: "webline",
  name: "Webline Plus",
  path: "/webline",
  tagline: "Webline Care, plus missed-call text-back, review requests and monthly search upkeep.",
  amountLabel: "Setup fee",
  stripe: {
    name: "Webline Plus setup",
    description: "One-time setup for Webline Plus: missed-call text-back and review requests connected to your Webline site.",
    statementDescriptor: "TEKMADEV PLUS SETUP",
    imagePath: null,
  },
  defaultAmount: 49700,
  currency: "cad",
  provisionsClient: false,
  sellFrom: { publicCheckout: false, portalPlans: false },
  // Phase 4 prints the Plus line on /webline.
  revalidate: [],
  checkout: {
    successPath: "/billing?care=success",
    cancelPath: "/billing?care=cancelled",
    submitMessage: "", // unused for a care level
  },
  care: {
    name: "Webline Plus",
    description:
      "Webline Care for your Webline site, plus missed-call text-back, a review request after every job, and monthly upkeep of how you show up on Google and AI search. A care plan is required for as long as we host your site, and it is month to month.",
    statementDescriptor: "TEKMADEV PLUS",
    includes: [
      "Everything in Webline Care",
      "Missed calls get a text back, so the caller does not move on",
      "A review request after every job",
      "Monthly search upkeep for Google and AI search",
    ],
    defaultMonthlyAmount: 29700,
    defaultTrialDays: 30,
    // Shared with Webline Care: either level ticks the same checklist step.
    taskKey: "webline.welcome.care_plan",
    checkoutNote: "",
    submitMessage:
      "Webline Plus includes Webline Care. A care plan is required while we host your site, and it is month to month. You can cancel from your portal, and we move your site to hosting in your name when you ask.",
    adminNote:
      "A care level for Webline. Clients pick it instead of Webline Care at the care step in their portal. The setup is charged at that checkout; the monthly starts after the delay below, counted from the Webline purchase. Moving a client already on Webline Care is done by hand (docs/3.5/PHASE2_DESIGN.md, section 11).",
  },
}
```

`review_magnet`:

```ts
{
  id: "review_magnet",
  kind: "physical",
  name: "Review Magnet",
  // Phase 3/5 gives it a home page section; point this at it then.
  path: "/",
  tagline: "A custom-branded review stand. One tap or scan opens your Google review page.",
  promise: "More reviews from the customers you already have.",
  includes: [
    "NFC and a QR code on one stand",
    "Your business name on it",
    "Opens your Google review page in one tap or scan",
    "Shipped to you in Canada or the United States",
  ],
  amountLabel: "Price each",
  stripe: {
    name: "Review Magnet",
    description:
      "A custom-branded review stand with NFC and a QR code. One tap or scan opens your Google review page. Made with your business name and shipped to you.",
    statementDescriptor: "TEKMADEV REVIEW MAGNET",
    imagePath: null, // no real photo yet (owner asset)
    taxCode: "txcd_99999999", // General, tangible goods. Owner confirms with the accountant.
  },
  defaultAmount: 19700,
  currency: "cad",
  provisionsClient: false,
  sellFrom: { publicCheckout: true, portalPlans: false },
  revalidate: ["/"],
  quantity: { min: 1, max: 10 },
  shipping: { countries: ["CA", "US"] },
  checkout: {
    successPath: "/?checkout=success&offer=review_magnet",
    cancelPath: "/?checkout=cancelled&offer=review_magnet",
    submitMessage:
      "We make your stand with the business name and review link you enter above, then ship it to your address. Your receipt is emailed to you.",
  },
}
```

`pilot`:

```ts
{
  id: "pilot",
  kind: "standalone",
  name: "Pilot",
  path: "/start",
  tagline: "A 21-day run on the leads you already get.",
  promise: "21 days on the leads you already get.",
  includes: [
    "Missed calls get a text back before the caller tries the next business",
    "A reply to every new call, text and web form in under a minute",
    "Follow-up until the lead books or says no",
    "Online booking onto your calendar",
    "A results call at the end, with every lead it handled and every booking it made",
  ],
  amountLabel: "Pilot fee",
  stripe: {
    name: "Tekmadev Pilot",
    description:
      "A 21-day run on the leads your business already gets: missed-call text-back, a reply to every new lead in under a minute, follow-up and online booking. If you move to Convert or Grow from your client portal, what you paid comes off the setup.",
    statementDescriptor: "TEKMADEV PILOT",
    imagePath: null,
  },
  defaultAmount: 149700,
  currency: "cad",
  provisionsClient: true,
  sellFrom: { publicCheckout: true, portalPlans: false },
  revalidate: [],
  upgradeTo: ["convert", "grow"],
  creditsTowardSetup: true,
  onboarding: {
    targetLiveDays: 7, // internal admin target, owner to confirm (section 12)
    welcomeBody: "Your Pilot has started. Two quick things to do today: tell us about your business and book your kickoff call.",
  },
  portal: { kind: "pilot", bookings: true },
  checkout: {
    successPath: "/start?checkout=success&offer=pilot",
    cancelPath: "/start?checkout=cancelled",
    submitMessage:
      "Your client portal invite lands in your inbox right after payment. If you move to Convert or Grow from your client portal, what you paid for the Pilot comes off the setup.",
  },
}
```

Order of `productMeta`: webline, webline_plus, review_magnet, pilot. This is
the order of the admin page, the admin API and the test catalog.

### 3.3 Helpers (config/products.ts)

```ts
export function getProductMeta(id: string | null | undefined): ProductMeta | undefined; // unchanged

/** A product a client can be on (Webline, Pilot). Was: any product. */
export function isProductPlan(id: string | null | undefined): boolean; // Boolean(getProductMeta(id)?.provisionsClient)

/** Products that can be a clients.plan_id, in productMeta order. */
export function planProducts(): ProductMeta[];

/** The parent's own care plan first, then every care_level whose parent is parentId. [] when the parent has no care. */
export function careLevelsOf(parentId: string): ProductMeta[];

/** True when a client on planId may buy tierId from the portal as an upgrade. */
export function canUpgrade(planId: string | null | undefined, tierId: string): boolean;

/** Clamps a requested quantity to the product's range; 1 when the product has none. */
export function quantityFor(meta: ProductMeta, requested: unknown): number; // delegates to clampQuantity (lib/checkout-math.ts)

export function offerName(id: string | null | undefined): string | null; // unchanged
```

### 3.4 `TierMeta` and the tier copy (config/pricing.ts)

Type changes: delete `guarantee` and its comment; add `promise: string`
(required) and `includedReviewMagnets?: number`; add
`export const PLAN_TRIAL_DAYS = 30;` with the comment "Days between the setup
charge and the first monthly charge of a growth plan. Read by checkout,
/start and the portal Plans page; never hardcode 30 elsewhere." `PaidTierId`
stays (now imported by config/products.ts).

`PROMO.text`: `"Convert and Grow include your website, built to be found on Google and AI search."`
(the old text said "Every plan", which is false once the Pilot sits on the same page).

`convert`:

```ts
name: "Convert",
promise: "Never lose a lead you already get.",
blurb:
  "For a business that already gets calls and messages and loses some of them. Every call is answered, every new lead gets a reply in under a minute, and follow-up runs until the lead books or says no. Your website and 2 Review Magnets are included.",
includedReviewMagnets: 2,
features: [
  "Every call answered around the clock by an AI receptionist",
  "A reply to every new call, text and web form in under a minute",
  "Missed calls get a text back before the caller tries the next business",
  "Calls, texts, emails and web chat in one inbox",
  "Leads book themselves onto your calendar",
  "Follow-up until the lead books or says no",
  "Every lead and booking on one pipeline board",
  "A review request after every job, and 2 Review Magnets with your review link",
  "One dashboard that shows where each booking came from",
  "Your website, built to be found on Google and AI search",
],
// Only what Grow adds. Grow is Convert plus these three, so the list stays true.
missing: [
  "Monthly Google and AI search work that brings in new leads",
  "Google and Meta ads built and run for you. You pay the ad spend directly to Google and Meta.",
  "Landing pages built to turn ad clicks into bookings",
],
install: [
  "An audit of how leads reach you today, and where they slip away",
  "Your AI receptionist built and trained on your services and your answers",
  "Missed-call text-back, one shared inbox, and online booking on your calendar",
  "Follow-up messages written for your offer",
  "Your pipeline and dashboard, connected to every channel",
  "Your website, built to be found on Google and AI search",
  "2 Review Magnets made with your business name and review link",
  "Testing, launch, and training for you and your team",
],
cta: { type: "checkout", label: "Get started" },
```

`grow`:

```ts
name: "Grow",
promise: "More qualified leads, every one of them booked.",
blurb:
  "For a business that can take on more work. Everything in Convert, plus the work that brings in new leads: monthly Google and AI search work, Google and Meta ads we build and run, and landing pages. You pay the ad spend directly to Google and Meta.",
highlighted: true,
badge: "Flagship",
includedReviewMagnets: 2,
features: [
  "Everything in Convert, plus:",
  "Monthly Google and AI search work, so more of the right people find you",
  "Google and Meta ads built and run for you. You pay the ad spend directly to Google and Meta.",
  "Landing pages built to turn ad clicks into bookings",
  "Every new lead answered, followed up and booked by the same system",
],
install: [
  "Everything in the Convert build, plus:",
  "Your offer sharpened, so the ads have something worth clicking",
  "Google and Meta ad accounts, tracking and your first campaigns built",
  "Ad creative and copy produced for launch",
  "Landing pages built for your first campaigns",
  "A search plan for Google and AI search, ready for the monthly work",
],
cta: { type: "checkout", label: "Get started" },
```

`lets-talk` (id unchanged):

```ts
name: "Scale",
promise: "Custom software, integrations and AI agents.",
blurb:
  "Built around how your business runs, for a business that has outgrown a packaged plan. A business with several locations is one case of it.",
features: [
  "Custom software built around how your business runs",
  "Integrations with the systems you already use",
  "AI agents that take on work your team does by hand",
  "Rollout across several locations or brands",
],
cta: { type: "contact", label: "Book a call", href: "/#book" },
```

Grow no longer lists email and SMS campaigns, payments and invoicing or a
dedicated strategist, and Convert no longer says "12 automatic follow-ups":
section 5 of the spec defines Grow as Convert plus the three lead-generation
items, and the service sheet words follow-up as "until the lead books or says
no". Both are owner checklist items (section 12).

---

## 4. Data layer

### 4.1 lib/checkout-math.ts (new, pure)

No runtime imports (only `import type`), so it can be tested with plain
fixtures. Everything that reads a completed Checkout Session or does credit
arithmetic lives here.

```ts
import type Stripe from "stripe";
import type { OrderRow } from "@/lib/orders-data";

export type ShippingAddress = {
  line1: string | null; line2: string | null; city: string | null;
  state: string | null; postal_code: string | null; country: string | null;
};

export type CheckoutRoute = "care" | "order" | "plan";

/** care: subscription + metadata.kind=care. order: payment mode. plan: anything else (tier subscription). */
export function routeCheckoutSession(s: Pick<Stripe.Checkout.Session, "mode" | "metadata">): CheckoutRoute;

/**
 * From an EXPANDED s.line_items only (no I/O): total quantity across lines and
 * the first line's unit price. Null when the session carries no line items.
 */
export function sessionLineSummary(s: Stripe.Checkout.Session): { quantity: number; unitAmount: number | null } | null;

/**
 * Ship-to from s.collected_information.shipping_details (dahlia API), falling
 * back to a top-level shipping_details if present. amount = s.shipping_cost?.amount_total ?? 0.
 */
export function shippingFromSession(s: Stripe.Checkout.Session): { name: string | null; address: ShippingAddress | null; amount: number };

/** Every custom field with a value, by key: text.value, dropdown.value or numeric.value, trimmed. */
export function checkoutFieldsFromSession(s: Stripe.Checkout.Session): Record<string, string>;

/** Integer in [range.min, range.max]; floors decimals; anything non-finite or below min is min. */
export function clampQuantity(value: unknown, range: { min: number; max: number }): number;

/**
 * Pre-tax amount a Pilot order credits, capped at setupCents. 0 when the order
 * is already credited, or its status is not paid or partially_refunded.
 * net = amount_total - amount_tax - amount_refunded (each null as 0). Refunds
 * come off the pre-tax amount first, which never over-credits. Clamped to [0, setupCents].
 */
export function pilotCreditCents(
  order: Pick<OrderRow, "status" | "amount_total" | "amount_tax" | "amount_refunded" | "credited_at">,
  setupCents: number,
): number;

/**
 * The credit a completed tier session actually applied: reads
 * metadata.pilot_credit_order_id, pilot_credit_amount and pilot_credit_coupon;
 * amountCents = min(Number(pilot_credit_amount) or 0, s.total_details?.amount_discount ?? 0).
 * Null when the session carried no credit.
 */
export function pilotCreditFromSession(s: Stripe.Checkout.Session): { orderId: string; amountCents: number; couponId: string | null } | null;
```

### 4.2 lib/orders-data.ts

```ts
export type FulfillmentStatus = "unfulfilled" | "shipped" | "delivered" | "cancelled";

export type OrderRow = {
  ...every existing field,
  quantity: number;
  unit_amount: number | null;
  shipping_name: string | null;
  shipping_address: ShippingAddress | null;
  shipping_amount: number | null;
  checkout_fields: Record<string, string>;
  fulfillment_status: FulfillmentStatus | null;
  shipped_at: string | null;
  credit_amount: number | null;
  credited_at: string | null;
  credited_session_id: string | null;
  credit_coupon_id: string | null;
  credit_note: string | null;
};

/** CHANGED: extra gains quantity, unitAmount and physical. */
export function orderFromSession(
  s: Stripe.Checkout.Session,
  extra: { productId: string | null; paymentMethodType: string | null; status: OrderStatus; quantity?: number; unitAmount?: number | null; physical?: boolean },
): Omit<OrderRow, "id" | "created_at" | "updated_at" | "client_id" | "amount_refunded" | "refunded_at"
  | "shipped_at" | "credit_amount" | "credited_at" | "credited_session_id" | "credit_coupon_id" | "credit_note">;
```

`orderFromSession` adds: `quantity: extra.quantity ?? 1`, `unit_amount:
extra.unitAmount ?? null`, `shipping_name`, `shipping_address`,
`shipping_amount` from `shippingFromSession` (shipping fields null and amount
null when there is no address), `checkout_fields:
checkoutFieldsFromSession(s)`, `fulfillment_status: extra.physical ?
"unfulfilled" : null`. The upsert never names the credit or `shipped_at`
columns, so a webhook retry never resets them.

```ts
/** CHANGED: optional product filter (trap T4: a stand order must not start the care clock). */
export async function getLatestOrderForClient(client: Client, opts?: { productIds?: readonly string[] }): Promise<OrderRow | null>;

/**
 * NEW. Links an order to a client that already exists, never creates one
 * (Review Magnet). Same mode only. Match order: clientReferenceId, then the
 * order's Stripe customer, then its email. Sets orders.client_id and returns
 * the client id, or null when nobody matches.
 */
export async function linkOrderToExistingClient(order: OrderRow, opts: { clientReferenceId: string | null; isTest: boolean }): Promise<string | null>;
```

### 4.3 lib/pilot-credit.ts (new)

```ts
import { db, type Client } from "@/lib/clients-data";
import { productMeta } from "@/config/products";
import { pilotCreditCents } from "@/lib/checkout-math";
import type { OrderRow } from "@/lib/orders-data";

/** Product ids whose orders credit toward a growth setup (today: ["pilot"]). */
export const CREDIT_PRODUCT_IDS: readonly string[];

export type CreditablePilotOrder = { order: OrderRow; netPaidCents: number };

/**
 * Newest order of a credit product for this client, same mode
 * (livemode = !client.is_test), status paid or partially_refunded,
 * credited_at null, with pilotCreditCents(order, Infinity) > 0. Matched by
 * client_id, then stripe_customer_id, then email (ilike). Null otherwise.
 */
export async function findCreditablePilotOrder(
  client: Pick<Client, "id" | "is_test" | "stripe_customer_id" | "primary_email">,
): Promise<CreditablePilotOrder | null>;

/** Remembers the latest coupon offered for this order (credit_coupon_id). Best effort: never throws. */
export async function recordPilotCreditCoupon(orderId: string, couponId: string): Promise<void>;

export type MarkCreditResult = "marked" | "already_credited" | "not_found";

/**
 * The once-only mark. One conditional update:
 *   update orders set credit_amount, credited_at = now(), credited_session_id,
 *     credit_coupon_id = coalesce(couponId, credit_coupon_id), credit_note
 *   where id = orderId and livemode = livemode and credited_at is null
 * No row updated: a second select tells already_credited from not_found.
 * A database error throws (the webhook answers 500 and Stripe retries; the
 * condition makes the retry safe).
 */
export async function markPilotCredited(input: {
  orderId: string; amountCents: number; sessionId: string; couponId: string | null; livemode: boolean; note?: string | null;
}): Promise<MarkCreditResult>;
```

### 4.4 lib/products-data.ts

```ts
export type DisplayProduct = Omit<ProductMeta, "currency"> & {
  currency: string;
  amount: number;
  compareAtAmount: number | null;
  /** NEW: a products row exists. False before the migration, or when the DB is unreachable. */
  inDb: boolean;
  /** Live: row active and a live price. Test: a sandbox price (Purchasable is ignored in test mode). */
  purchasable: boolean;
  monthly: { amount: number; trialDays: number; ready: boolean } | null; // ready follows the same mode rule
};

/** CHANGED: optional mode, default "live". Callers that pass nothing behave exactly as today. */
export async function getDisplayProduct(id: string, opts?: { mode?: StripeMode }): Promise<DisplayProduct | null>;

export type CareLevelOption = {
  id: ProductId;
  name: string;               // care.name
  includes: readonly string[];
  currency: string;           // uppercase
  setupAmount: number;        // cents; 0 for the parent's own care
  monthlyAmount: number;      // cents
  trialDays: number;
  isDefault: boolean;         // the parent's own care plan
};

/**
 * NEW. The care plans a client of parentId can pick, default first. The
 * parent's own care is always listed (from its row, or meta defaults when the
 * row cannot be read). A care_level child is listed only when its row exists,
 * monthly_amount is set, (mode is test or row.active), the mode's monthly
 * price id exists, and (amount is 0 or the mode's one-time price id exists).
 */
export async function getCareLevels(parentId: string, mode: StripeMode): Promise<CareLevelOption[]>;
```

`ProductRow`, `getProduct`, `getAllProducts`, `allProductMeta` unchanged.

---

## 5. Purchase

### 5.1 lib/checkout.ts

```ts
export type CheckoutInput = {
  tier?: string;
  product?: string;
  attribution?: Record<string, unknown>;
  deal?: string;
  origin: string;
  urls?: { success: string; cancel: string };
  customerEmail?: string | null;
  clientReferenceId?: string | null;
  businessName?: string | null;
  mode?: StripeMode;
  /** NEW: a signed-in client's Stripe customer (same mode). Used instead of customerEmail. */
  customerId?: string | null;
  /** NEW: physical products, the starting quantity. Clamped to the product's range. */
  quantity?: number;
  /** NEW: portal upgrade from a Pilot. */
  pilotCredit?: { orderId: string; clientId: string; netPaidCents: number } | null;
};
```

**Attribution (trap T1).** `withAttribution(base, raw)` becomes exported and
safe: copy string attribution values first (same length rules), skip any key
in `RESERVED_METADATA_KEYS`, then write `base` over the result.

```ts
export const RESERVED_METADATA_KEYS = [
  "product", "tier", "kind", "parent", "client_id", "order_id", "deal",
  "pilot_credit_order_id", "pilot_credit_amount", "pilot_credit_coupon",
] as const;
export function withAttribution(base: Record<string, string>, raw: Record<string, unknown> | undefined): Record<string, string>;
```

**Customer.** `common(input, metadata, customFields)` takes the custom fields
as a parameter (default `[businessNameField(input.businessName)]`). When
`input.customerId` is set it sends `customer` and `customer_update: { name:
"auto", address: "auto" }` and no `customer_email`; otherwise as today.
`buildProductParams` and `buildPhysicalParams` omit `customer_creation` when
`customer` is set (Stripe refuses both).

**Pure builders** (exported, no I/O, so they can be checked with fixtures):

```ts
export function buildProductParams(a: { meta: ProductMeta; row: ProductRow; priceId: string; input: CheckoutInput }): Stripe.Checkout.SessionCreateParams;
export function buildPhysicalParams(a: { meta: ProductMeta; priceId: string; input: CheckoutInput }): Stripe.Checkout.SessionCreateParams;
export function buildCarePlanParams(a: {
  parent: ProductMeta; level: ProductMeta; levelRow: ProductRow;
  monthlyPriceId: string; setupPriceId: string | null;
  client: { id: string; business_name: string; stripe_customer_id: string | null };
  order: { id: string; paid_at: string | null; created_at: string } | null;
  email: string; urls: { success: string; cancel: string }; now?: Date;
}): Stripe.Checkout.SessionCreateParams;
export function withPilotCredit(
  params: Stripe.Checkout.SessionCreateParams,
  credit: { couponId: string; orderId: string; amountCents: number; currency: string; trialDays: number },
): Stripe.Checkout.SessionCreateParams;
```

**Routing.** `prepareCheckout(stripe, input)` keeps its signature:

1. `input.product` set: `meta = getProductMeta`; unknown: 400 "Unknown product.";
   `kind === "care_level"`: 400 "This plan is set up from your client portal.";
   `kind === "physical"`: `preparePhysical(input)`; else `prepareProduct(input)`.
2. Else, test mode: 400 "Convert and Grow cannot be bought in the Stripe sandbox yet." (no plan sandbox, section 13.2).
3. Else `prepareSubscription(stripe, input)`.

**`prepareProduct(input)`** (Webline, Pilot): refuse unless
`row && priceId && (mode === "test" || row.active)`; then
`buildProductParams`. Params as today, plus: success and cancel from
`meta.checkout`; image unaffected (image lives on the Stripe product).

**`preparePhysical(input)`** (Review Magnet): same row and price rule, then
`buildPhysicalParams`:

```ts
{
  mode: "payment",
  payment_method_types: cardOnly(),
  line_items: [{
    price: priceId,
    quantity: clampQuantity(input.quantity ?? 1, meta.quantity),
    adjustable_quantity: { enabled: true, minimum: meta.quantity.min, maximum: meta.quantity.max },
  }],
  customer_creation: "always",                       // omitted when customer is set
  invoice_creation: { enabled: true, invoice_data: { description: `${meta.name}: ${meta.tagline}`, metadata } },
  ...common(input, metadata, [businessNameField(input.businessName, "Business name, as printed on the stand"), reviewLinkField()]),
  shipping_address_collection: { allowed_countries: [...meta.shipping.countries] },
  custom_text: {
    submit: { message: meta.checkout.submitMessage },
    shipping_address: { message: "Where we ship your Review Magnet. Canada and the United States only." },
  },
  submit_type: "pay",
  allow_promotion_codes: true,
  success_url, cancel_url,                            // meta.checkout, unless input.urls
  payment_intent_data: { metadata, description: `${meta.name}: ${meta.tagline}` },
}
// metadata = withAttribution({ product: meta.id, kind: "physical" }, input.attribution)
```

`businessNameField(defaultValue, label = "Business name")` gains the label
parameter (Stripe allows 50 characters). `reviewLinkField()`:
`{ key: "review_link", label: { type: "custom", custom: "Google review link or business address" }, type: "text", optional: false, text: { maximum_length: 255 } }`.
No shipping rate: shipping is included in the price (section 13.9).

**`prepareSubscription(stripe, input)`** (Convert, Grow). As today, plus:

- `TRIAL_DAYS` local constant replaced by `PLAN_TRIAL_DAYS` from config/pricing.ts.
- Pilot credit, only when `input.pilotCredit` is set and there is no deal:
  `amount = Math.min(input.pilotCredit.netPaidCents, plan.setup_amount ?? 0)`.
  When `amount > 0` and `setupPrice` and `plan.stripe_setup_product_id` exist:

  ```ts
  const coupon = await stripe.coupons.create(
    {
      amount_off: amount,
      currency: (plan.currency || "cad").toLowerCase(),
      duration: "once",
      max_redemptions: 1,
      redeem_by: Math.floor(Date.now() / 1000) + 25 * 3600, // a Checkout Session lives 24 hours
      applies_to: { products: [plan.stripe_setup_product_id] },
      name: "Pilot credit",
      metadata: { kind: "pilot_credit", pilot_order_id: orderId, client_id: clientId, tier: tierId },
    },
    { idempotencyKey: `pilot_credit:${orderId}:${tierId}:${amount}:${Math.floor(Date.now() / 3_600_000)}` },
  );
  params = withPilotCredit(params, { couponId: coupon.id, orderId, amountCents: amount, currency, trialDays: PLAN_TRIAL_DAYS });
  await recordPilotCreditCoupon(orderId, coupon.id);
  ```

  A coupon error returns `{ ok: false, status: 502, error: "Couldn't apply your Pilot credit. Please try again, or email us and we will set it up for you." }`.
  Never fall through to a checkout without the credit.
- `withPilotCredit` sets `discounts: [{ coupon }]`, deletes
  `allow_promotion_codes` (Stripe takes one or the other), writes
  `pilot_credit_order_id`, `pilot_credit_amount` (cents as a string) and
  `pilot_credit_coupon` into the shared metadata object (session and
  `subscription_data`), and sets
  `custom_text.submit.message = "Your Pilot credit of {amount} comes off the Build & Install. The monthly starts {trialDays} days from today."`
  ({amount} with `formatMoney(..., { code: true })`).
- The coupon is restricted to the setup product because the first invoice
  also carries the $0 trial line of the monthly price; it can never spill
  onto the monthly. A coupon is a pre-tax discount, so tax is charged on
  setup minus credit.

**`prepareCarePlan(input)`**:

```ts
export type CarePlanInput = {
  productId: string;      // the parent (webline)
  level?: string;         // NEW: a care level id; default the parent's own care
  client; order; email; urls; mode?;  // unchanged
};
```

1. `parent = getProductMeta(productId)`, must have `care`.
2. `level = getProductMeta(input.level ?? parent.id)`; valid only if it has
   `care` and is the parent itself or a `care_level` whose `parent === parent.id`;
   else 400 "That care plan does not belong to this product."
3. Row and ids of the **level**: monthly price id required, `monthly_amount`
   required; for a care_level, live mode also requires `row.active`, and
   `row.amount > 0` requires the mode's one-time price id (the setup). Missing:
   503 (`TEST_NOT_SET_UP` in test mode, else `NOT_CONFIGURED`).
4. `buildCarePlanParams`:
   - `line_items`: `[{ price: monthlyPriceId, quantity: 1 }]`, plus
     `{ price: setupPriceId, quantity: 1 }` when `setupPriceId` is set (a
     one-time line goes on the first invoice and is charged today).
   - Clock: `careFirstChargeAt(order.paid_at ?? order.created_at ?? now, levelRow.monthly_trial_days)`,
     the same clock as Webline Care: counted from the Webline purchase.
   - metadata: `{ kind: "care", product: level.id, parent: parent.id, client_id, order_id? }`.
   - Charge sentence:
     - no setup, first charge later: `Nothing is charged today. Your first {monthly} charge is on {date}, then monthly.` (today's text)
     - no setup, no trial: `Your first {monthly} charge is today, then monthly.` (today's text)
     - setup, first charge later: `Today you pay the {setup} setup. Your first {monthly} monthly charge is on {date}, then monthly.`
     - setup, no trial: `Today you pay the {setup} setup and your first {monthly} month, then monthly.`
   - `custom_text.submit.message = charge sentence + " " + level.care.submitMessage`.
   - `subscription_data.description = "{level.care.name} for {business}"`; everything else as today (customer or email, `client_reference_id`, `payment_method_collection: "always"`, `allow_promotion_codes: true`, card only).

### 5.2 lib/stripe-tax.ts

`withTax(params)`: when `params.customer` is set, `customer_update` becomes
`{ ...params.customer_update, address: "auto", ...(params.shipping_address_collection ? { shipping: "auto" } : {}) }`
so tax follows the ship-to province for a returning customer (trap T9).
Nothing else changes.

### 5.3 app/api/checkout/route.ts

Body: `{ tier?, product?, attribution?, deal?, quantity? }`.

1. Both `tier` and `product`: 400 "Send a plan or a product, not both." (trap T3)
2. `product` set: `meta = getProductMeta(product)`; missing or
   `!meta.sellFrom.publicCheckout`: 400 "Unknown product." (Webline Plus is refused here.)
3. `quantity`: `Number(body.quantity)` when finite, passed through; the
   builder clamps it. Ignored for anything that is not physical.
4. The `checkout.error` dedupe key and title keep using the product or tier id.

### 5.4 components/webline/CheckoutButton.tsx

New optional prop `quantity?: number`, sent as `quantity` in the POST body
when set and added to the `begin_checkout` capture. Nothing else changes
(Phase 6 rewires tracking).

---

## 6. Webhook and provisioning

### 6.1 Branches in app/api/webhooks/stripe/route.ts

```
checkout.session.completed:
  route = routeCheckoutSession(s)
  care:  reportPurchaseToMeta(s); handleCareSession(stripe, s)
  order: lines = await readLines(stripe, s)
         reportPurchaseToMeta(s, { numItems: lines?.quantity ?? null })
         handleOrderSession(stripe, s, paid ? "paid" : "pending", lines)
  plan:  reportPurchaseToMeta(s)
         subscription upsert + subscription.created notice (as today)
         result = provisionClient(...) (as today; now returns upgradedFrom)
         settlePilotCredit(s, result)        // NEW, after provisioning
checkout.session.async_payment_succeeded:
  lines = await readLines(stripe, s); reportPurchaseToMeta(s, { numItems }); handleOrderSession(..., "paid", lines)
checkout.session.async_payment_failed: handleOrderSession(..., "failed", await readLines(stripe, s))
everything else: unchanged
```

`readLines(stripe, s)` (private): `sessionLineSummary(s)` when the session
carries expanded line items, else `stripe.checkout.sessions.listLineItems(s.id, { limit: 10 })`
fed to `sessionLineSummary`; any error is logged and returns null.

**`handleOrderSession(stripe, s, status, lines)`** (signature gains `lines`):

1. `meta = getProductMeta(s.metadata?.product)`; `productId = meta?.id ?? null`.
   A non-empty unknown `metadata.product` is recorded as `product_id = null`
   (no FK error, no 500) and named in the notification body.
2. `row = orderFromSession(s, { productId, paymentMethodType, status, quantity: lines?.quantity ?? 1, unitAmount: lines?.unitAmount ?? null, physical: meta?.kind === "physical" })`;
   keep the existing `paid_at` and FINAL status rules, and keep an existing
   `fulfillment_status` (never reset a shipped order).
3. Paid with an email:
   - `meta?.provisionsClient` true: `provisionClient` as today.
   - Otherwise (physical, or unknown product): `linkOrderToExistingClient(order, { clientReferenceId: s.client_reference_id, isTest: !s.livemode })`. No account, no invite, no onboarding.
4. Notification (unless the existing order was FINAL):
   - physical and paid: event `order.fulfil` (needs action) with
     `fulfilmentNotice(order, meta.name)` from lib/order-notices.ts; url the
     client when linked, else `/admin/subscriptions`; dedupe `order:${s.id}:fulfil`;
     data adds `quantity`, `shipping_address`, `checkout_fields`.
   - everything else: today's `order.paid` / `order.payment_failed` / `order.pending`.

**`handleCareSession(stripe, s)`**: unchanged except the words.
`planName = meta?.care?.name` (Webline Plus for a Plus session; the care task
`webline.welcome.care_plan` is ticked through `meta.care.taskKey`, shared by
both levels). `paidToday = s.amount_total > 0 ? formatMoney(s.amount_total, s.currency, { code: true }) : null`.
The activity summary and the `care_started` client notification come from
`careStartedCopy({ planName, paidToday, firstChargeText })`:

| paidToday | firstCharge | Notification body |
|---|---|---|
| null | date | `Thanks. Nothing was charged today. Your first monthly charge is on {date}. The plan is month to month, and you manage it from Billing.` (today's) |
| null | none | `Thanks. Your plan is active. It is month to month, and you manage it from Billing.` (today's) |
| amount | date | `Thanks. Your setup payment of {amount} went through. Your first monthly charge is on {date}. The plan is month to month, and you manage it from Billing.` |
| amount | none | `Thanks. Your first payment of {amount} went through and your plan is active. It is month to month, and you manage it from Billing.` |

Activity summary: `{planName} set up.` plus ` Paid {amount} today.` when
paidToday, plus ` First monthly charge {date}.` when there is a date. The
`care.started` activity already reaches the admin inbox through
`ACTIVITY_NOTIFICATIONS`, so a Plus setup is announced with its amount.

**`settlePilotCredit(s, result)`** (private, plan branch, after provisioning.
A failed notification is logged and swallowed; a database error from
`markPilotCredited` is rethrown, so the webhook answers 500 and Stripe
retries, which the conditional update makes safe):

1. `credit = pilotCreditFromSession(s)`.
2. credit present and `s.status === "complete"`:
   - `amountCents > 0`: `markPilotCredited({ orderId, amountCents, sessionId: s.id, couponId, livemode: s.livemode })`.
     `marked`: notify `pilot.credited` ("{client} moved from Pilot to {Tier}: {amount} Pilot credit applied to the setup", url the client).
     `already_credited` or `not_found`: notify `pilot.credit_conflict` (owner, needs action): "{client}'s Pilot credit was applied to a second checkout. Check both purchases in Stripe."
   - `amountCents === 0` (the coupon did not apply): `pilot.credit_conflict`: "{client} moved to {Tier} but the Pilot credit did not apply. Apply it by hand (section 11 of docs/3.5/PHASE2_DESIGN.md)."
3. No credit in the session but `result.upgradedFrom` is a credit product and
   `findCreditablePilotOrder(client)` finds an order (the client bought from
   the public `/start`): `pilot.credit_conflict` with the same by-hand line.

**`reportPurchaseToMeta(s, opts?)`** (gains `opts: { numItems?: number | null }`):
passes `numItems` and `sourcePath: getProductMeta(s.metadata?.product)?.path ?? "/start"`.

### 6.2 lib/meta-conversions.ts

`reportPurchase(input)` gains `numItems?: number | null` and
`sourcePath?: string | null`:

- `sourceUrl = business.url + (input.sourcePath ?? "/start")` (Webline was
  wrongly reported as `/start`).
- `custom = { content_name: item, content_ids: [item], content_type: "product", ...(numItems ? { num_items: numItems } : {}) }` when `item` is set.
- `value` stays `amount_total / 100` and `currency` stays the session
  currency, uppercased by `sendMetaEvent` (CAD). Every product reaching this
  path therefore carries value and CAD. Event id scheme unchanged.

### 6.3 lib/admin-notify.ts

Add to `ADMIN_EVENTS`:

```ts
"order.fulfil": { category: "sales", severity: "success", needsAction: true, label: "Order to ship" },
"pilot.credited": { category: "sales", severity: "success", label: "Pilot credit applied" },
"pilot.credit_conflict": { category: "billing", severity: "warning", audience: "owner", needsAction: true, label: "Pilot credit needs a look" },
"client.upgraded": { category: "clients", severity: "success", label: "Client upgraded" },
```

### 6.4 lib/order-notices.ts (new, pure)

```ts
/** order.fulfil title and body. */
export function fulfilmentNotice(order: Pick<OrderRow, "quantity" | "business_name" | "name" | "email" | "shipping_name" | "shipping_address" | "checkout_fields" | "amount_total" | "currency" | "livemode">, productName: string): { title: string; body: string };
// title: `${buyer} ordered ${q} ${productName}${q === 1 ? "" : "s"}: make and ship ${q === 1 ? "it" : "them"}`
// body, joined with " · ": `Ship to ${shipping_name}, ${line1}, ${line2?}, ${city} ${state} ${postal_code}, ${country}`,
//   `Name on the stand: ${checkout_fields.business_name ?? business_name}`,
//   `Review link: ${checkout_fields.review_link ?? "not given"}`, `Paid ${amount}`, sandbox note when !livemode.
// A missing address prints "No ship-to address: check the order in Stripe".

export function careStartedCopy(a: { planName: string; paidToday: string | null; firstChargeText: string | null }): { summary: string; body: string };
```

### 6.5 lib/client-ops.ts

`goLiveClient` also completes `pilot.go_live.switch_on` beside the three
keys it completes today. No other change (Pilot has no care gate; any care
level satisfies `missingCarePlan`, which is right).

### 6.6 lib/clients-data.ts and lib/mail/welcome.ts

- `ACTIVITY_NOTIFICATIONS` gains `"client.upgraded": { event: "client.upgraded", actors: ["system"] }`.
- `activateMembershipsForUser` passes `variant: getProductMeta(m.client.plan_id)?.portal?.kind === "pilot" ? "pilot" : "standard"` to `clientWelcomeEmail`.
- `clientWelcomeEmail(opts)` gains `variant?: "standard" | "pilot"` (default
  standard, today's email). The pilot owner email: subject
  `Your ${business.name} Pilot has started`; paragraphs
  `Your Pilot account for {business} is live and your checklist is waiting in the portal.`
  and `Two of those steps are yours today. The rest is on us.`; steps:
  1. "Tell us about your business": "Your services, your service area, and how leads reach you today. It is what we set the Pilot up from."
  2. "Book your kickoff call": "We go through how leads reach you now and switch on the pieces the Pilot runs."
  3. "Then watch your bookings": "Once the Pilot is switched on, every lead it handles and every booking it makes shows in your portal. The 21 days start that day."
  CTA "Open your onboarding". No agreement step (section 13.1). Teammate email unchanged.

### 6.7 Provisioning (lib/client-provisioning.ts)

`provisionClient(input)` keeps its input type; the result gains
`upgradedFrom: string | null`.

1. Guarantee (decision 7): a new client is always
   `guarantee_eligible: false, guarantee_status: "not_eligible"` (literal, as
   `lib/lead-accounts.ts` does; the DB default would read "not_started"). The
   existing-client branch no longer touches the two guarantee fields. Remove
   the `getTierMeta` import and the `tier` variable.
2. Guard: `product = getProductMeta(input.plan_id)`; when `product &&
   !product.provisionsClient` throw `"${product.name} does not create a client account"`.
3. Upgrade, existing-client branch: `upgrading = Boolean(input.plan_id &&
   client.plan_id && client.plan_id !== input.plan_id &&
   canUpgrade(client.plan_id, input.plan_id))`. When upgrading:
   `patch.plan_id = input.plan_id`; `upgradedFrom = old plan id`.
4. Onboarding: when upgrading and the active run exists, close it with
   `updateOnboarding(run.id, { completed_at: now, stage: "complete", stage_entered_at: now, metadata: { ...run.metadata, closed_reason: "upgraded", upgraded_to: input.plan_id } })`
   and treat it as no run. The new run is created with
   `kind: upgrading ? "upgrade" : "initial"`, `plan_id: client.plan_id` (now
   the tier). After the run: upgrading sets `status: "onboarding"` whatever
   the status was; otherwise today's pending/lead rule.
   `liveDays = product?.onboarding?.targetLiveDays ?? 14`.
5. Activity when upgrading: `client.upgraded`, summary
   `Moved from ${offerName(old)} to ${offerName(new)}`, visibility client
   (reaches the admin inbox through 6.6).
6. Welcome notification (only when a run was created):
   - upgrading: subject `Your ${offerName(new)} onboarding has started`, body
     "Your Pilot checklist is closed and your new one is open. Two quick things to do today: accept your agreement and book your kickoff call."
   - else: subject as today; body `product?.onboarding?.welcomeBody` when the
     purchased product has one, else today's kickoff text.
   The Webline purchase email (`product?.id === "webline"`) is unchanged.

---

## 7. Portal

### 7.1 app/portal/(app)/actions.ts

**`startCheckoutAction(formData)`** (same signature):

```
offer = form "offer"; client = sess.client
tier = getTierMeta(offer); product = getProductMeta(offer); planProduct = getProductMeta(client.plan_id)
lead: allowed = (tier && tier.cta.type === "checkout") || Boolean(product?.sellFrom.portalPlans)
not lead: allowed = Boolean(tier && tier.cta.type === "checkout" && canUpgrade(client.plan_id, tier.id))
not allowed: lead -> "That plan is not available here. Book a call and we will set it up.";
             else -> "This account already has a plan. Email us to change it." (today's text)
credit = !lead && tier && planProduct?.creditsTowardSetup ? await findCreditablePilotOrder(client) : null
prepareCheckout(stripe, {
  tier/product as today, attribution, origin, mode, urls (today's),
  customerEmail: sess.email, customerId: client.stripe_customer_id, clientReferenceId: client.id, businessName,
  pilotCredit: credit ? { orderId: credit.order.id, clientId: client.id, netPaidCents: credit.netPaidCents } : null,
})
```

The `checkout.started` activity data adds `upgrade_from` and
`pilot_credit_cents` when present; its summary for an upgrade is
`{who} started checkout for {Tier} (upgrade from Pilot)`.

**`startCarePlanAction(formData: FormData)`** (gains the form data;
`PortalForm` already passes it):

```
parent = getProductMeta(client.plan_id); no parent.care -> today's refusal
existing guard (careIsSetUp) unchanged
level = form "level" || parent.id
levels = await getCareLevels(parent.id, mode)
level not in levels -> "That plan is not available. Refresh the page and try again."
order = await getLatestOrderForClient(client, { productIds: [parent.id] })
prepareCarePlan({ productId: parent.id, level, client, order, email, urls (today's), mode })
activity care.checkout_started summary: `${who} opened ${levelName} setup`
```

### 7.2 Billing care step (app/portal/(app)/billing/page.tsx)

Data: `parent = product?.care ? product : undefined`;
`levels = parent ? await getCareLevels(parent.id, modeOfClient(client)) : []`;
`levelMeta = getProductMeta(care?.product_id)?.care ? getProductMeta(care.product_id) : parent`;
the Monthly row reads `getDisplayProduct(levelMeta.id)` for the level the
client is on. Orders: `getLatestOrderForClient(client, { productIds: [client.plan_id] })`.

Not set up, two or more levels: one Panel.

- Title: `Hosting and care`. Badge: `Needs setup` (warn).
- Intro: `Pick the plan for your site and add a card. Your site goes live once one is set up.`
- Grid `sm:grid-cols-2`, one bordered card per level (default first):
  - Title: level name.
  - Price line: `{monthly} a month` (`formatMoney(..., { code: true })`).
  - Default level: `Nothing is charged today. Your first charge lands {trialDays} days after your purchase.`
  - Level with setup: `Plus a {setup} setup, charged today. Your first monthly charge lands {trialDays} days after your purchase.`
  - Includes list (level includes).
  - Button (owners and admins): `PortalForm action={startCarePlanAction}` with hidden `level` = level id, `SubmitButton` "Set up {name}", pending "Opening secure page". Members see "Ask your account owner to set this up."
- Footnote: `A care plan is required for as long as we host your site. Both are month to month. Cancel from Manage billing, and we move the site to hosting in your name when you ask.`

Not set up, one level: today's panel, unchanged except the button posts
`level` = parent id.

Set up: today's panel with `levelMeta.care.name` as the title and its
includes. When the client is on the default level and another level is
offered, add under the Terms row:
`To move to {other level name}, email {business.email}. We switch it over for you.`

Other billing copy for a Pilot (`product.portal.kind === "pilot"`): subtitle
`Your purchase, and where to update your card or download receipts.`; the
upsell line `Moving to Convert or Grow? Open Plans. What you paid for the Pilot comes off the setup.`
(with a link to `/plans`). Webline keeps today's lines.

### 7.3 Plans (app/portal/(app)/plans/page.tsx)

- Lead: today's page. The setup line uses `PLAN_TRIAL_DAYS` instead of "30".
- Pilot client (`planProduct?.upgradeTo?.length`), new view:
  - `PageHeader` title `Move to Convert or Grow`, subtitle `Pay here and your Pilot checklist closes and your new one opens the same minute. Both plans are month to month.`
  - Data: `getDisplayTiers()` filtered to `upgradeTo` plus the contact tier; `credit = planProduct.creditsTowardSetup ? await findCreditablePilotOrder(client) : null`.
  - Notice (ok) when credit: `What you paid for your Pilot, {netPaid}, comes off the Build & Install at checkout. It can be used once.`
    Notice (info) when none: `Your Pilot credit has already been used, so the full Build & Install applies. Questions? Email {business.email}.`
  - Each upgrade tier card: name, promise, monthly `{monthly} /mo`, then
    - credit: `{setup} Build & Install, less your {applied} Pilot credit: {due} today, plus tax where it applies. The monthly starts {PLAN_TRIAL_DAYS} days later.` where `applied = pilotCreditCents(credit.order, setup)`, `due = setup - applied`.
    - no credit: `{setup} Build & Install today, plus tax where it applies. The monthly starts {PLAN_TRIAL_DAYS} days later.`
    - first 6 features, then `PortalForm` with hidden `offer` = tier id, button `Choose {name}` (owners and admins).
  - Scale card: promise and blurb, button `Book a call` to `portal.kickoffCalUrl` (today's pattern).
  - Foot note: `Checkout is handled by Stripe. Prices in CAD.`
- Any other non-lead: today's "already has a plan" panel.

### 7.4 Navigation and other portal copy

- `components/portal/PortalShell.tsx`: `PortalNavFeatures` gains `plans?: boolean`.
  Filter: lead keeps `LEAD_NAV`; otherwise `/plans` shows only when
  `features.plans`, `/calls` as today.
- `app/portal/(app)/layout.tsx`:
  `features={{ bookedCalls: product ? Boolean(product.portal?.bookings) : true, plans: client.status === "lead" || Boolean(product?.upgradeTo?.length), lead: ..., testAccount: ... }}`
  with `product = getProductMeta(client.plan_id)`.
- `app/portal/(app)/page.tsx` (home), branch on `product?.portal?.kind`:
  - welcome notice, pilot: `You are in. Two things to do today: tell us about your business and book your kickoff call. We switch the Pilot on for the leads you already get as soon as we have them.`
  - onboarding complete, pilot: `Your Pilot checklist is complete. Every lead it handles and every booking it makes shows on Bookings.`
  - plan panel, pilot: title `Your Pilot`, text `A 21-day run on the leads you already get: missed-call text-back, a reply to every new lead in under a minute, follow-up and online booking. Ready for more? Move to Convert or Grow from Plans, and what you paid for the Pilot comes off the setup.` with a `See plans` link to `/plans`.
  - website products keep today's copy.
- `app/portal/(app)/onboarding/page.tsx` empty state: website: today's; pilot:
  `Your Pilot checklist is complete. If you move to Convert or Grow, a new checklist appears here.`; tiers: today's.
  Replace `isProductPlan` with `getProductMeta(client.plan_id)?.portal?.kind`.
- `app/portal/(app)/agreements/page.tsx`: the website subtitle only when
  `portal.kind === "website"`; every other plan gets the general subtitle.

---

## 8. Admin

### 8.1 lib/product-sync.ts

```ts
/** CHANGED behaviour: also brings tax_code in line when meta.stripe.taxCode is set. */
export async function reconcileProductCopy(opts: { secret: string; meta: ProductMeta; productId: string }): Promise<boolean>;

/** NEW: the monthly (care) Stripe product's name and description, from meta.care. */
export async function reconcileCareCopy(opts: { secret: string; meta: ProductMeta; productId: string }): Promise<boolean>;

/** CHANGED behaviour: products.create adds tax_code when set, and metadata.kind
 *  "one_time" | "care_setup" | "physical" by meta.kind. Signature unchanged. */
export async function syncProductToStripe(opts: { secret; meta; currency; amountCents; imageUrl?; existing }): Promise<{ productId; priceId }>;

export async function syncCarePlanToStripe(...): unchanged.

/** NEW: absolute image URL or null. `${business.url}${meta.stripe.imagePath}`. */
export function stripeImageUrl(meta: ProductMeta): string | null;
```

### 8.2 lib/admin-api/pricing/write.ts and view.ts

`updateProductSettings(db, id, patch)` (signature unchanged):

- Stripe image: `stripeImageUrl(meta)` replaces `${business.url}${meta.path}/opengraph-image`.
- After the price loop: `reconcileProductCopy` (as today) and, when
  `meta.care && row.stripe_monthly_product_id`, `reconcileCareCopy`. Both
  only logged on failure.
- Revalidate `meta.path` and every `meta.revalidate` path (replaces the
  hardcoded `/` and `/llms.txt`).
- Labels: amount `meta.amountLabel.toLowerCase()`, monthly `${meta.care.name} monthly fee`.

`PricingProductView` gains, additively:

```ts
kind: "standalone" | "care_level" | "physical";
parentId: string | null;         // webline_plus -> "webline"
amountLabel: string;             // "One-time fee" | "Setup fee" | "Price each" | "Pilot fee"
hasMonthly: boolean;             // meta.care present (Webline, Webline Plus)
monthlyName: string | null;      // "Webline Care" | "Webline Plus" | null
```

`monthly` and `trialDays` keep their current values for products without a
monthly part (0 and 30). `readProducts` and `productViews` already list every
row that has meta, in `productMeta` order. `PATCH /pricing/products/:id`,
`input.ts` and every route are unchanged.

### 8.3 Admin, Pricing web page and action

`app/admin/(dashboard)/pricing/actions.ts`, `updateProductAction(formData)`:
keep the dollar parsing and the web rules (monthly must be above 0, trial
days 1 to 365), convert to cents, then call
`updateProductSettings(getSupabaseAdmin(), id, { amount, compareAt, active, monthly?, trialDays? })`.
This removes the web path's archive-before-save bug (map c, T1): the old price
is archived only after the database points at the new one. Errors: an
`ApiError` with code `compare_at` redirects `?e=compare_at`; status 404
`?e=notfound`; code `stripe` `?e=stripe`; anything else `?e=db`. Success
`?ok=1`. Revalidation now happens inside `updateProductSettings`. The plan
action is unchanged.

`app/admin/(dashboard)/pricing/page.tsx`:

- Notices: add `compare_at: "The compare-at price must be higher than the one-time amount."`;
  `stripe` becomes `"Stripe did not accept a new price, so that price was not saved. Anything else on the form was saved. Try again in a moment."`.
- Products intro: `Every product the site sells, in the order the site lists them. Prices are in CAD. Saving a new amount creates a new Stripe price, points the site at it, and only then archives the old one. Existing subscribers keep their current price.`
- Iterate `productMeta`, look up the row by id:
  - Row present: `ProductForm({ meta, product: row, canEdit })`.
  - Row missing: a Panel titled `meta.name` with `Notice kind="info"`:
    `Not in the database yet. The owner applies supabase/migrations/20261127000002_phase2_offers.sql, then this card becomes editable.` No form.
  - DB rows with no meta are not shown (today they showed a bare card).
- `ProductForm`:
  - Title `product.name || meta.name`; beside it a small kind label:
    standalone `One-time`, care_level `Care level for {parent.name}`, physical `Shipped`.
  - Status (right): `Live in Stripe` / `Not yet in Stripe` (today's rule), and `Paused` when `!product.active`.
  - Tagline.
  - Fields: `{meta.amountLabel} (CAD)`, `Compare-at price (CAD, optional)`.
  - Care block when `meta.care`: name, `meta.care.adminNote`, `Monthly (CAD)`, `First charge after (days)`.
  - Physical: read-only line `Buyers choose {min} to {max} at checkout and enter their business name and Google review link. Ships to Canada and the United States. No shipping is charged.`
  - Active checkbox label: standalone `Purchasable (uncheck to pause sales; the page shows a Book a call button instead)`; physical `Purchasable (uncheck to pause sales)`; care_level `Offered at the care step (uncheck to offer only {parent.care.name})`.
  - Page line: standalone and physical `Public page: {path}`; care_level `Offered in the client portal care step, and named on {path}`.
  - Save button `Save {name}`.

### 8.4 Test mode

`lib/test-mode-data.ts`:

- `TestModeStatus.products[]` gains `inDatabase: boolean`;
  `catalogReady = products.filter((p) => p.inDatabase).every(...)` so a
  product whose migration is not applied never blocks switching test mode on.
- `setupTestCatalog()` returns `{ ok: true; created: string[]; skipped: string[] }`
  (`skipped`: `"{name}: not in the database yet"`); image from
  `stripeImageUrl(meta)`; after building or reusing the sandbox products it
  runs `reconcileProductCopy` and, with care, `reconcileCareCopy` with the
  test secret on the sandbox product ids. It still builds paused products, so
  they can be rehearsed.

`lib/admin-api/testMode/index.ts`: catalog rows gain `inDatabase` (additive);
the docstring says "every product and care plan". `rebuildTestCatalog` is unchanged.

`app/admin/(dashboard)/test-mode/page.tsx` copy:

- Subtitle: `Buy any product on the live site with a Stripe test card and walk the whole onboarding. No money moves, and nothing here reaches a real customer.`
- ok=on: `Test mode is on in this browser for two hours. Use the links below to buy.`
- Status line: `Checkout in this browser now uses the Stripe sandbox. Every other visitor, and every other browser, still pays for real. It switches itself off after two hours.`
- Replace the single "Go buy Webline" link with a "Rehearse a purchase" list:
  - Webline: link `/webline`, `Buy Webline`.
  - Webline Plus: text `Buy Webline first, then pick Webline Plus on the Billing page of that test client's portal.`
  - Pilot: link `/start`, `Buy the Pilot`.
  - Review Magnet: `<CheckoutButton productId="review_magnet" purchasable={catalog row ready} location="admin_test_mode">Buy a Review Magnet</CheckoutButton>`.
  - Note: `Convert and Grow cannot be bought in the sandbox yet, so a Pilot credit cannot be rehearsed here.`
- Catalog copy: `Build the test catalog: every product and care plan, at today's prices, inside the sandbox.`; a row with `!inDatabase` shows `Not in the database yet`.
- `?ok=catalog` notice also prints the skipped list when the action passes it (`&s=` count is enough).

### 8.5 Coupons (web)

`lib/coupon-scopes.ts` `scopeOptions()`: product scope label
`${p.name}: ${p.amountLabel.toLowerCase()}` and help
`Only works on a ${p.name} checkout, and only against the ${p.amountLabel.toLowerCase()}.`;
for a care level the help says `Only works when the client sets up ${p.care.name}, and only against its setup fee.`
Care scopes unchanged. The mobile app's closed coupon scope list is not
extended in Phase 2 (section 13.11).

### 8.6 Plan pickers and the admin API plan list (part of the foundation package)

- `lib/admin-api/clients/core/enums.ts`: `PLAN_IDS = ["convert", "grow", "lets-talk", "webline", "pilot"]`.
- `lib/admin-api/clients/core/labels.ts` `planOptions`: tiers with
  `guarantee: false` (literal), then `planProducts()` only, `guarantee: false`,
  `needsCarePlan: Boolean(p.care)`. `PlanOption` type unchanged.
- `app/admin/(dashboard)/clients/new/page.tsx`: plan help text
  `Drives which checklist tasks are created. New clients are never guarantee-eligible.`;
  tier options print the name only; the product optgroup iterates
  `planProducts()` with label `{name} (one-time)`.
- `components/admin/clients/AccountForm.tsx`: product optgroup iterates `planProducts()`.

### 8.7 docs/mobile-admin/PROMPT.md

Update section 8.12 Products bullet (one card per product; label the amount
with `amountLabel`; monthly fields only when `hasMonthly`; the Purchasable
switch on a care level reads "Offered at the care step"), section 8.15 (any
product, catalog rows may be "Not in the database yet"), the planOptions and
`planId` notes (pilot), and add this change-log entry (date of the commit):

> **2026-11-2X**: Tekmadev 3.5 Phase 2, new offers. Additive, plus one new
> enum value. `GET /pricing` lists, once the owner applies migration
> 20261127000002 and in this order after Webline: `webline_plus` (Webline
> Plus, a care level of Webline), `review_magnet` (Review Magnet, shipped)
> and `pilot` (Pilot). Every product gains `kind` ("standalone" |
> "care_level" | "physical"), `parentId`, `amountLabel`, `hasMonthly` and
> `monthlyName`: label the one-time field with `amountLabel` and show the
> monthly fields only when `hasMonthly`. `PATCH /pricing/products/:id` is
> unchanged. `GET /test-mode` catalog rows gain `inDatabase`. `GET /meta`
> plan options add `pilot` (kind product, needsCarePlan false), and a
> client's `planId` may now be "pilot": accept it wherever a plan id is
> parsed. Inbox event keys added: `order.fulfil` (Order to ship, needs
> action), `pilot.credited`, `pilot.credit_conflict` (owner, needs action),
> `client.upgraded`. Let's Talk now shows as Scale (id `lets-talk`
> unchanged). Coupons made on the website for the new products are not in the
> app's scope list yet and stay hidden in the app.

And the ready-to-paste prompt for the Tekmadev Admin app session (put it in
the package report):

> Tekmadev API update (Phase 2 of 3.5). Update the mock fixtures and zod
> schemas; nothing is removed. 1) Pricing: each product in `GET /pricing`
> now has `kind`, `parentId`, `amountLabel`, `hasMonthly`, `monthlyName`.
> Render one card per product in the order received. Label the one-time
> field with `amountLabel`. Show "{monthlyName} monthly (CAD)" and "First
> charge after (days)" only when `hasMonthly` is true. For `kind ===
> "care_level"` label the Purchasable switch "Offered at the care step".
> Add fixtures for webline_plus (setup 49700, monthly 29700, trialDays 30),
> review_magnet (19700, hasMonthly false) and pilot (149700, hasMonthly
> false). 2) Test mode: catalog rows have `inDatabase`; when false show "Not
> in the database yet" and do not count the row as not ready. 3) Plans:
> accept "pilot" as a plan id everywhere (client planId, plan options, the
> Add client picker shows it as "Pilot (one-time)"). 4) Inbox: add labels for
> `order.fulfil` ("Order to ship", needs action), `pilot.credited`,
> `pilot.credit_conflict` (owner only, needs action), `client.upgraded`;
> unknown keys must still render with the server label. 5) The plan named
> "Let's Talk" is now "Scale".

---

## 9. /start

### 9.1 Files and data

- `app/start/page.tsx` (server, `force-dynamic`, noindex as today):
  `mode = await checkoutMode()`;
  `[tiers, pilot] = await Promise.all([getDisplayTiers(), getDisplayProduct("pilot", { mode })])`;
  deal lookup as today. Renders `<Nav /> <StartLadder ... /> <Footer />`.
  `metadata.description`: `Plans and checkout for Tekmadev clients, shared after a call.`
- `components/start/StartLadder.tsx` (new, client): props
  `{ tiers: DisplayTier[]; pilot: DisplayProduct | null; deal: string | null; dealInfo: string | null; trialDays: number }`.
  Pilot shown only when `pilot?.inDb`.
- `components/sections/PricingTiers.tsx`: deleted (only `/start` imported it).

No motion wrappers and no entrance animation on cards or text. Every button
is at least 44px tall. Prices: `formatMoney(cents, currency, { cents: false, code: true })`,
except the large monthly figure, which keeps today's "$997" plus a "CAD/mo" suffix.

### 9.2 Layout

1. Header (centered, `max-w-2xl`): Eyebrow, H1, lede.
2. Banners, in order: deal (when `deal`), PROMO, status (`role="status"`).
3. Ladder grid: `grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch` with
   Pilot, Convert, Grow. Without a Pilot: `lg:grid-cols-2 max-w-5xl mx-auto`.
4. Scale row: one full-width card (`sm:flex sm:items-center sm:justify-between gap-6`),
   text on the left, "Scoped on a call" and the button on the right.
5. Footnote (centered, small).

Checkout: one `startCheckout(target)` where `target` is `{ tier: id }` or
`{ product: "pilot" }`, never both in one request. Same attribution and
`mctx` payload as today, `trackMeta("InitiateCheckout", { content_name: id })`,
`captureEvent("begin_checkout", { tier | product: id, ...attribution })`.
On `checkout=success` it fires `captureEvent("checkout_success", ...)` as today.

### 9.3 Copy (exact)

Eyebrow: `Your plan`

H1: `Start with the leads you already get, then bring in more.`

Lede: `Convert answers, follows up and books every lead that already reaches you. Grow does the same and brings in new leads through Google and AI search, ads we build and run, and landing pages. If you want to see it work first, run a 21-day Pilot on your own leads.`

Deal banner: `Startup deal applied.` followed by `dealInfo` (today's text).

PROMO banner: `PROMO.text` (section 3.4).

Status banners:

- success, `offer=pilot`: `You're in. Your client portal invite is on its way to your inbox, so give it a few minutes. Set your password, then book your kickoff call.`
- success, otherwise: `You're in. Your client portal invite is on its way to your inbox, so give it a few minutes. Set your password and your onboarding starts today.`
- cancelled: `Checkout cancelled. No charge was made. Pick a plan whenever you are ready.`
- error: the API's message, else `Something went wrong. Please book a call.`; network: `Network error. Please try again or book a call.`

Pilot card:

- Name `Pilot`, promise line `pilot.promise`.
- Price `{amount}` (for example "$1,497 CAD"), under it `One payment.`
- List: `pilot.includes`.
- Credit box, heading `Credited toward setup`, text: `Move to Convert or Grow and what you paid for the Pilot comes off the Build & Install. The credit is applied when you upgrade from your client portal.`
- Button: purchasable `Start the Pilot`; loading `Starting checkout`; not purchasable: link `Book a call` to `/#book`.

Convert and Grow cards (from `tierMeta`, prices from `plans`):

- Name; badge for Grow (`Flagship`); promise line (`tier.promise`, medium weight); blurb.
- Monthly: big `{monthly}` with suffix `CAD/mo`. A tier with no `plans` row prints `Priced on a call` and its button becomes `Book a call` to `/#book`.
- Setup line, no deal: `{setup} one-time Build & Install. The monthly starts {trialDays} days later.`; with a deal: `Build & Install waived`.
- `<details>` `What your Build & Install covers` with `tier.install` (hidden with a deal, as today).
- Features list.
- Convert only, missing box with heading `Only on Grow` and `tier.missing`.
- Button `tier.cta.label` (`Get started`); loading `Starting checkout`.

Scale row:

- Heading `Scale`.
- Text: `{promise} {blurb}` = `Custom software, integrations and AI agents. Built around how your business runs, for a business that has outgrown a packaged plan. A business with several locations is one case of it.`
- Right side: small caps `Scoped on a call`, button `Book a call` to `tier.cta.href`.

Footnote: `A short call confirms fit before kickoff. Convert and Grow are month to month, with 30 days' written notice. You keep your domain, your website content, your ad accounts and your customer data. Prices are in Canadian dollars, and sales tax is added where it applies.`

---

## 10. Every function signature that changes

| Function | File | Change |
|---|---|---|
| `ProductMeta`, `ProductId`, `productMeta` | config/products.ts | section 3.1, 3.2 |
| `isProductPlan` | config/products.ts | now `provisionsClient` only |
| `planProducts`, `careLevelsOf`, `canUpgrade`, `quantityFor` | config/products.ts | new |
| `TierMeta`, `tierMeta`, `PROMO`, `PLAN_TRIAL_DAYS` | config/pricing.ts | `guarantee` removed; `promise`, `includedReviewMagnets`; new constant |
| `routeCheckoutSession`, `sessionLineSummary`, `shippingFromSession`, `checkoutFieldsFromSession`, `clampQuantity`, `pilotCreditCents`, `pilotCreditFromSession` | lib/checkout-math.ts | new |
| `OrderRow`, `orderFromSession(s, extra)` | lib/orders-data.ts | new columns; `extra` gains `quantity`, `unitAmount`, `physical` |
| `getLatestOrderForClient(client, opts?)` | lib/orders-data.ts | `opts.productIds` |
| `linkOrderToExistingClient(order, opts)` | lib/orders-data.ts | new |
| `findCreditablePilotOrder`, `recordPilotCreditCoupon`, `markPilotCredited` | lib/pilot-credit.ts | new |
| `DisplayProduct`, `getDisplayProduct(id, opts?)` | lib/products-data.ts | `inDb`; `opts.mode` |
| `getCareLevels(parentId, mode)` | lib/products-data.ts | new |
| `provisionClient` result | lib/client-provisioning.ts | `upgradedFrom` |
| `CheckoutInput` | lib/checkout.ts | `customerId`, `quantity`, `pilotCredit` |
| `withAttribution`, `RESERVED_METADATA_KEYS` | lib/checkout.ts | exported; base keys win |
| `buildProductParams`, `buildPhysicalParams`, `buildCarePlanParams`, `withPilotCredit` | lib/checkout.ts | new (pure) |
| `CarePlanInput` | lib/checkout.ts | `level` |
| `parsePublicCheckoutBody(body)` | lib/checkout.ts | new (pure); the `/api/checkout` body check (plan or product, `sellFrom.publicCheckout`, finite quantity), used only by that route |
| `PHASE2_ORDER_COLUMNS`, `withoutPhase2Columns`, `isUndefinedColumnError`, `OrderWriteError`, `OrderInsert` | lib/orders-data.ts | new; amendment A2 (retry an order write without the Phase 2 columns) |
| `withTax` | lib/stripe-tax.ts | shipping auto |
| `CheckoutButton` props | components/webline/CheckoutButton.tsx | `quantity` |
| `handleOrderSession(stripe, s, status, lines)` | webhook route | `lines` |
| `reportPurchaseToMeta(s, opts?)` | webhook route | `opts.numItems` |
| `reportPurchase(input)` | lib/meta-conversions.ts | `numItems`, `sourcePath` |
| `ADMIN_EVENTS` | lib/admin-notify.ts | four keys |
| `fulfilmentNotice`, `careStartedCopy` | lib/order-notices.ts | new (pure) |
| `clientWelcomeEmail(opts)` | lib/mail/welcome.ts | `variant` |
| `startCarePlanAction(formData)` | portal actions | takes form data (`level`) |
| `PortalNavFeatures` | components/portal/PortalShell.tsx | `plans` |
| `reconcileProductCopy` | lib/product-sync.ts | also `tax_code` |
| `reconcileCareCopy`, `stripeImageUrl` | lib/product-sync.ts | new |
| `PricingProductView` | lib/admin-api/pricing/view.ts | 5 additive fields |
| `TestModeStatus`, `setupTestCatalog()` result | lib/test-mode-data.ts | `inDatabase`; `skipped` |
| `PLAN_IDS` | lib/admin-api/clients/core/enums.ts | adds `pilot` |

---

## 11. Runbooks (for the owner and staff)

### 11.1 Moving a Webline Care client to Webline Plus (no self-serve in 3.5)

1. Stripe dashboard, the client's customer, the Webline Care subscription,
   Update subscription. Replace the Webline Care price with the current
   Webline Plus monthly price (product "Webline Plus"). Pick the proration you
   agreed with the client (usually none, effective next period).
2. On the same subscription, edit metadata: set `product` to `webline_plus`.
   Leave `kind` (`care`) and `client_id` as they are.
3. Charge the setup as agreed: Invoices, Create invoice for that customer
   with the "Webline Plus setup" price, or add it as a one-time item to the
   next invoice.
4. Save. The `customer.subscription.updated` webhook records the
   subscription as Webline Plus (`subscriptions.product_id`), and the portal
   and admin show Webline Plus.
5. Never cancel Webline Care and start a new subscription: a cancelled
   subscription marks the client churned and tells them their care plan ended.

### 11.2 Applying a Pilot credit by hand

Use when a Pilot client bought Convert or Grow from the public `/start`
(the inbox shows "Pilot credit needs a look") or the coupon did not apply.

1. Credit amount: the Pilot order's total minus its tax minus any refund, no
   more than the plan's setup (the same rule the portal uses).
2. Either refund that amount from the setup charge in Stripe, or, before
   they buy, make a one-use code in Admin, Coupons (scope "Growth plans:
   setup fee", fixed amount, max redemptions 1, a short expiry) and send it.
3. Mark the Pilot order used, once, in the Supabase SQL editor:

```sql
update public.orders
   set credit_amount = 149700,               -- cents actually credited
       credited_at = now(),
       credit_note = 'By hand: refund on the setup, 2026-12-02'
 where id = '<pilot order id>' and credited_at is null;
```

---

## 12. Owner checklist items (to add to docs/3.5/OWNER_CHECKLIST.md)

Blocking, before 3.5 goes live:

- Apply `20261127000002_phase2_offers.sql` **before** deploying the Phase 2
  code (the webhook writes the new order columns). Check the six templates it
  edits in Admin, Clients, Templates first.
- Counsel: Terms sections for Webline Plus (a care level of Webline Care),
  Review Magnet (made to order: refunds, defects, shipping) and the Pilot
  (scope, the 21 days, refunds, the credit), and a Pilot agreement summary
  (`config/agreements.ts`, kind `other`). Then turn on the
  `pilot.welcome.sign_agreement` template. Keep the three products paused
  until this is done.

Decisions:

- D3 (open): the Webline Plus setup fee, and what Plus includes ("Everything
  in Webline Care, missed-call text-back, a review request after every job,
  monthly search upkeep").
- Confirm what the Pilot includes, as written on `/start` and in its checklist.
  Its internal admin go-live target is 7 days (never shown to clients).
- Grow no longer lists email and SMS campaigns, payments and invoicing, or a
  dedicated strategist; Convert's follow-up line is "Follow-up until the lead
  books or says no" (replaces the open "12 automatic follow-ups" item). Confirm
  or add back.
- Review Magnet: shipping to Canada and the United States is included in the
  price (no shipping charge at checkout). Confirm, or ask for a shipping fee.
- Review Magnet tax: the Stripe product uses the tangible goods tax code
  `txcd_99999999`. Confirm with the accountant, including sales to the
  United States.
- Clients who bought Webline, Convert or Grow before 3.5 do not get the
  included Review Magnet task. Decide whether to send them one anyway.
- A client added in the admin with "No plan yet" now gets only the business
  profile task (five website tasks are no longer universal). Confirm.

Things only the owner can do:

- In Admin, Pricing, for each of Webline Plus, Review Magnet and Pilot: set
  the price (Pilot $1,497; Review Magnet $197; Webline Plus $497 setup plus
  $297 a month, first charge after 30 days), leave compare-at empty, press
  Save (creates the live Stripe products and prices; the Plus monthly product
  and the Webline Care description are now kept in step on every Save).
- Admin, Test mode: Set up test catalog, then rehearse: buy the Pilot on
  `/start`, buy a Review Magnet from the Test mode page (quantity, shipping,
  review link), buy Webline and pick Webline Plus at the test client's care
  step. Check the order, the client and checklist, the notifications.
- Then tick Purchasable (Pilot, Review Magnet) and "Offered at the care step"
  (Webline Plus).
- The Pilot to Convert or Grow credit cannot be rehearsed in the sandbox.
  Watch the first real upgrade in Stripe (the coupon should sit on the Build &
  Install line only).
- Stripe, Settings, Customer emails: make sure receipts for successful
  payments are on; Review Magnet buyers get only Stripe's receipt. The account
  is shared with content.tekmadev.com, so check that site is fine with it.
- If a Stripe product named "Tekmadev Let's Talk" exists, rename it "Tekmadev Scale".
- Paste the Phase 2 Admin app prompt into the Admin app session.

Assets: a real photo of the Review Magnet (also for the Stripe product image
later).

---

## 13. Challenges

1. **No Terms or agreement for the three new offers.** The Terms cover
   Webline and growth plans only, and the Pilot has nothing to accept (the
   service agreement summary promises a monthly that a Pilot does not have).
   Smallest alternative: seed the products paused (done), seed the Pilot
   agreement template inactive (done), and write the legal text in a separate
   commit for counsel; the owner activates both after review.
2. **Test mode cannot rehearse the Pilot credit.** `plans` has no sandbox
   price columns, so tier checkouts refuse test mode, and with them the Pilot
   upgrade. Smallest alternative (a follow-up package, not Phase 2): add
   `stripe_test_monthly_price_id`, `stripe_test_setup_price_id`,
   `stripe_test_product_id`, `stripe_test_setup_product_id` to `plans`, build
   them in `setupTestCatalog`, and let `prepareSubscription` pick ids by mode.
   Until then the credit is checked with fixtures and on the first live upgrade.
3. **Seeds are paused (`active = false`), and test checkouts ignore
   Purchasable.** Decision 1 says seed defaults; seeding them sellable would
   put three offers live the moment the owner presses Save, before the Terms
   exist. Test checkouts are admin-only, so ignoring Purchasable there is safe
   and is the only way to rehearse a paused product.
4. **Migration before deploy.** The webhook writes the new order columns, so
   the code must not deploy before the migration (2.3). Alternative if the
   owner wants the reverse order: guard `upsertOrder` to retry without the new
   columns on an "undefined column" error. Not built; the checklist order is enough.
5. **A Pilot client who buys from the public `/start` gets no automatic
   credit** (the checkout is anonymous). They are still upgraded (matched by
   email), and the owner is told to apply the credit by hand (11.2).
6. **Purchase reporting.** Portal checkouts (Webline Plus, Pilot upgrades)
   carry no ad consent context, so they never reach Meta, and `value` is the
   session total with tax. Both are Phase 6 decisions; Phase 2 keeps today's
   rule and adds `num_items`, `content_ids` and the correct page.
7. **The Webline Stripe description and `/webline` do not mention the
   included Review Magnet yet** (Phase 4). The template ships it; the copy
   understates, which is safe.
8. **Review Magnet buyers land on the home page with `?checkout=success`,
   which shows nothing until Phase 3/5 builds the section.** They still get
   Stripe's receipt.
9. **No shipping charge.** Decision 3 sets none. If the owner wants one: a
   `products.shipping_amount` column, an admin field, and inline
   `shipping_options` with `shipping_rate_data` (tax code `txcd_92010001`).
10. **No admin control to mark a stand shipped or a credit used.** The data
    is modelled (`fulfillment_status`, `shipped_at`, `credit_*`); the inbox
    item is the to-do and 11.2 is the by-hand mark. A small admin action is
    the follow-up.
11. **The mobile app's coupon scopes are a closed list** (pre-existing), so
    codes for the new products are invisible in the app.
12. **`pilot` is a new plan id**, which is an enum addition for the app, not
    purely additive. Documented in the change log and the paste prompt.
13. **Re-scoping the five universal website templates** changes what a "No
    plan yet" client gets. The alternative (an exclusion syntax in
    `plan_ids`) costs more than it saves.
14. **Webline to Convert upgrades stay unhandled** (pre-existing). Only
    products with `upgradeTo` upgrade; adding `upgradeTo` to Webline later
    reuses the same path.
15. **The Plus first-charge clock counts from the Webline purchase**, like
    Webline Care, so both levels bill on the same day. A client who picks
    Plus late pays the setup and the first month today.

---

## 14. Work split

### 14.1 Order

```
WP1 Foundation  (alone, first; leaves `tsc` green)
   then in parallel: WP2 Purchase, WP3 Webhook, WP5 Admin, WP6 /start
   then: WP4 Portal (after WP2: it calls the new checkout inputs)
```

Editors of WP2 to WP6 may start reading and drafting against this document
while WP1 is in progress, but type-check and commit only after WP1 is in.
No file is owned by two packages. Temporary check files (14.3) are not owned,
never committed, and deleted before each commit.

### 14.2 Checks every package runs

- `export PATH="$HOME/.nvm/versions/node/v22.12.0/bin:$PATH"; npx tsc --noEmit` exits 0.
- `node docs/3.5/grep-gate.mjs` passes, and `rg -n '\x{2014}'` finds no em dash (U+2014) in touched files.
- No write to the production database and no live Stripe call. The local
  `.env.local` holds LIVE keys: never POST a purchasable product or a tier to
  a local dev server, it creates a live Checkout Session.
- Lint cannot run (Next 16 removed `next lint`); skip it.

### 14.3 Fake checkout sessions: how to run them

Pure functions are checked with JSON fixtures in a temporary route, because
Next resolves the `@/` imports. Each package creates its own
`app/api/tmp-phase2-<wp>/route.ts` exporting only `GET`, which imports the
pure functions, runs the fixtures, and returns `{ name, pass, got }[]` as
JSON. Start the dev server (preview tool), `curl` the route, read the result,
delete the folder. The route may only call pure functions (no `prepare*`, no
`getProduct`, no Stripe client, no `db()`).

Fixture F1, Review Magnet, completed (cast to `Stripe.Checkout.Session`):

```json
{
  "id": "cs_test_fake_rm1", "object": "checkout.session", "mode": "payment", "livemode": false,
  "status": "complete", "payment_status": "paid", "currency": "cad",
  "amount_subtotal": 59100, "amount_total": 59100,
  "total_details": { "amount_discount": 0, "amount_tax": 0, "amount_shipping": 0 },
  "metadata": { "product": "review_magnet", "kind": "physical", "utm_source": "direct" },
  "customer_details": { "email": "buyer@example.com", "name": "Sam Buyer", "phone": "+12895550100" },
  "custom_fields": [
    { "key": "business_name", "type": "text", "text": { "value": "Sam's Plumbing" } },
    { "key": "review_link", "type": "text", "text": { "value": "https://g.page/r/abc/review" } }
  ],
  "collected_information": { "business_name": null, "individual_name": null,
    "shipping_details": { "name": "Sam Buyer", "address": { "line1": "1 Main St", "line2": null, "city": "Hamilton", "state": "ON", "postal_code": "L8P 1A1", "country": "CA" } } },
  "shipping_cost": null,
  "line_items": { "object": "list", "data": [ { "quantity": 3, "amount_subtotal": 59100, "price": { "unit_amount": 19700 } } ] },
  "payment_intent": "pi_fake", "customer": "cus_fake", "invoice": null, "client_reference_id": null
}
```

F1b: F1 without `line_items`. F2: `mode: "subscription"`, metadata
`{ "kind": "care", "product": "webline_plus", "parent": "webline", "client_id": "00000000-0000-0000-0000-000000000001" }`,
`amount_total: 56161`. F3: `mode: "payment"`, metadata `{ "product": "pilot" }`,
no custom fields except business_name, no shipping. F4: `mode: "subscription"`,
`status: "complete"`, metadata `{ "tier": "convert", "pilot_credit_order_id": "00000000-0000-0000-0000-0000000000aa", "pilot_credit_amount": "149700", "pilot_credit_coupon": "co_fake" }`,
`total_details.amount_discount: 149700`. F4b: F4 with `amount_discount: 0`.
F6 orders: `{ status: "paid", amount_total: 169161, amount_tax: 19461, amount_refunded: 0, credited_at: null }`.

### 14.4 The packages

**WP1 Foundation: config, data, migration, provisioning, plan pickers**

Files: `config/products.ts`, `config/pricing.ts`,
`supabase/migrations/20261127000002_phase2_offers.sql` (new),
`lib/checkout-math.ts` (new), `lib/products-data.ts`, `lib/orders-data.ts`,
`lib/pilot-credit.ts` (new), `lib/client-provisioning.ts`,
`lib/admin-api/clients/core/enums.ts`, `lib/admin-api/clients/core/labels.ts`,
`app/admin/(dashboard)/clients/new/page.tsx`,
`components/admin/clients/AccountForm.tsx`, `docs/3.5/OWNER_CHECKLIST.md`.

Builds sections 2, 3, 4, 6.7, 8.6 and the section 12 checklist items.
Acceptance:
- `tsc` green for the whole repo with only these files changed (the type
  choices in 3.1 exist so nothing else breaks).
- `rg -n "guarantee" config/pricing.ts` finds nothing; `rg -n "tier\??\.guarantee|t\.guarantee"` finds nothing.
- Migration: read twice against 2.1; every insert has `on conflict do
  nothing`, every alter is `if not exists` or drop-then-add, the template
  append is guarded by `cardinality(plan_ids) > 0`; no em dash in comments.
- Fixtures (tmp route): `routeCheckoutSession` F1 "order", F2 "care", F3
  "order", F4 "plan"; `sessionLineSummary(F1)` `{ quantity: 3, unitAmount:
  19700 }`, F1b null; `shippingFromSession(F1)` name "Sam Buyer", country
  "CA", amount 0; `checkoutFieldsFromSession(F1)` both keys;
  `orderFromSession(F1, { productId: "review_magnet", paymentMethodType:
  "card", status: "paid", quantity: 3, unitAmount: 19700, physical: true })`
  has quantity 3, unit_amount 19700, shipping_address.city "Hamilton",
  checkout_fields.review_link, fulfillment_status "unfulfilled",
  business_name "Sam's Plumbing", and no credit keys; F3 mapping has quantity
  1 and fulfillment_status null; `pilotCreditFromSession(F4)` `{ amountCents:
  149700, couponId: "co_fake" }`, F4b amountCents 0, F1 null;
  `pilotCreditCents(F6, 299700)` 149700, with `amount_refunded: 50000`
  99700, `status: "refunded"` 0, `credited_at` set 0, setup 100000 caps at
  100000; `clampQuantity` undefined 1, 0 1, 3.7 3, 25 10, "2" 2 (range 1 to 10).
- `planOptions` (read the module): convert, grow, lets-talk (name "Scale"),
  webline, pilot, every `guarantee: false`; no webline_plus or review_magnet.
- `isProductPlan("review_magnet")` and `("webline_plus")` false; `("pilot")` true.
- `/webline` and `/` still render on the dev server (read-only), Webline price unchanged.

**WP2 Purchase: session builders and entry points**

Files: `lib/checkout.ts`, `lib/stripe-tax.ts`, `app/api/checkout/route.ts`,
`components/webline/CheckoutButton.tsx`. Depends on WP1.

Builds section 5. Acceptance:
- `tsc` green.
- Fixtures (tmp route, pure builders with in-memory meta and row objects):
  - `withAttribution({ product: "review_magnet" }, { product: "webline", tier: "grow", utm_source: "x", mctx: "m1" })`
    gives product "review_magnet", no tier, utm_source "x", mctx "m1".
  - `buildPhysicalParams` with the review_magnet meta, `priceId: "price_fake"`, `input.quantity: 25`:
    `mode` payment, `payment_method_types` ["card"], line quantity 10,
    `adjustable_quantity` { enabled: true, minimum: 1, maximum: 10 },
    `shipping_address_collection.allowed_countries` ["CA","US"],
    custom field keys ["business_name","review_link"], review label at most
    50 characters, metadata `{ product: "review_magnet", kind: "physical" }`,
    no `customer`; with `input.customerId: "cus_1"`: `customer` set, no
    `customer_creation`, no `customer_email`.
  - `buildCarePlanParams` for Plus (setup price "price_setup", order paid 2
    days before `now`, trial 30): two line items (monthly first), `trial_end`
    28 days after `now` (within a minute), metadata `kind` care, `product`
    webline_plus, `parent` webline; the submit message contains "Today you
    pay the $497 CAD setup" and "Webline Plus includes Webline Care", and not
    "Nothing is charged today". Order paid 40 days ago: no `trial_end`, message
    "Today you pay the $497 CAD setup and your first $297 CAD month".
    Webline Care level: one line item, "Nothing is charged today".
  - `withPilotCredit(params with allow_promotion_codes: true, { couponId: "co_1", orderId: "o1", amountCents: 149700, currency: "CAD", trialDays: 30 })`:
    `discounts` [{ coupon: "co_1" }], no `allow_promotion_codes`, metadata and
    `subscription_data.metadata` both carry the three `pilot_credit_*` keys,
    submit message "Your Pilot credit of $1,497 CAD comes off the Build & Install. The monthly starts 30 days from today."
- Dev server, read-only safe requests only (`curl -X POST localhost:3000/api/checkout`):
  `{"product":"webline_plus"}` 400 "Unknown product."; `{"product":"review_magnet","tier":"grow"}` 400;
  before the migration `{"product":"review_magnet"}` and `{"product":"pilot"}` 503 with `NOT_CONFIGURED`.
  Never send webline or a tier.
- Read-through: `prepareCheckout` refuses a care_level before any I/O; tiers
  in test mode return the new message; no path sets both `discounts` and
  `allow_promotion_codes`; every session builder uses `cardOnly()`.

**WP3 Webhook, notifications, purchase reporting**

Files: `app/api/webhooks/stripe/route.ts`, `lib/admin-notify.ts`,
`lib/meta-conversions.ts`, `lib/client-ops.ts`, `lib/clients-data.ts`,
`lib/mail/welcome.ts`, `lib/order-notices.ts` (new). Depends on WP1.

Builds sections 6.1 to 6.6. Acceptance:
- `tsc` green; `route.ts` exports only `POST` and `runtime`.
- Fixtures (tmp route): `fulfilmentNotice(orderFromSession(F1 ...) as order, "Review Magnet")`
  title "Sam's Plumbing ordered 3 Review Magnets: make and ship them", body
  contains "Ship to Sam Buyer, 1 Main St", "Review link: https://g.page/r/abc/review"
  and "Stripe sandbox" (livemode false); quantity 1 gives "1 Review Magnet:
  make and ship it"; no address gives "No ship-to address". `careStartedCopy`
  gives the four bodies of the 6.1 table exactly.
- Read-through against 6.1: payment sessions read line items once and pass
  them to both Meta and the order; a physical order never calls
  `provisionClient`; an unknown `metadata.product` is stored as null and does
  not throw; the credit mark runs after provisioning and only when
  `s.status === "complete"`; FINAL statuses and an existing
  `fulfillment_status` are never overwritten; `reportPurchase` keeps the event
  id `purchase:{session}` and value `amount_total / 100`.
- `goLiveClient` completes `pilot.go_live.switch_on`.
- `clientWelcomeEmail({ ..., variant: "pilot", isOwner: true })` has no
  "Accept your agreement" step; the standard email's subject, paragraphs and
  steps are unchanged (read the diff of lib/mail/welcome.ts).
- End-to-end runs (signed sandbox events writing orders, clients and
  subscriptions) need the sandbox keys and the migration: they are the
  owner's rehearsal in section 12, not this package's.

**WP4 Portal: care step, Pilot upgrade, copy**

Files: `app/portal/(app)/actions.ts`, `app/portal/(app)/billing/page.tsx`,
`app/portal/(app)/plans/page.tsx`, `app/portal/(app)/layout.tsx`,
`app/portal/(app)/page.tsx`, `app/portal/(app)/onboarding/page.tsx`,
`app/portal/(app)/agreements/page.tsx`, `components/portal/PortalShell.tsx`.
Depends on WP1 and WP2.

Builds section 7. Acceptance:
- `tsc` green.
- Read-through of `startCheckoutAction`: a lead can buy a checkout tier or
  Webline, never pilot, review_magnet or webline_plus; a Pilot client can buy
  only convert or grow and gets `pilotCredit` when an order is creditable;
  every other client gets today's refusal; `customerId` is passed.
- Read-through of `startCarePlanAction`: a `level` not in `getCareLevels` is
  refused; the order lookup is filtered to the parent product.
- Temporary page (the memory pattern: copy the real page under
  `app/tmp-phase2-portal/`, replace `requireClient` and the data calls with
  fixtures, check in the browser at 390 and 1440 wide, delete before commit):
  billing with two care levels (two cards, Plus shows "$497 CAD setup,
  charged today"), with one level (today's panel), set up on Plus (title
  "Webline Plus"); plans as a Pilot client with and without a credit (the
  "less your $1,497 CAD Pilot credit: $1,500 CAD today" line for Convert at
  $2,997 setup); the nav shows Plans for a Pilot client and Bookings for a
  Pilot client, and neither for a Webline client. No horizontal scroll at
  390px; buttons at least 44px.

**WP5 Admin: pricing, Stripe sync, admin API, test mode, coupons, mobile docs**

Files: `app/admin/(dashboard)/pricing/page.tsx`,
`app/admin/(dashboard)/pricing/actions.ts`, `lib/product-sync.ts`,
`lib/admin-api/pricing/view.ts`, `lib/admin-api/pricing/write.ts`,
`lib/test-mode-data.ts`, `lib/admin-api/testMode/index.ts`,
`app/admin/(dashboard)/test-mode/page.tsx`, `lib/coupon-scopes.ts`,
`docs/mobile-admin/PROMPT.md`. Depends on WP1.

Builds section 8.1 to 8.5 and 8.7. Acceptance:
- `tsc` green.
- Fixtures (tmp route): `productView(row)` for a webline row gives `kind`
  standalone, `hasMonthly` true, `monthlyName` "Webline Care", `amountLabel`
  "One-time fee"; webline_plus gives care_level, `parentId` "webline",
  "Setup fee", "Webline Plus"; review_magnet physical, `hasMonthly` false,
  "Price each"; pilot "Pilot fee". Every pre-existing field keeps its value.
  `stripeImageUrl` webline ends with "/webline/opengraph-image", the others null.
  `scopeOptions()` lists "Pilot: pilot fee", "Review Magnet: price each",
  "Webline Plus: setup fee" and "Webline Plus: monthly".
- Read-through: the web product action no longer calls Stripe itself (it
  calls `updateProductSettings`); `updateProductSettings` archives an old
  price only after the DB write; it calls `reconcileCareCopy` when there is a
  monthly product; revalidation comes from `meta.path` and `meta.revalidate`.
  `catalogReady` ignores products with no row.
- Temporary admin pages (memory pattern) for Pricing and Test mode with
  fixture rows: a missing-row card for pilot, the four kinds rendered with
  their labels, the care block only on Webline and Webline Plus, the Review
  Magnet rehearsal button, at 390 and 1440 wide.
- PROMPT.md: 8.12, 8.15, planOptions note and the change-log entry from 8.7;
  the paste prompt is in the package report.

**WP6 /start**

Files: `app/start/page.tsx`, `components/start/StartLadder.tsx` (new),
`components/sections/PricingTiers.tsx` (delete). Depends on WP1.

Builds section 9. Acceptance:
- `tsc` green; `rg -n "PricingTiers"` finds nothing outside docs.
- Dev server `/start` (reads the production DB read-only): before the
  migration there is no Pilot card and the grid has two columns; Convert shows
  `$847` with `CAD/mo` and "$2,997 CAD one-time Build & Install. The monthly
  starts 30 days later." (today's live prices; the page reads whatever the DB
  holds); Grow has the Flagship badge; the Scale row says "Scoped on a call"
  with Book a call to `/#book`; `?deal=` shows the deal banner and hides the
  install details as today; `?checkout=cancelled` shows the cancelled banner.
  Do not click Get started.
- Page source has `<meta name="robots" content="noindex, nofollow, ...">` as today.
- Temporary page rendering `StartLadder` with a fixture Pilot (`inDb: true`,
  `purchasable: true`, amount 149700) shows three cards, the Pilot price
  "$1,497 CAD", "One payment." and the credit box; with `purchasable: false`
  the Pilot button is "Book a call".
- Every price on the page carries CAD; no em dash; no "agency"; no
  horizontal scroll at 390px (`document.documentElement.scrollWidth <= 390`);
  every button at least 44px tall; no `motion` import in the new component.
