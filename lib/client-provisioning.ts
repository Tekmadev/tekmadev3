import { createHash } from "node:crypto";
import { AGREEMENTS } from "@/config/agreements";
import { canUpgrade, getProductMeta, offerName } from "@/config/products";
import { accessProvider, type AccessProviderKey } from "@/lib/access-providers";
import {
  createClient,
  createNotification,
  db,
  getClientByEmail,
  getClientById,
  getClientByStripeCustomer,
  logActivity,
  updateClient,
  upsertMember,
  type ActivityActor,
  type Client,
  type ClientMember,
  type MemberRole,
} from "@/lib/clients-data";
import {
  createAccessGrant,
  createAgreement,
  completeTaskByKey,
  createOnboardingRun,
  getActiveOnboarding,
  getLatestIntake,
  listAccessGrants,
  listAgreements,
  listTasks,
  updateOnboarding,
  type OnboardingTask,
} from "@/lib/onboarding-data";
import { portalUrl } from "@/lib/portal-host";
import { getDisplayProduct } from "@/lib/products-data";
import { formatMoney } from "@/lib/money";
import { weblineWelcomeEmail, type WelcomeEmail } from "@/lib/mail/welcome";
import { portalInviteEmail, type PortalInvitePurpose } from "@/lib/mail/portal-invite";
import { sendMail } from "@/lib/mail/send";
import { linkDemoRequestsToClient } from "@/lib/admin-api/demos/link";

/**
 * Turns a paid checkout (or an admin's "add client") into a working portal
 * account: the client row, its owner membership, the Supabase auth invite, an
 * onboarding run with its checklist, plus the access-grant and agreement rows
 * the checklist needs. Idempotent: safe to call again for the same client
 * (Stripe retries webhooks).
 *
 * Only a plan id that provisions an account is accepted: a growth tier, or a
 * product with `provisionsClient` (Webline, Pilot). A care level (Webline
 * Plus) or a shipped product (Review Magnet) never becomes an account.
 *
 * An existing client on a product that may move up (`upgradeTo`, the Pilot)
 * who buys one of those tiers is upgraded: plan_id changes, the open run
 * closes, and a run of kind `upgrade` opens with the tier's checklist.
 */

export type ProvisionInput = {
  /** Known account (Checkout's client_reference_id from a portal-started checkout). */
  client_id?: string | null;
  business_name: string;
  email: string;
  name?: string | null;
  phone?: string | null;
  plan_id: string | null;
  stripe_customer_id?: string | null;
  subscription_id?: string | null;
  /** One-time purchase (orders.id) that paid for this account. */
  order_id?: string | null;
  lead_id?: string | null;
  actor_type: ActivityActor;
  actor_email?: string | null;
  /** Skip the email (admin creating a record for an offline client). */
  send_invite?: boolean;
  /** True when this came from a Stripe sandbox purchase. Defaults to a real one. */
  is_test?: boolean;
};

export type ProvisionResult = {
  client: Client;
  member: ClientMember;
  createdClient: boolean;
  createdOnboarding: boolean;
  invite: InviteResult | null;
  /** The plan the client moved up from (Pilot), or null when this was not an upgrade. */
  upgradedFrom: string | null;
  /**
   * The client is on one plan and this purchase was for another it cannot move
   * up to (a Webline client buying a Pilot, a Pilot client buying Webline).
   * The order or subscription and the member are linked, but no checklist,
   * welcome or purchase email is created: staff set it up by hand. The
   * webhook turns this into a needs-action notification.
   */
  planConflict: { from: string; to: string } | null;
};

export type InviteResult = { ok: true; mode: "invite" | "recovery" } | { ok: false; error: string };

