"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { modeOfClient, stripeFor } from "@/lib/stripe-mode";
import { createCheckoutSession } from "@/lib/stripe-tax";
import { getPortalSession, hasRole, setActiveClientCookie, type PortalSession } from "@/lib/portal-auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  careIsSetUp,
  db,
  getCareSubscriptionForClient,
  getMemberById,
  logActivity,
  markNotificationsRead,
  updateClient,
  updateMember,
  type Client,
  type MemberRole,
} from "@/lib/clients-data";
import {
  ASSET_BUCKET,
  completeTaskByKey,
  createAssetRecord,
  createSignedUpload,
  decideApproval,
  getAccessGrant,
  getActiveOnboarding,
  getAgreement,
  getApproval,
  getAsset,
  getTaskById,
  isTaskOpen,
  safeFileName,
  saveIntake,
  setTaskStatus,
  softDeleteAsset,
  updateAccessGrant,
  updateAgreement,
  type AssetKind,
} from "@/lib/onboarding-data";
import { INTAKE_FIELDS, INTAKE_SCHEMA_VERSION, intakeCompletion, parseIntakeForm } from "@/lib/intake-schema";
import { inviteMember, sendPortalInvite } from "@/lib/client-provisioning";
import { NOT_CONFIGURED, prepareCarePlan, prepareCheckout } from "@/lib/checkout";
import { getLatestOrderForClient } from "@/lib/orders-data";
import { findCreditablePilotOrder } from "@/lib/pilot-credit";
import { getCareLevels } from "@/lib/products-data";
import { canUpgrade, getProductMeta } from "@/config/products";
import { getTierMeta } from "@/config/pricing";
import { hourKey, notifyAdmins } from "@/lib/admin-notify";
import { business } from "@/config/site";
import { portalUrl } from "@/lib/portal-host";
import type { ActionResult } from "@/components/portal/PortalForm";
import type { UploadTicket } from "@/components/portal/AssetUploader";

/**
 * Portal server actions. Every action re-checks the session and verifies the
 * target row belongs to the active client before touching it. Actions return
 * an ActionResult (rendered by <PortalForm>) and revalidate the portal tree
 * so the page refreshes in place. They never call redirect(); see PortalForm.
 */

const ASSET_KINDS: AssetKind[] = ["logo", "photo", "brand_guide", "document", "video", "other"];
const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;

const SIGNED_OUT: ActionResult = { ok: false, redirect: "/login" };
const ADMIN_ONLY: ActionResult = { ok: false, message: "Only account owners and admins can do this." };

function s(v: FormDataEntryValue | null, max = 2000): string {
  return String(v ?? "").trim().slice(0, max);
}

function refresh() {
  revalidatePath("/", "layout");
}

async function session(minimum?: MemberRole): Promise<PortalSession | ActionResult> {
  const sess = await getPortalSession();
  if (!sess) return SIGNED_OUT;
  if (minimum && !hasRole(sess, minimum)) return ADMIN_ONLY;
  return sess;
}

function isResult(x: PortalSession | ActionResult): x is ActionResult {
  return !x || !("client" in x);
}

function who(sess: PortalSession): string {
  return sess.member.name || sess.email;
}

// ---------------------------------------------------------------------------
// Account switching
// ---------------------------------------------------------------------------

export async function switchClientAction(formData: FormData): Promise<ActionResult> {
  const sess = await session();
  if (isResult(sess)) return sess;
  const clientId = s(formData.get("client_id"));
  if (sess.memberships.some((m) => m.client_id === clientId)) {
    await setActiveClientCookie(clientId);
  }
  return { ok: true, redirect: "/" };
}

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

