import Link from "next/link";
import { ArrowRight, CalendarCheck, Mail, Phone, Target } from "lucide-react";
import { business, portal } from "@/config/site";
import { getTierMeta } from "@/config/pricing";
import { getProductMeta } from "@/config/products";
import { requireClient } from "@/lib/portal-auth";
import { listInAppNotifications } from "@/lib/clients-data";
import {
  derivedStage,
  getActiveOnboarding,
  getLatestIntake,
  guaranteeSummary,
  listBookedCalls,
  listTasks,
  stagesInRun,
  taskProgress,
} from "@/lib/onboarding-data";
import { StageTracker } from "@/components/portal/StageTracker";
import { LeadHome } from "@/components/portal/LeadHome";
import { TaskItem } from "@/components/portal/TaskList";
import { LinkPending } from "@/components/portal/LinkPending";
import { Badge, EmptyState, Notice, PageHeader, Panel, ProgressBar, btnSecondary, fmtDate, fmtDateTime } from "@/components/portal/ui";
import { completeTaskAction } from "./actions";

export const dynamic = "force-dynamic";

export default async function PortalHome({ searchParams }: { searchParams: Promise<{ welcome?: string; e?: string; checkout?: string }> }) {
  const [{ client, member }, params] = await Promise.all([requireClient(), searchParams]);

  // Free account: no plan yet, so no checklist. Three steps toward one.
  if (client.status === "lead") {
    const intake = await getLatestIntake(client.id);
    return <LeadHome client={client} member={member} intake={intake} welcome={params.welcome === "lead"} checkout={params.checkout} />;
  }

  const onboarding = await getActiveOnboarding(client.id);
  const [tasks, calls, notifications] = await Promise.all([
    onboarding ? listTasks(onboarding.id) : Promise.resolve([]),
    listBookedCalls(client.id, 500),
    listInAppNotifications(client.id, member.id, 5),
  ]);

  const progress = taskProgress(tasks);
  const stage = onboarding ? derivedStage(onboarding, tasks) : "complete";
  const needFromYou = progress.clientOpen.slice(0, 5);
  const guarantee = guaranteeSummary(client, calls);
  const tier = client.plan_id ? getTierMeta(client.plan_id) : undefined;
  const product = getProductMeta(client.plan_id);
  // What the account is: a website (Webline), the Pilot, or undefined for a tier.
  const kind = product?.portal?.kind;
  const planLabel = tier ? `${tier.name} plan` : product ? product.name : "Your plan";
  const firstName = (member.name || "").split(" ")[0];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={firstName ? `Welcome back, ${firstName}` : `Welcome, ${client.business_name}`}
        subtitle={
          <>
            {planLabel}
            {client.live_at ? ` · live since ${fmtDate(client.live_at)}` : ""}
          </>
        }
      />

      {params.welcome === "1" && (
        <Notice kind="ok">
          {kind === "pilot"
            ? "You are in. Two things to do today: tell us about your business and book your kickoff call. We switch the Pilot on for the leads you already get as soon as we have them."
            : kind === "website"
              ? "You are in. Two things to do today: accept your agreement and tell us about your business. We start designing the moment we have them."
              : "You are in. Two things to do today: accept your agreement and book your kickoff call. Everything else we handle."}
        </Notice>
      )}
      {params.checkout === "success" && <Notice kind="ok">Payment received. Your onboarding has started: the checklist below is yours.</Notice>}
      {params.e === "forbidden" && <Notice kind="err">That page is for account admins.</Notice>}

      {onboarding ? (
        <Panel>
          <StageTracker current={stage} percent={progress.percent} stages={stagesInRun(tasks)} showTiming={false} />
        </Panel>
      ) : (
        <Panel title="Onboarding">
          <p className="text-sm text-ink-3">
            {kind === "pilot" ? (
              <>
                Your Pilot checklist is complete. Every lead it handles and every booking it makes shows on{" "}
                <Link href="/calls" className="font-medium text-ink underline underline-offset-2 hover:text-gold-deep">
                  Bookings
                </Link>
                .
              </>
            ) : kind === "website" ? (
              "Your onboarding is complete. Your website is live."
            ) : (
              "Your onboarding is complete. Your growth system is running."
            )}
          </p>
        </Panel>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="flex flex-col gap-6 lg:col-span-3">
          <Panel
            title="What we need from you"
            description={
              needFromYou.length ? (kind === "pilot" ? "Short list. Each one gets your Pilot running." : "Short list. Each one unblocks the build.") : undefined
            }
            action={
              <Link href="/onboarding" className="inline-flex items-center gap-1.5 text-sm text-ink-3 hover:text-ink">
                Full checklist
                <LinkPending />
              </Link>
            }
          >
            {needFromYou.length === 0 ? (
              <EmptyState
                title="Nothing waiting on you"
                body={
                  kind === "pilot"
                    ? "We are setting up your Pilot. You will hear from us at the next checkpoint."
                    : "We are building. You will hear from us at the next checkpoint."
                }
              />
            ) : (
              <ul>
                {needFromYou.map((t) => (
                  <TaskItem key={t.id} task={t} completeAction={completeTaskAction} showTiming={false} />
                ))}
              </ul>
            )}
          </Panel>

          {guarantee.eligible ? (
            <Panel
              title="Your guarantee"
              description={`${guarantee.target} booked appointments in ${guarantee.windowDays} days, or we work free until you hit it.`}
              action={
                <Link href="/calls" className="inline-flex items-center gap-1.5 text-sm text-ink-3 hover:text-ink">
                  See every call
                  <LinkPending />
                </Link>
              }
            >
              {guarantee.startedAt ? (
                <div>
                  <div className="flex items-end justify-between gap-4">
                    <p className="font-display text-3xl font-bold text-ink">
                      {guarantee.counted}
                      <span className="text-base font-medium text-ink-4"> / {guarantee.target}</span>
                    </p>
                    <div className="text-right text-sm text-ink-3">
                      <p>{guarantee.daysLeft} days left</p>
                      <Badge tone={guarantee.onTrack ? "ok" : "warn"}>{guarantee.onTrack ? "On pace" : "Behind pace"}</Badge>
                    </div>
                  </div>
                  <div className="mt-3">
                    <ProgressBar percent={guarantee.percent} tone={guarantee.onTrack ? "ok" : "gold"} />
                  </div>
                  <p className="mt-2 text-xs text-ink-4">
                    Clock started {fmtDate(guarantee.startedAt)}, ends {fmtDate(guarantee.endsAt)}.
                  </p>
                </div>
              ) : (
                <div className="flex items-start gap-3">
                  <Target className="mt-0.5 h-5 w-5 shrink-0 text-gold" />
                  <p className="text-sm text-ink-3">
                    The {guarantee.windowDays}-day clock starts the day we go live, not the day you paid. Right now: building.
                  </p>
                </div>
              )}
            </Panel>
          ) : kind === "pilot" ? (
            // The Pilot moves up from portal Plans, with what was paid credited toward the setup.
            <Panel
              title="Your Pilot"
              action={
                <Link href="/plans" className="inline-flex min-h-11 items-center gap-1.5 text-sm text-ink-3 hover:text-ink">
                  See plans
                  <LinkPending />
                </Link>
              }
            >
              <p className="text-sm text-ink-3">
                A 21-day run on the leads you already get: missed-call text-back, a reply to every new lead in under a minute, follow-up and
                online booking. Ready for more? Move to Convert or Grow from Plans, and what you paid for the Pilot comes off the setup.
              </p>
            </Panel>
          ) : (
            // Everyone without the retired guarantee lands here, which since Tekmadev 3.5
            // includes new Grow and Scale buyers, so only Convert is offered the upgrade.
            <Panel title={product ? `Your ${product.name}` : "Your plan"}>
              <p className="text-sm text-ink-3">
                {product
                  ? `${product.name} is a one-time build: ${product.tagline} When you are ready for more bookings, the Convert and Grow systems plug straight into this site without a rebuild.`
                  : tier && tier.id !== "convert"
                    ? `${tier.name} captures and converts every lead that reaches you, and brings in new ones through search, Google and Meta ads and landing pages. You pay the ad spend directly to Google and Meta.`
                    : `${tier?.name ?? "Convert"} captures and converts every lead that reaches you. New leads from Google and Meta ads, search work and landing pages are part of Grow, and you pay the ad spend directly to Google and Meta. Ask your strategist about upgrading when you are ready for more volume.`}
              </p>
            </Panel>
          )}
        </div>

        <div className="flex flex-col gap-6 lg:col-span-2">
          <Panel title="Your strategist">
            <p className="text-sm text-ink-3">Questions, ideas, anything unclear. Reach us directly.</p>
            <div className="mt-4 flex flex-col gap-2">
              <a href={`mailto:${client.assigned_strategist || business.email}`} className="flex min-h-11 items-center gap-2.5 text-sm text-ink-2 hover:text-gold">
                <Mail className="h-4 w-4 text-gold" />
                {client.assigned_strategist || business.email}
              </a>
              <a href={`tel:${business.phone.tel}`} className="flex min-h-11 items-center gap-2.5 text-sm text-ink-2 hover:text-gold">
                <Phone className="h-4 w-4 text-gold" />
                {business.phone.display}
              </a>
              <a href={portal.kickoffCalUrl} target="_blank" rel="noopener" className={btnSecondary + " mt-1"}>
                <CalendarCheck className="h-4 w-4" />
                Book a call
              </a>
            </div>
          </Panel>

          <Panel
            title="Updates"
            action={
              <Link href="/settings#notifications" className="inline-flex items-center gap-1.5 text-sm text-ink-3 hover:text-ink">
                All
                <LinkPending />
              </Link>
            }
          >
            {notifications.length === 0 ? (
              <p className="text-sm text-ink-4">No updates yet.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-line">
                {notifications.map((n) => (
                  <li key={n.id} className="py-2.5">
                    <p className="text-sm font-medium text-ink">{n.subject}</p>
                    {n.body && <p className="mt-0.5 text-sm text-ink-3">{n.body}</p>}
                    <div className="mt-1 flex items-center gap-3 text-xs text-ink-4">
                      <span>{fmtDateTime(n.created_at)}</span>
                      {n.action_url && (
                        <Link href={n.action_url} className="inline-flex items-center gap-1 text-gold-deep hover:text-gold">
                          Open <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