/**
 * Sends the "set your password" invite. Supabase only makes the one-time link
 * (generateLink sends nothing); the email is ours (lib/mail/portal-invite.ts)
 * and goes out through the same mailer as every other client email, so it
 * reads as an invite every time. New auth users get an invite link; someone
 * who already has a login (a resend) gets a recovery link in the same email.
 * The link opens /auth/confirm on the portal host, which verifies the token
 * hash on the server so the session cookie lands on the right domain, and
 * sends them to set their password. A link nobody received is harmless: it
 * expires, and a failed send is reported so the admin can resend. `purpose`
 * only words the email: "reset" for someone who already joined.
 */
export async function sendPortalInvite(email: string, name?: string | null, purpose: PortalInvitePurpose = "invite"): Promise<InviteResult> {
  const supabase = db();
  const redirectTo = portalUrl("/auth/confirm");
  const target = email.trim().toLowerCase();

  let mode: "invite" | "recovery" = "invite";
  let { data, error } = await supabase.auth.admin.generateLink({
    type: "invite",
    email: target,
    options: { data: name ? { name } : undefined, redirectTo },
  });
  if (error && /already|exist|registered/i.test(error.message)) {
    mode = "recovery";
    ({ data, error } = await supabase.auth.admin.generateLink({ type: "recovery", email: target, options: { redirectTo } }));
  }
  const tokenHash = data?.properties?.hashed_token;
  if (error || !tokenHash) return { ok: false, error: error?.message ?? "The invite link could not be created" };

  const link = `${redirectTo}?token_hash=${encodeURIComponent(tokenHash)}&type=${mode}`;
  const firstName = name?.trim().split(/\s+/)[0] || null;
  const mail = portalInviteEmail({ link, firstName, purpose });
  const sent = await sendMail({ to: target, subject: mail.subject, html: mail.html, tags: mail.tags });
  if (!sent.ok) return { ok: false, error: sent.skipped ? sent.reason : sent.error };
  return { ok: true, mode };
}