export async function completeTaskAction(formData: FormData): Promise<ActionResult> {
  const sess = await session();
  if (isResult(sess)) return sess;
  const task = await getTaskById(s(formData.get("task_id")));
  if (!task || task.client_id !== sess.client.id) return { ok: false, message: "That task no longer exists." };
  if (task.owner !== "client" || !(task.kind === "checklist" || task.kind === "call")) return { ok: false, message: "That task is not yours to complete." };
  if (!isTaskOpen(task)) return { ok: true };

  await setTaskStatus(task.id, "done", sess.email);
  await logActivity({
    client_id: sess.client.id,
    actor_type: "client",
    actor_email: sess.email,
    event: "task.completed",
    entity_type: "task",
    entity_id: task.id,
    summary: `${who(sess)} completed "${task.title}"`,
    visibility: "client",
  });
  refresh();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Intake
// ---------------------------------------------------------------------------

export async function saveIntakeAction(formData: FormData): Promise<ActionResult> {
  const sess = await session();
  if (isResult(sess)) return sess;
  const submit = s(formData.get("intent")) === "submit";
  const answers = parseIntakeForm(formData);

  if (submit) {
    const { missingRequired } = intakeCompletion(answers);
    if (missingRequired.length) {
      const labels = missingRequired.map((k) => INTAKE_FIELDS.find((f) => f.key === k)?.label ?? k);
      // Keep what they typed: save a draft, then explain.
      const onboarding = await getActiveOnboarding(sess.client.id);
      await saveIntake({ client_id: sess.client.id, onboarding_id: onboarding?.id ?? null, schema_version: INTAKE_SCHEMA_VERSION, answers, submit: false, by: sess.email });
      refresh();
      return { ok: false, message: `Saved as a draft. Still missing: ${labels.join(", ")}.` };
    }
  }

  const onboarding = await getActiveOnboarding(sess.client.id);
  await saveIntake({
    client_id: sess.client.id,
    onboarding_id: onboarding?.id ?? null,
    schema_version: INTAKE_SCHEMA_VERSION,
    answers,
    submit,
    by: sess.email,
  });

  if (submit) {
    // Promote the fields the rest of the system reads from the account row.
    const patch: Partial<Client> = {};
    const str = (k: string) => (typeof answers[k] === "string" ? (answers[k] as string) : null);
    if (str("business_name")) patch.business_name = str("business_name") as string;
    if (str("legal_name")) patch.legal_name = str("legal_name");
    if (str("website_url")) patch.website_url = str("website_url");
    if (str("main_phone")) patch.primary_phone = str("main_phone");
    if (str("service_area")) patch.service_area = str("service_area");
    if (str("industry")) patch.industry = str("industry");
    if (Object.keys(patch).length) await updateClient(sess.client.id, patch, sess.email);

    if (onboarding) await completeTaskByKey(onboarding.id, "intake.business_profile", sess.email);
    await logActivity({
      client_id: sess.client.id,
      actor_type: "client",
      actor_email: sess.email,
      event: "intake.submitted",
      entity_type: "intake",
      summary: `${who(sess)} submitted the business intake`,
      visibility: "client",
    });
  }

  refresh();
  return { ok: true, message: submit ? "Submitted. Your strategist will review it before the kickoff call." : "Draft saved. Come back anytime." };
}

// ---------------------------------------------------------------------------
// Access grants
// ---------------------------------------------------------------------------

export async function accessGrantAction(formData: FormData): Promise<ActionResult> {
  const sess = await session();
  if (isResult(sess)) return sess;
  const grant = await getAccessGrant(s(formData.get("grant_id")));
  if (!grant || grant.client_id !== sess.client.id) return { ok: false, message: "That request no longer exists." };
  const intent = s(formData.get("intent"));
  const identifier = s(formData.get("account_identifier"), 200) || null;

  if (intent === "done") {
    await updateAccessGrant(grant.id, {
      status: "client_says_done",
      client_marked_done_at: new Date().toISOString(),
      account_identifier: identifier ?? grant.account_identifier,
    });
    if (grant.task_id) await setTaskStatus(grant.task_id, "done", sess.email);
    await logActivity({
      client_id: sess.client.id,
      actor_type: "client",
      actor_email: sess.email,
      event: "access.client_marked_done",
      entity_type: "access_grant",
      entity_id: grant.id,
      summary: `${who(sess)} granted ${grant.label ?? grant.provider} access`,
      visibility: "client",
      data: { provider: grant.provider, account_identifier: identifier },
    });
    refresh();
    return { ok: true, message: "Thanks. We will confirm the access on our side." };
  }
  if (intent === "na") {
    await updateAccessGrant(grant.id, { status: "not_applicable", notes: "Client marked as not applicable" });
    if (grant.task_id) await setTaskStatus(grant.task_id, "skipped", sess.email);
    await logActivity({
      client_id: sess.client.id,
      actor_type: "client",
      actor_email: sess.email,
      event: "access.not_applicable",
      entity_type: "access_grant",
      entity_id: grant.id,
      summary: `${grant.label ?? grant.provider}: client does not have this account`,
      visibility: "client",
    });
    refresh();
    return { ok: true, message: "Noted. We will set this up for you or skip it." };
  }
  return { ok: false, message: "Nothing to do." };
}

// ---------------------------------------------------------------------------
// Assets (browser uploads straight to Storage via signed URLs)
// ---------------------------------------------------------------------------

export async function requestUploadAction(input: {
  fileName: string;
  kind: AssetKind;
  size: number;
  type: string;
}): Promise<UploadTicket> {
  const sess = await getPortalSession();
  if (!sess) return { ok: false, error: "Your session expired. Reload and sign in again." };
  if (!ASSET_KINDS.includes(input.kind)) return { ok: false, error: "Unknown file type." };
  if (!Number.isFinite(input.size) || input.size <= 0 || input.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: "File must be between 1 byte and 50 MB." };
  }
  const path = `${sess.client.id}/${Date.now()}-${safeFileName(input.fileName)}`;
  const ticket = await createSignedUpload(path);
  if (!ticket) return { ok: false, error: "Could not start the upload. Try again in a moment." };
  return { ok: true, path: ticket.path, token: ticket.token, bucket: ASSET_BUCKET };
}

