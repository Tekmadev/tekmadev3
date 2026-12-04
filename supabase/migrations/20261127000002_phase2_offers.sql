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
-- Templates, check them there first. Step 3b also rewords two growth
-- templates the Pilot now shares (build.follow_up, kickoff.quick_win), only
-- where they still hold their seeded words. One change reaches tasks already
-- issued: an open webline.welcome.care_plan task that still says "Nothing is
-- charged today" gets the new text (3e), because Webline Plus charges a setup
-- at that step. Nothing else touches issued tasks, and nothing is backfilled
-- into open runs: a client who bought before 3.5 did not buy an included
-- Review Magnet.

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

-- The portal shows these titles and descriptions to the client, and a Pilot
-- run now carries them. The 3.5 follow-up wording has no fixed count, and a
-- Pilot has no build to go live. Only the seeded words are replaced, so a
-- template edited in the admin keeps its edit.
update public.onboarding_task_templates
   set title = 'Build the follow-up sequence'
 where key = 'build.follow_up'
   and title = 'Build the 12-touch follow-up sequence';

update public.onboarding_task_templates
   set description = 'Every missed call gets an instant text reply, switched on before anything else.'
 where key = 'kickoff.quick_win'
   and description = 'Every missed call gets an instant text reply right away, before the full build is live.';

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

-- The same step on Webline checklists already open: those clients are offered
-- Webline Plus there too, so the old promise would be wrong for them. Done and
-- skipped tasks keep their words, and a task whose text was edited by hand is
-- left alone (as 20260915000001 did for open Webline runs).
update public.onboarding_tasks
   set description = 'Pick your hosting and care plan and add the card for it. Your site goes live once this is set.'
 where key = 'webline.welcome.care_plan'
   and status not in ('done', 'skipped')
   and description = 'Add the card for your monthly hosting and care. Nothing is charged today: the first charge lands 30 days after your purchase. Your site goes live once this is set.';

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