export async function provisionClient(input: ProvisionInput): Promise<ProvisionResult> {
  const email = input.email.trim().toLowerCase();
  // One-time products that provision an account (Webline, Pilot) reuse plan_id.
  const product = getProductMeta(input.plan_id);
  if (product && !product.provisionsClient) throw new Error(`${product.name} does not create a client account`);

  // 1. Find or create the client. A self-serve lead who pays is found by the
  //    id the portal put on the checkout, then by Stripe customer, then email.
  //    Every match must be in the same mode as the purchase. A sandbox
  //    purchase that landed on a real client would hang a sandbox order and a
  //    sandbox Stripe customer on them, and their billing would break the next
  //    time live Stripe was asked about an id it has never heard of.
  const isTest = input.is_test ?? false;
  const sameMode = (c: Client | null) => (c && Boolean(c.is_test) === isTest ? c : null);

  let client: Client | null = null;
  if (input.client_id) {
    const known = await getClientById(input.client_id);
    if (known && !known.deleted_at) {
      if (!sameMode(known)) {
        throw new Error(
          `Mode mismatch: a ${isTest ? "test" : "live"} purchase named ${known.is_test ? "test" : "live"} client ${known.id}. Nothing was changed.`,
        );
      }
      client = known;
    }
  }
  if (!client && input.stripe_customer_id) client = sameMode(await getClientByStripeCustomer(input.stripe_customer_id));
  if (!client) client = await getClientByEmail(email, isTest);

  let createdClient = false;
  let upgradedFrom: string | null = null;
  let planConflict: { from: string; to: string } | null = null;
  if (!client) {
    client = await createClient({
      business_name: input.business_name || email.split("@")[1] || "New client",
      is_test: isTest,
      primary_email: email,
      primary_phone: input.phone ?? null,
      plan_id: input.plan_id,
      stripe_customer_id: input.stripe_customer_id ?? null,
      lead_id: input.lead_id ?? null,
      status: "pending",
      source: input.actor_type === "system" ? "stripe" : "admin",
      // The bookings guarantee is retired (Tekmadev 3.5): a new client is never
      // eligible. Written as literals, as lib/lead-accounts.ts does, because
      // the column default would read "not_started".
      guarantee_eligible: false,
      guarantee_status: "not_eligible",
      created_by: input.actor_email ?? input.actor_type,
    });
    createdClient = true;
    await logActivity({
      client_id: client.id,
      actor_type: input.actor_type,
      actor_email: input.actor_email,
      event: "client.created",
      entity_type: "client",
      entity_id: client.id,
      summary: `Account created (${input.plan_id ?? "no plan"})`,
      visibility: "client",
    });
  } else {
    // Backfill anything we learned later (e.g. Stripe customer on an admin-created record).
    // The guarantee fields are never touched here: a client who already holds
    // the retired guarantee keeps it (owner decision D4).
    const patch: Partial<Client> = {};
    if (input.stripe_customer_id && !client.stripe_customer_id) patch.stripe_customer_id = input.stripe_customer_id;
    if (input.plan_id && !client.plan_id) {
      patch.plan_id = input.plan_id;
    } else if (input.plan_id && client.plan_id && client.plan_id !== input.plan_id) {
      if (canUpgrade(client.plan_id, input.plan_id)) {
        // A Pilot client who bought Convert or Grow moves up to it.
        upgradedFrom = client.plan_id;
        patch.plan_id = input.plan_id;
      } else {
        // Two account products sold to the same people (Webline and the Pilot),
        // or a tier bought by a client on another plan. The plan stays, and the
        // checklist, welcome and emails below are skipped: a checklist for one
        // plan titled for the other helps nobody.
        planConflict = { from: client.plan_id, to: input.plan_id };
      }
    }
    if (input.phone && !client.primary_phone) patch.primary_phone = input.phone;
    if (Object.keys(patch).length) client = await updateClient(client.id, patch, input.actor_email ?? undefined);
  }

  // A lead that became this client: its demo requests show on the client too
  // (docs/admin-api/demos.md). Never throws, and a no-op once they are linked.
  if (client.lead_id) await linkDemoRequestsToClient(client.lead_id, client.id);

  // 2. Link the Stripe billing record (subscription or one-time order).
  if (input.subscription_id) {
    await db().from("subscriptions").update({ client_id: client.id }).eq("id", input.subscription_id);
  }
  if (input.order_id) {
    await db().from("orders").update({ client_id: client.id }).eq("id", input.order_id);
  }

  // 3. Owner membership.
  const member = await upsertMember({
    client_id: client.id,
    email,
    name: input.name ?? null,
    role: "owner",
    invited_by: input.actor_email ?? input.actor_type,
  });

  // 4. Onboarding run + checklist.
  let createdOnboarding = false;
  let onboarding = await getActiveOnboarding(client.id);
  // A retry of an upgrade that stopped after the plan was saved but before the
  // old run was closed: the open run is still on the plan the client left.
  if (
    !upgradedFrom &&
    onboarding?.plan_id &&
    client.plan_id &&
    onboarding.plan_id !== client.plan_id &&
    input.plan_id === client.plan_id &&
    canUpgrade(onboarding.plan_id, client.plan_id)
  ) {
    upgradedFrom = onboarding.plan_id;
  }
  if (upgradedFrom && onboarding) {
    const closedAt = new Date().toISOString();
    await updateOnboarding(onboarding.id, {
      completed_at: closedAt,
      stage: "complete",
      stage_entered_at: closedAt,
      metadata: { ...(onboarding.metadata ?? {}), closed_reason: "upgraded", upgraded_to: input.plan_id },
    });
    onboarding = null;
  }
  // The checklist, its target, the welcome and the purchase email all follow
  // the plan the client is on after step 1, never only what this purchase was.
  const runProduct = getProductMeta(client.plan_id);
  if (!onboarding && !planConflict) {
    // A tier (and an upgrade to one) has no product meta: the growth target.
    const liveDays = runProduct?.onboarding?.targetLiveDays ?? 14;
    const run = await createOnboardingRun({
      client_id: client.id,
      plan_id: client.plan_id,
      kind: upgradedFrom ? "upgrade" : "initial",
      created_by: input.actor_email ?? input.actor_type,
      target_live_date: new Date(Date.now() + liveDays * 86_400_000).toISOString().slice(0, 10),
    });

    // A lead who already told us about their business skips that step.
    const intake = await getLatestIntake(client.id);
    if (intake && (intake.status === "submitted" || intake.status === "reviewed")) {
      await completeTaskByKey(run.onboarding.id, "intake.business_profile", "system");
    }
    if (client.lead_id) {
      await db().from("leads").update({ status: "converted" }).eq("id", client.lead_id);
    }
    onboarding = run.onboarding;
    createdOnboarding = true;
    await ensureSupportingRows(client, run.tasks);
    await logActivity({
      client_id: client.id,
      actor_type: "system",
      event: "onboarding.started",
      entity_type: "onboarding",
      entity_id: onboarding.id,
      summary: "Onboarding started",
      visibility: "client",
    });
    if (upgradedFrom) {
      // Logged with the new run, so a retried webhook cannot log it twice.
      await logActivity({
        client_id: client.id,
        actor_type: input.actor_type,
        actor_email: input.actor_email,
        event: "client.upgraded",
        entity_type: "client",
        entity_id: client.id,
        summary: `Moved from ${offerName(upgradedFrom) ?? upgradedFrom} to ${offerName(client.plan_id) ?? client.plan_id}`,
        visibility: "client",
        data: { from: upgradedFrom, to: client.plan_id },
      });
      // A Pilot client may already be live on the Pilot: the new build starts now.
      if (client.status !== "onboarding") client = await updateClient(client.id, { status: "onboarding" });
    } else if (client.status === "pending" || client.status === "lead") {
      client = await updateClient(client.id, { status: "onboarding" });
    }
  } else if (onboarding) {
    await ensureSupportingRows(client, await listTasks(onboarding.id));
  }
  if (planConflict) {
    await logActivity({
      client_id: client.id,
      actor_type: input.actor_type,
      actor_email: input.actor_email,
      event: "client.plan_conflict",
      entity_type: "client",
      entity_id: client.id,
      summary: `${offerName(planConflict.to) ?? planConflict.to} was bought or added while the account is on ${offerName(planConflict.from) ?? planConflict.from}. No new checklist was started: set it up by hand.`,
      data: { from: planConflict.from, to: planConflict.to, order_id: input.order_id ?? null, subscription_id: input.subscription_id ?? null },
    });
  }

  // 5. Invite (only on first provisioning of this member, or when asked).
  let invite: InviteResult | null = null;
  const shouldInvite = input.send_invite ?? true;
  if (shouldInvite && member.status === "invited" && !member.accepted_at) {
    invite = await sendPortalInvite(email, input.name ?? null);
    await logActivity({
      client_id: client.id,
      actor_type: "system",
      event: invite.ok ? "member.invited" : "member.invite_failed",
      entity_type: "member",
      entity_id: member.id,
      summary: invite.ok ? `Portal invite sent to ${email}` : `Invite failed: ${invite.error}`,
      data: invite.ok ? { mode: invite.mode } : {},
    });
  }

  if (createdOnboarding) {
    // A Webline buyer is welcomed by email now, at the moment of purchase. This
    // branch runs once per new onboarding, so a retried Stripe webhook cannot
    // send it twice. Skipped when an admin adds an offline client without an
    // invite. If building or sending it fails, nothing else here is affected,
    // and the first-sign-in welcome still goes out as the fallback, because
    // that one is only held back when this one is logged as sent.
    let welcome: WelcomeEmail | null = null;
    if (shouldInvite && runProduct?.id === "webline") {
      try {
        const display = await getDisplayProduct(runProduct.id);
        welcome = weblineWelcomeEmail({
          businessName: client.business_name,
          firstName: (input.name || "").trim().split(/\s+/)[0] || null,
          access: member.status !== "invited" ? "signed_in" : invite?.ok ? "invited" : "self_serve",
          care:
            runProduct.care && display?.monthly
              ? {
                  name: runProduct.care.name,
                  monthly: formatMoney(display.monthly.amount, display.currency, { code: true }),
                  trialDays: display.monthly.trialDays,
                }
              : null,
        });
      } catch (err) {
        console.error("[provision] webline welcome not built", err instanceof Error ? err.message : String(err));
      }
    }

    const newPlan = offerName(client.plan_id) ?? "new plan";
    await createNotification({
      client_id: client.id,
      member_id: member.id,
      template_key: "welcome",
      ...(welcome ? { email: { to: email, subject: welcome.subject, html: welcome.html, tags: welcome.tags } } : {}),
      subject: upgradedFrom ? `Your ${newPlan} onboarding has started` : `Welcome to Tekmadev, ${client.business_name}`,
      body: upgradedFrom
        ? `Your ${offerName(upgradedFrom) ?? "previous"} checklist is closed and your new one is open. Two quick things to do today: accept your agreement and book your kickoff call.`
        : (runProduct?.onboarding?.welcomeBody ??
          "Your onboarding has started. Two quick things to do today: accept your agreement and book your kickoff call."),
      action_url: "/onboarding",
    });
  }

  return { client, member, createdClient, createdOnboarding, invite, upgradedFrom, planConflict };
}