export async function recordUploadAction(input: {
  path: string;
  fileName: string;
  kind: AssetKind;
  size: number;
  type: string;
}): Promise<{ ok: boolean; error?: string }> {
  const sess = await getPortalSession();
  if (!sess) return { ok: false, error: "Your session expired. Reload and sign in again." };
  if (!input.path.startsWith(`${sess.client.id}/`)) return { ok: false, error: "Bad path." };
  if (!ASSET_KINDS.includes(input.kind)) return { ok: false, error: "Unknown file type." };

  const onboarding = await getActiveOnboarding(sess.client.id);
  try {
    const asset = await createAssetRecord({
      client_id: sess.client.id,
      onboarding_id: onboarding?.id ?? null,
      kind: input.kind,
      storage_path: input.path,
      file_name: input.fileName.slice(0, 200),
      mime_type: input.type || null,
      size_bytes: input.size,
      uploaded_by: sess.email,
      uploaded_by_type: "client",
    });
    if (onboarding) await completeTaskByKey(onboarding.id, "intake.brand_assets", sess.email);
    await logActivity({
      client_id: sess.client.id,
      actor_type: "client",
      actor_email: sess.email,
      event: "asset.uploaded",
      entity_type: "asset",
      entity_id: asset.id,
      summary: `${who(sess)} uploaded ${asset.file_name} (${input.kind})`,
      visibility: "client",
    });
    refresh();
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Could not record the upload." };
  }
}

