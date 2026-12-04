import Link from "next/link";
import { requireClient } from "@/lib/portal-auth";
import { derivedStage, getActiveOnboarding, listTasks, stagesInRun, taskProgress } from "@/lib/onboarding-data";
import { getProductMeta } from "@/config/products";
import { StageTracker } from "@/components/portal/StageTracker";
import { TaskList } from "@/components/portal/TaskList";
import { EmptyState, Notice, PageHeader, Panel, btnPrimary, fmtDate } from "@/components/portal/ui";
import { completeTaskAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const { client } = await requireClient();
  const onboarding = await getActiveOnboarding(client.id);
  const tasks = onboarding ? await listTasks(onboarding.id) : [];
  const progress = taskProgress(tasks);
  const stage = onboarding ? derivedStage(onboarding, tasks) : "complete";
  // A product plan says what the account is (a website, or the Pilot); a tier has no portal kind.
  const kind = getProductMeta(client.plan_id)?.portal?.kind;
  const doneBody =
    kind === "website"
      ? "Your website is live. If you add a growth plan, a new checklist appears here."
      : kind === "pilot"
        ? "Your Pilot checklist is complete. If you move to Convert or Grow, a new checklist appears here."
        : "Your system is live. If you upgrade your plan, a new checklist appears here.";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Onboarding"
        // Never a date or a number of days: how long it takes depends on the
        // business (config/webline-delivery.ts).
        subtitle="Every step from payment to live. You are live as soon as your onboarding is finished, so the sooner the items marked You are done, the sooner you launch."
      />

      {client.status === "lead" ? (
        <Panel>
          <EmptyState title="No plan yet" body="Your onboarding starts the minute you pick a plan. Until then, tell us about your business so we can hit the ground running." />
          <div className="mt-2 flex justify-center">
            <Link href="/plans" className={btnPrimary}>
              See plans
            </Link>
          </div>
        </Panel>
      ) : !onboarding ? (
        <EmptyState title="No onboarding in progress" body={doneBody} />
      ) : (
        <>
          {onboarding.blocked && (
            <Notice kind="err">
              We are blocked: {onboarding.blocked_reason || "waiting on something from you"}. Check the items marked for you below.
            </Notice>
          )}
          <Panel>
            <StageTracker current={stage} percent={progress.percent} stages={stagesInRun(tasks)} showTiming={false} />
          </Panel>
          <Panel title="Checklist" description="Items marked You are yours. The rest is on us, shown so you always know where things stand.">
            <TaskList tasks={tasks} completeAction={completeTaskAction} showTiming={false} />
          </Panel>
        </>
      )}
    </div>
  );
}