/**
 * Creates the access-grant and agreement rows that the checklist's
 * access_grant / esign tasks refer to, if they do not exist yet.
 */
async function ensureSupportingRows(client: Client, tasks: OnboardingTask[]): Promise<void> {
  const [grants, agreements] = await Promise.all([listAccessGrants(client.id), listAgreements(client.id)]);

  for (const t of tasks) {
    if (t.kind === "access_grant") {
      const provider = String(t.payload?.provider ?? "other") as AccessProviderKey;
      if (grants.some((g) => g.provider === provider && g.status !== "revoked")) continue;
      const def = accessProvider(provider);
      await createAccessGrant({ client_id: client.id, provider, method: def.method, task_id: t.id, label: def.label });
    }
    if (t.kind === "esign") {
      const kind = String(t.payload?.agreement_kind ?? "service_agreement");
      const def = AGREEMENTS[kind as keyof typeof AGREEMENTS];
      if (!def) continue;
      if (agreements.some((a) => a.kind === def.kind && a.version === def.version && a.status !== "superseded")) continue;
      await createAgreement({
        client_id: client.id,
        task_id: t.id,
        kind: def.kind,
        title: def.title,
        version: def.version,
        document_url: def.url,
        content_hash: agreementHash(def.kind, def.version, def.url),
      });
    }
  }
}

export function agreementHash(kind: string, version: string, url: string): string {
  return createHash("sha256").update(`${kind}:${version}:${url}`).digest("hex");
}

/** Adds a teammate to a client's portal and emails them the invite. */
export async function inviteMember(input: {
  client_id: string;
  email: string;
  name?: string | null;
  title?: string | null;
  role: MemberRole;
  invited_by: string;
  actor_type: ActivityActor;
}): Promise<{ member: ClientMember; invite: InviteResult }> {
  const member = await upsertMember({
    client_id: input.client_id,
    email: input.email,
    name: input.name ?? null,
    title: input.title ?? null,
    role: input.role,
    invited_by: input.invited_by,
  });
  const invite = await sendPortalInvite(input.email, input.name ?? null);
  await logActivity({
    client_id: input.client_id,
    actor_type: input.actor_type,
    actor_email: input.invited_by,
    event: invite.ok ? "member.invited" : "member.invite_failed",
    entity_type: "member",
    entity_id: member.id,
    summary: invite.ok ? `${input.email} invited as ${input.role}` : `Invite failed: ${invite.error}`,
    visibility: "client",
  });
  return { member, invite };
}