export async function deleteAssetAction(formData: FormData): Promise<ActionResult> {
  const sess = await session();
  if (isResult(sess)) return sess;
  const asset = await getAsset(s(formData.get("asset_id")));
  if (!asset || asset.client_id !== sess.client.id) return { ok: false, message: "That file no longer exists." };
  await softDeleteAsset(asset.id);
  // Best effort: remove the object too. The row keeps the audit trail.
  await db().storage.from(asset.bucket).remove([asset.storage_path]).catch(() => {});
  await logActivity({
    client_id: sess.client.id,
    actor_type: "client",
    actor_email: sess.email,
    event: "asset.deleted",
    entity_type: "asset",
    entity_id: asset.id,
    summary: `${who(sess)} removed ${asset.file_name}`,
  });
  refresh();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Approvals
// ---------------------------------------------------------------------------

export async function decideApprovalAction(formData: FormData): Promise<ActionResult> {
  const sess = await session();
  if (isResult(sess)) return sess;
  const approval = await getApproval(s(formData.get("approval_id")));
  if (!approval || approval.client_id !== sess.client.id || approval.status !== "pending") {
    return { ok: false, message: "That approval is no longer open." };
  }
  const decision = s(formData.get("decision")) === "approve" ? "approved" : "changes_requested";
  const feedback = s(formData.get("feedback"), 4000) || null;
  if (decision === "changes_requested" && !feedback) return { ok: false, message: "Tell us what to change so we can fix it in one pass." };

  await decideApproval(approval.id, decision, sess.email, feedback);
  if (approval.task_id) {
    await setTaskStatus(approval.task_id, decision === "approved" ? "done" : "in_progress", sess.email);
  }
  await logActivity({
    client_id: sess.client.id,
    actor_type: "client",
    actor_email: sess.email,
    event: decision === "approved" ? "approval.approved" : "approval.changes_requested",
    entity_type: "approval",
    entity_id: approval.id,
    summary:
      decision === "approved"
        ? `${who(sess)} approved "${approval.title}" (v${approval.version})`
        : `${who(sess)} requested changes on "${approval.title}"`,
    visibility: "client",
    data: feedback ? { feedback } : {},
  });
  refresh();
  return { ok: true, message: decision === "approved" ? "Approved. Your strategist has been notified." : "Got it. We will make the changes and send a new version." };
}

// ---------------------------------------------------------------------------
// Agreements
// ---------------------------------------------------------------------------

export async function acceptAgreementAction(formData: FormData): Promise<ActionResult> {
  const sess = await session("admin");
  if (isResult(sess)) return sess;
  const agreement = await getAgreement(s(formData.get("agreement_id")));
  if (!agreement || agreement.client_id !== sess.client.id) return { ok: false, message: "That agreement no longer exists." };
  if (agreement.status === "signed") return { ok: true, message: "Already accepted." };

  const accepted = formData.get("accept") === "on";
  const signerName = s(formData.get("signer_name"), 120);
  const signerTitle = s(formData.get("signer_title"), 120) || null;
  if (!accepted || !signerName) return { ok: false, message: "Tick the box and type your full name to accept." };

  const h = await headers();
  const now = new Date().toISOString();
  await updateAgreement(agreement.id, {
    status: "signed",
    signed_at: now,
    viewed_at: agreement.viewed_at ?? now,
    signer_name: signerName,
    signer_email: sess.email,
    signer_title: signerTitle,
    signature_method: "click_accept",
    evidence: {
      method: "click_accept",
      accepted_at: now,
      user_id: sess.user.id,
      member_id: sess.member.id,
      email: sess.email,
      version: agreement.version,
      content_hash: agreement.content_hash,
      document_url: agreement.document_url,
      user_agent: h.get("user-agent")?.slice(0, 300) ?? null,
      host: h.get("host"),
    },
  });
  if (agreement.task_id) await setTaskStatus(agreement.task_id, "done", sess.email);
  if (!sess.member.name) await updateMember(sess.member.id, { name: signerName });
  await logActivity({
    client_id: sess.client.id,
    actor_type: "client",
    actor_email: sess.email,
    event: "agreement.signed",
    entity_type: "agreement",
    entity_id: agreement.id,
    summary: `${signerName} accepted ${agreement.title} (v${agreement.version})`,
    visibility: "client",
  });
  refresh();
  return { ok: true, message: "Accepted. A copy of the record is on your account." };
}

// ---------------------------------------------------------------------------
// Team
// ---------------------------------------------------------------------------

export async function inviteTeamMemberAction(formData: FormData): Promise<ActionResult> {
  const sess = await session("admin");
  if (isResult(sess)) return sess;
  const email = s(formData.get("email"), 200).toLowerCase();
  const name = s(formData.get("name"), 120) || null;
  const title = s(formData.get("title"), 120) || null;
  const role = s(formData.get("role")) === "admin" ? "admin" : "member";
  if (!email.includes("@")) return { ok: false, message: "Enter a valid email." };

  const { invite } = await inviteMember({
    client_id: sess.client.id,
    email,
    name,
    title,
    role,
    invited_by: sess.email,
    actor_type: "client",
  });
  refresh();
  return invite.ok
    ? { ok: true, message: `Invite sent to ${email}. They will get an email to set their password.` }
    : { ok: false, message: "Could not send the invite. Try again or contact us." };
}

export async function resendMemberInviteAction(formData: FormData): Promise<ActionResult> {
  const sess = await session("admin");
  if (isResult(sess)) return sess;
  const member = await getMemberById(s(formData.get("member_id")));
  if (!member || member.client_id !== sess.client.id) return { ok: false, message: "That person is not on this account." };
  const result = await sendPortalInvite(member.email, member.name);
  return result.ok ? { ok: true, message: `Invite re-sent to ${member.email}.` } : { ok: false, message: "Could not send the invite. Try again or contact us." };
}

export async function disableMemberAction(formData: FormData): Promise<ActionResult> {
  const sess = await session("admin");
  if (isResult(sess)) return sess;
  const member = await getMemberById(s(formData.get("member_id")));
  if (!member || member.client_id !== sess.client.id) return { ok: false, message: "That person is not on this account." };
  if (member.id === sess.member.id) return { ok: false, message: "You cannot remove yourself." };
  if (member.role === "owner" && sess.member.role !== "owner") return { ok: false, message: "Only the account owner can remove an owner." };

  await updateMember(member.id, { status: "disabled" });
  await logActivity({
    client_id: sess.client.id,
    actor_type: "client",
    actor_email: sess.email,
    event: "member.disabled",
    entity_type: "member",
    entity_id: member.id,
    summary: `${who(sess)} removed ${member.email}`,
    visibility: "client",
  });
  refresh();
  return { ok: true, message: `${member.email} no longer has access.` };
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export async function updateProfileAction(formData: FormData): Promise<ActionResult> {
  const sess = await session();
  if (isResult(sess)) return sess;
  const name = s(formData.get("name"), 120) || null;
  const title = s(formData.get("title"), 120) || null;
  await updateMember(sess.member.id, { name, title });
  const supabase = await createSupabaseServerClient();
  if (supabase && name) await supabase.auth.updateUser({ data: { name } });
  refresh();
  return { ok: true, message: "Profile saved." };
}

export async function changePasswordAction(formData: FormData): Promise<ActionResult> {
  const sess = await session();
  if (isResult(sess)) return sess;
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  if (password.length < 8) return { ok: false, message: "Password must be at least 8 characters." };
  if (password !== confirm) return { ok: false, message: "The two passwords do not match." };
  const supabase = await createSupabaseServerClient();
  if (!supabase) return { ok: false, message: "Could not update. Try again." };
  const { error } = await supabase.auth.updateUser({ password });
  return error ? { ok: false, message: "Could not update. Try again." } : { ok: true, message: "Password updated." };
}

export async function updateNotificationsAction(formData: FormData): Promise<ActionResult> {
  const sess = await session();
  if (isResult(sess)) return sess;
  await updateMember(sess.member.id, {
    notifications: { ...sess.member.notifications, email: formData.get("email") === "on" },
  });
  refresh();
  return { ok: true, message: "Saved." };
}

export async function markNotificationsReadAction(): Promise<ActionResult> {
  const sess = await session();
  if (isResult(sess)) return sess;
  await markNotificationsRead(sess.client.id, sess.member.id);
  refresh();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Billing (Stripe's hosted customer portal; card data never touches us)
// ---------------------------------------------------------------------------

export async function billingPortalAction(): Promise<ActionResult> {
  const sess = await session("admin");
  if (isResult(sess)) return sess;
  // A test client's Stripe customer only exists in the sandbox, and a real
  // client's only in live. The key always follows the client.
  const stripe = stripeFor(modeOfClient(sess.client));
  const customer = sess.client.stripe_customer_id;
  const unavailable: ActionResult = { ok: false, message: "Billing management is not available for this account yet. Email us and we will sort it out." };
  if (!stripe || !customer) return unavailable;

  try {
    const portalSession = await stripe.billingPortal.sessions.create({
      customer,
      return_url: portalUrl("/billing"),
    });
    return { ok: true, redirect: portalSession.url };
  } catch (err) {
    console.error("[billing portal]", err instanceof Error ? err.message : String(err));
    return unavailable;
  }
}

// ---------------------------------------------------------------------------
// Plans: start a checkout tied to THIS account
// ---------------------------------------------------------------------------

/**
 * A lead picks a plan, or a client on a plan that can move up (the Pilot)
 * picks Convert or Grow. The session carries their email, Stripe customer and
 * account id, so the Stripe webhook turns this same account into the
 * onboarding (or the upgrade) instead of creating a second client keyed on a
 * different email.
 *
 * The offer comes from the page, so it is allow-listed here (trap T8): a lead
 * may buy a checkout tier or a product sold from portal Plans (Webline),
 * never the Pilot, a Review Magnet or a care level. Anyone else may buy only
 * a tier their plan upgrades to, and a Pilot client gets what they paid for
 * the Pilot off the setup, once.
 */
export async function startCheckoutAction(formData: FormData): Promise<ActionResult> {
  const sess = await session("admin");
  if (isResult(sess)) return sess;
  const client = sess.client;
  const lead = client.status === "lead";

  const offer = s(formData.get("offer"), 40);
  const tier = offer ? getTierMeta(offer) : undefined;
  const product = tier ? undefined : getProductMeta(offer);
  const planProduct = getProductMeta(client.plan_id);

  const allowed = lead
    ? Boolean(tier && tier.cta.type === "checkout") || Boolean(product?.sellFrom.portalPlans)
    : Boolean(tier && tier.cta.type === "checkout" && canUpgrade(client.plan_id, tier.id));
  if (!allowed) {
    return {
      ok: false,
      message: lead
        ? "That plan is not available here. Book a call and we will set it up."
        : "This account already has a plan. Email us to change it.",
    };
  }

  const mode = modeOfClient(client);
  const stripe = stripeFor(mode);
  if (!stripe) return { ok: false, message: NOT_CONFIGURED };

  // Only an upgrade can carry a credit: never a lead, never a product checkout.
  const upgradeFrom = !lead && tier && planProduct ? planProduct : null;
  const credit = upgradeFrom?.creditsTowardSetup ? await findCreditablePilotOrder(client) : null;

  const attribution = client.metadata?.attribution;
  const prepared = await prepareCheckout(stripe, {
    tier: tier?.id,
    product: product?.id,
    attribution: attribution && typeof attribution === "object" ? (attribution as Record<string, unknown>) : undefined,
    origin: business.url,
    mode,
    urls: { success: portalUrl("/?checkout=success"), cancel: portalUrl("/plans?checkout=cancelled") },
    customerEmail: sess.email,
    customerId: client.stripe_customer_id,
    clientReferenceId: client.id,
    businessName: client.business_name,
    pilotCredit: credit
      ? {
          orderId: credit.order.id,
          clientId: client.id,
          netPaidCents: credit.netPaidCents,
          // One coupon per Pilot order, reused across tiers and clicks (lib/checkout.ts, pilotCreditCoupon).
          couponId: credit.order.credit_coupon_id ?? null,
          tiers: upgradeFrom?.upgradeTo ?? [],
        }
      : null,
  });
  if (!prepared.ok) return { ok: false, message: prepared.error };

  // What the session actually takes off (capped at the setup), not what was offered.
  const appliedCredit = Number(prepared.params.metadata?.pilot_credit_amount);

  try {
    const checkout = await createCheckoutSession(stripe, prepared.params, mode);
    if (!checkout.url) return { ok: false, message: NOT_CONFIGURED };
    await logActivity({
      client_id: client.id,
      actor_type: "client",
      actor_email: sess.email,
      event: "checkout.started",
      entity_type: "client",
      entity_id: client.id,
      summary:
        upgradeFrom && tier
          ? `${who(sess)} started checkout for ${tier.name} (upgrade from ${upgradeFrom.name})`
          : `${who(sess)} started checkout for ${offer}`,
      data: {
        offer,
        stripe_checkout_session_id: checkout.id,
        ...(upgradeFrom ? { upgrade_from: upgradeFrom.id } : {}),
        ...(Number.isFinite(appliedCredit) && appliedCredit > 0 ? { pilot_credit_cents: appliedCredit } : {}),
      },
    });
    return { ok: true, redirect: checkout.url };
  } catch (err) {
    console.error("[portal checkout]", err instanceof Error ? err.message : String(err));
    await notifyAdmins({
      event: "checkout.error",
      title: `${sess.client.business_name} could not start checkout in the portal`,
      body: `${err instanceof Error ? err.message : String(err)}. They saw an error instead of the payment page.`,
      url: `/admin/clients/${sess.client.id}`,
      clientId: sess.client.id,
      isTest: Boolean(sess.client.is_test),
      dedupeKey: hourKey(`checkout_err:portal:${sess.client.id}`),
      collapse: true,
    });
    return { ok: false, message: "Couldn't start checkout. Please try again or book a call." };
  }
}

// ---------------------------------------------------------------------------
// Care plan (Webline Care or Webline Plus): add a card, first charge after the start delay
// ---------------------------------------------------------------------------

/** The Checkout Session of the client's latest care step click (care.checkout_started), or null. */
async function lastCareCheckoutId(clientId: string): Promise<string | null> {
  const { data, error } = await db()
    .from("client_activity")
    .select("data")
    .eq("client_id", clientId)
    .eq("event", "care.checkout_started")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) {
    console.error("[portal care plan] last care checkout not read", error.message);
    return null;
  }
  const id = (data?.data as { stripe_checkout_session_id?: unknown } | null)?.stripe_checkout_session_id;
  return typeof id === "string" && id.startsWith("cs_") ? id : null;
}

/** True once the webhook has recorded the care plan this session started. */
async function careSessionRecorded(sessionId: string): Promise<boolean> {
  const { data } = await db().from("subscriptions").select("id").eq("stripe_checkout_session_id", sessionId).limit(1).maybeSingle();
  return Boolean(data);
}

/**
 * Opens a Stripe Checkout for the monthly care plan tied to this account and
 * its one-time order. The form posts `level`: the parent's own care plan
 * (Webline Care) or a care level of it (Webline Plus). Only a level the care
 * step offers right now is accepted. Guarded so a double click or a stale tab
 * can't create a second plan: an account whose plan is already running gets
 * the billing portal instead.
 */
export async function startCarePlanAction(formData: FormData): Promise<ActionResult> {
  const sess = await session("admin");
  if (isResult(sess)) return sess;
  const parent = getProductMeta(sess.client.plan_id);
  if (!parent?.care) return { ok: false, message: "This account has no monthly plan to set up." };

  const existing = await getCareSubscriptionForClient(sess.client.id);
  if (careIsSetUp(existing)) {
    // Any level counts: the running plan may be Webline Plus rather than the parent's own.
    return { ok: false, message: "Your care plan is already set up. Use Manage billing to change your card." };
  }

  const mode = modeOfClient(sess.client);
  const stripe = stripeFor(mode);
  if (!stripe) return { ok: false, message: NOT_CONFIGURED };

  const levelId = s(formData.get("level"), 40) || parent.id;
  const levels = await getCareLevels(parent.id, mode);
  const level = levels.find((l) => l.id === levelId);
  if (!level) return { ok: false, message: "That plan is not available. Refresh the page and try again." };

  // One care checkout open at a time. The step offers Webline Care and Webline
  // Plus side by side, and each Stripe page stays payable for 24 hours, so a
  // client who opened one, came back and opened the other could pay both and
  // run two plans. The earlier page is closed before a new one opens.
  const previous = await lastCareCheckoutId(sess.client.id);
  if (previous) {
    let old: Awaited<ReturnType<typeof stripe.checkout.sessions.retrieve>> | null = null;
    try {
      old = await stripe.checkout.sessions.retrieve(previous);
    } catch (err) {
      // Not a session this mode's Stripe knows: nothing to close.
      console.error("[portal care plan] earlier checkout not found", err instanceof Error ? err.message : String(err));
    }
    const recent = Boolean(old && old.created * 1000 > Date.now() - 25 * 3_600_000);
    if (old?.status === "complete" && recent && !(await careSessionRecorded(previous))) {
      // Paid a moment ago; the plan is still being recorded. (Older than a
      // session can live, a missing record is the webhook's failure, already
      // reported to the owner, and the webhook's duplicate check backs this up.)
      return { ok: false, message: "Your card was just added and your plan is being set up. Refresh this page in a minute." };
    }
    if (old?.status === "open") {
      try {
        await stripe.checkout.sessions.expire(previous);
      } catch (err) {
        // Left open, it could still be paid next to the new one: stop here.
        console.error("[portal care plan] earlier checkout not closed", err instanceof Error ? err.message : String(err));
        return { ok: false, message: "Couldn't open the secure card page. Please try again or email us." };
      }
    }
  }

  // Only the parent purchase starts the care clock: a Review Magnet bought later must not move it (trap T4).
  const order = await getLatestOrderForClient(sess.client, { productIds: [parent.id] });
  const prepared = await prepareCarePlan({
    productId: parent.id,
    level: level.id,
    client: sess.client,
    order,
    email: sess.email,
    urls: { success: portalUrl("/billing?care=success"), cancel: portalUrl("/billing?care=cancelled") },
    mode,
  });
  if (!prepared.ok) return { ok: false, message: prepared.error };

  try {
    const checkout = await createCheckoutSession(stripe, prepared.params, mode);
    if (!checkout.url) return { ok: false, message: NOT_CONFIGURED };
    await logActivity({
      client_id: sess.client.id,
      actor_type: "client",
      actor_email: sess.email,
      event: "care.checkout_started",
      entity_type: "client",
      entity_id: sess.client.id,
      summary: `${who(sess)} opened ${level.name} setup`,
      data: { stripe_checkout_session_id: checkout.id, order_id: order?.id ?? null, level: level.id },
    });
    return { ok: true, redirect: checkout.url };
  } catch (err) {
    console.error("[portal care plan]", err instanceof Error ? err.message : String(err));
    await notifyAdmins({
      event: "checkout.error",
      title: `${sess.client.business_name} could not open the care plan card page`,
      body: `${err instanceof Error ? err.message : String(err)}. Their site cannot go live until this works.`,
      url: `/admin/clients/${sess.client.id}`,
      clientId: sess.client.id,
      isTest: Boolean(sess.client.is_test),
      dedupeKey: hourKey(`checkout_err:care:${sess.client.id}`),
      collapse: true,
    });
    return { ok: false, message: "Couldn't open the secure card page. Please try again or email us." };
  }
}
