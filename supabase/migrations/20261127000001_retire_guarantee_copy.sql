-- Tekmadev 3.5: retire the bookings guarantee from the onboarding checklist.
--
-- FOR THE OWNER TO APPLY. Written on 2026-11-27 and never run by the release
-- work: the live database was not changed. Apply it when 3.5 goes live.
--
-- Why: the bookings guarantee is retired for new buyers
-- (config/pricing.ts sets guarantee: false on every tier). The default
-- checklist that every new Convert, Grow and Let's Talk account receives still
-- promised it in five templates. The Webline handoff template said "You own
-- all of it", which is vague about what "it" is: a Webline client owns the
-- site, its design and its copy, and the domain stays in their name (Terms
-- 5A and the Webline agreement summary), so the handoff now says exactly that.
-- The agreement step no longer says the agreement defines "what counts as a
-- booking": 3.5 removed that definition from the Terms and the summary, so it
-- now matches the portal Agreements subtitle.
-- The Meta access step (intake.access_meta) called Tekmadev's account "our agency
-- account"; Tekmadev is never called an agency (3.5), and lib/access-providers.ts
-- already says "our business account".
-- The portal shows each template's title and description to the client, so
-- each row below gets text that is true for any client.
--
-- What it touches: only onboarding_task_templates (the master list). Every key
-- stays, because code completes tasks by key (lib/client-ops.ts completes
-- go_live.clock_start at go-live). Nothing is deactivated.
--
-- What it does not touch: onboarding_tasks. A checklist already issued to a
-- client keeps the words that client bought under, including clients who hold
-- the guarantee (owner decision D4).
--
-- Each update replaces the row's current text. If any of these templates was
-- edited in Admin, Clients, Templates since it was seeded, that edit is
-- replaced too, so check those seven rows there before applying.
--
-- Latest earlier text for each key: 20260910000001_client_portal_schema.sql
-- (the first five and intake.access_meta) and
-- 20260912000001_webline_products_orders.sql (webline.go_live.handoff). No
-- later migration changed their text.

update public.onboarding_task_templates
   set description = 'Sets out, in writing, what we deliver, what you own and how either side can end it.'
 where key = 'welcome.sign_agreement';

update public.onboarding_task_templates
   set description = 'Scope, what counts as a booking, the go-live plan, and the client to-do list.'
 where key = 'kickoff.summary';

update public.onboarding_task_templates
   set description = 'How to work the pipeline and close the bookings the system makes for you.'
 where key = 'go_live.training';

update public.onboarding_task_templates
   set description = 'Your go-live date, confirmed in writing and recorded on the account.'
 where key = 'go_live.clock_start';

update public.onboarding_task_templates
   set title = 'Bookings review after the first month live',
       description = 'We go through your bookings with you and adjust anything that is not working.'
 where key = 'optimizing.pace_review';

update public.onboarding_task_templates
   set description = 'A short video of where everything lives and how to edit it. You own the site, its design and its copy, and your domain stays in your name.'
 where key = 'webline.go_live.handoff';

update public.onboarding_task_templates
   set description = 'Lets us run your Facebook and Instagram ads from our business account. You keep ownership.'
 where key = 'intake.access_meta';
