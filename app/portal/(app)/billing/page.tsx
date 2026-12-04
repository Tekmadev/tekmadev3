import Link from "next/link";
import { Check, ExternalLink } from "lucide-react";
import { business } from "@/config/site";
import { PLAN_TRIAL_DAYS, getTierMeta } from "@/config/pricing";
import { careLevelsOf, getProductMeta, type ProductMeta } from "@/config/products";
import { requireClient } from "@/lib/portal-auth";
import { careIsSetUp, getCareSubscriptionForClient, getLatestSubscriptionForClient, subscriptionEndsAt } from "@/lib/clients-data";
import { getLatestOrderForClient, paidThroughProvider, paymentMethodLabel } from "@/lib/orders-data";
import { listInvoicesForClient } from "@/lib/portal-invoices";
import { getPlan } from "@/lib/pricing-data";
import { getCareLevels, getDisplayProduct, type CareLevelOption } from "@/lib/products-data";
import { modeOfClient } from "@/lib/stripe-mode";
import { formatMoney } from "@/lib/money";
import { careFirstChargeAt } from "@/lib/checkout";
import { Badge, Notice, PageHeader, Panel, Row, fmtDate, humanize, type Tone } from "@/components/portal/ui";
import { SubmitButton } from "@/components/portal/SubmitButton";
import { PortalForm } from "@/components/portal/PortalForm";
import { InvoiceList } from "@/components/portal/InvoiceList";
import { billingPortalAction, startCarePlanAction } from "../actions";

export const dynamic = "force-dynamic";

/** Every amount on this page says its currency ("$997 CAD"), Tekmadev 3.5. */
function money(cents: number | null | undefined, currency: string | null | undefined) {
  if (cents == null) return "-";
  return formatMoney(cents, currency || "CAD", { code: true });
}

const SUB_TONE: Record<string, Tone> = {
  active: "ok",
  trialing: "gold",
  past_due: "warn",
  unpaid: "signal",
  canceled: "muted",
  cancelled: "muted",
  incomplete: "warn",
  paused: "muted",
};

const ORDER_TONE: Record<string, Tone> = {
  paid: "ok",
  pending: "warn",
  failed: "signal",
  refunded: "muted",
  partially_refunded: "warn",
  disputed: "signal",
};

/**
 * When the care plan's first monthly charge lands if the card is added now:
 * the same clock the checkout uses (careFirstChargeAt, counted from the
 * purchase). Null when that day has passed and the first charge is today.
 */
function careFirstCharge(order: { paid_at: string | null; created_at: string } | null, trialDays: number): string | null {
  const from = order ? new Date(order.paid_at ?? order.created_at) : new Date();
  const at = careFirstChargeAt(Number.isNaN(from.getTime()) ? new Date() : from, trialDays);
  return at ? fmtDate(at.toISOString()) : null;
}

/**
 * The level the client is on (`subscriptions.product_id` of the care plan:
 * webline, or webline_plus), when it is a care plan of this parent; else the
 * parent's own.
 */
function levelOf(parent: ProductMeta, levelId: string | null): ProductMeta {
  const level = getProductMeta(levelId);
  return level?.care && (level.id === parent.id || level.parent === parent.id) ? level : parent;
}

export default async function BillingPage({ searchParams }: { searchParams: Promise<{ care?: string }> }) {
  const [{ client, member }, params] = await Promise.all([requireClient(), searchParams]);
  const product = getProductMeta(client.plan_id);
  // Only a product with its own care plan has a care step (Webline). The Pilot has none.
  const parent = product?.care ? product : undefined;
  const tier = client.plan_id ? getTierMeta(client.plan_id) : undefined;
  const canManage = member.role === "owner" || member.role === "admin";
  const mode = modeOfClient(client);

  const [sub, plan, order, care, levels, displays, invoices] = await Promise.all([
    product ? Promise.resolve(null) : getLatestSubscriptionForClient(client),
    !product && client.plan_id ? getPlan(client.plan_id) : Promise.resolve(null),
    // Only the plan's own purchase: a Review Magnet bought later is not "the purchase".
    product ? getLatestOrderForClient(client, { productIds: [product.id] }) : Promise.resolve(null),
    parent ? getCareSubscriptionForClient(client.id) : Promise.resolve(null),
    parent ? getCareLevels(parent.id, mode) : Promise.resolve([] as CareLevelOption[]),
    // Every level's price, so the panel can show whichever the client is on without a second round trip.
    parent ? Promise.all(careLevelsOf(parent.id).map((l) => getDisplayProduct(l.id, { mode }))) : Promise.resolve([]),
    // Invoices carry a billing address, so they follow the same rule as the billing portal.
    canManage ? listInvoicesForClient(client) : Promise.resolve([]),
  ]);
  const status = sub?.status ?? null;
  const careReady = careIsSetUp(care);
  // The level whose name, includes and price the panel shows: the one running, or, before a
  // plan runs, one the care step still offers (its button must post a level the action accepts).
  const current = parent ? levelOf(parent, care?.product_id ?? null) : undefined;
  const levelMeta = parent && current ? (careReady || levels.some((l) => l.id === current.id) ? current : parent) : undefined;
  const display = displays.find((d) => d?.id === levelMeta?.id) ?? null;
  const monthly = display?.monthly ?? null;
  // Two or more plans to pick from, and none running yet: the care step offers a choice.
  const choosing = Boolean(parent) && !careReady && levels.length >= 2;
  // On the parent's own plan while another level is offered: moving is by hand (design 11.1).
  const otherLevel = careReady && levelMeta?.id === parent?.id ? levels.find((l) => !l.isDefault) : undefined;
  // Cancelled from the Stripe portal but still inside the paid period.
  const careEnds = subscriptionEndsAt(care);
  const planEnds = subscriptionEndsAt(sub);
  const pilot = product?.portal?.kind === "pilot";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Billing"
        subtitle={
          pilot
            ? "Your purchase, and where to update your card or download receipts."
            : product
              ? "Your purchase, your hosting and care plan, and where to update your card or download receipts."
              : "Your plan, your next charge, and where to update your card or download invoices."
        }
      />

      {params.care === "success" && (
        <Notice kind="ok">
          {careReady
            ? `${levelMeta?.care?.name ?? "Your plan"} is set up. Thank you.`
            : "Card added. Stripe is confirming it now, so give this page a minute and refresh."}
        </Notice>
      )}
      {params.care === "cancelled" && !careReady && (
        <Notice kind="err">No card was added. Your plan still needs setting up before your site can go live.</Notice>
      )}

      {parent && choosing && (
        <CareChoicePanel levels={levels} canManage={canManage} order={order} />
      )}

      {parent && levelMeta?.care && !choosing && monthly && (
        <Panel
          title={levelMeta.care.name}
          action={
            care ? (
              careEnds ? (
                <Badge tone="warn">Ending</Badge>
              ) : (
                <Badge tone={SUB_TONE[care.status ?? ""] ?? "neutral"}>{care.status === "trialing" ? "Set up" : humanize(care.status)}</Badge>
              )
            ) : (
              <Badge tone="warn">Needs setup</Badge>
            )
          }
        >
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <p className="text-sm text-ink-3">Hosting and maintenance for your {parent.name} site.</p>
              <ul className="mt-3 space-y-1.5 text-sm text-ink-2">
                {levelMeta.care.includes.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden className="text-gold">·</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <dl className="divide-y divide-line">
              <Row label="Monthly">
                <span className="tabular-nums">{formatMoney(monthly.amount, display?.currency ?? "CAD", { code: true })}</span> a month
              </Row>
              <Row label={careEnds ? "Ends" : care?.status === "trialing" || !careReady ? "First charge" : "Next renewal"}>
                {careEnds
                  ? fmtDate(careEnds)
                  : care?.current_period_end
                    ? fmtDate(care.current_period_end)
                    : (careFirstCharge(order, monthly.trialDays) ?? "Today, when you add your card")}
              </Row>
              {/* One true statement about the plan (Tekmadev 3.5, Terms "Webline Care"): required
                  while we host the site, month to month, and the site moves to the client's own
                  hosting on request within 30 days after the final period. */}
              <Row label={careEnds ? "Cancelled" : "Terms"}>
                {careEnds
                  ? `Done. Nothing more is charged, and hosting runs until ${fmtDate(careEnds)}. To move the site to hosting in your name, ask us within 30 days after that date. Renew from Manage billing before then to keep it with us.`
                  : "Required while we host your site. Month to month. Cancel from Manage billing, and we move the site to hosting in your name when you ask."}
              </Row>
              {otherLevel && !careEnds && (
                <Row label="Change plan">
                  To move to {otherLevel.name}, email{" "}
                  <a href={`mailto:${business.email}`} className="font-medium text-ink underline underline-offset-2 hover:text-gold-deep">
                    {business.email}
                  </a>
                  . We switch it over for you.
                </Row>
              )}
            </dl>
          </div>

          {!careReady && (
            <div className="mt-6 border-t border-line pt-5">
              <p className="text-sm text-ink-2">
                {(() => {
                  const first = careFirstCharge(order, monthly.trialDays);
                  return first
                    ? `Add a card to set it up. Nothing is charged today: your first charge is on ${first}. Your site goes live once this is done.`
                    : "Add a card to set it up. Your first monthly charge is today. Your site goes live once this is done.";
                })()}
              </p>
              {canManage ? (
                <PortalForm action={startCarePlanAction} className="mt-4">
                  <input type="hidden" name="level" value={levelMeta.id} />
                  <SubmitButton className="w-full sm:w-auto" pendingLabel="Opening secure page">
                    Set up {levelMeta.care.name}
                    <ExternalLink className="h-4 w-4" />
                  </SubmitButton>
                </PortalForm>
              ) : (
                <p className="mt-3 text-sm text-ink-3">Ask your account owner to set this up.</p>
              )}
            </div>
          )}
        </Panel>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {product ? (
          <Panel title="Purchase" action={<Badge tone="gold">{product.name}</Badge>}>
            <dl className="divide-y divide-line">
              <Row label="Product">{product.name}</Row>
              <Row label="Paid">
                <span className="tabular-nums">{order ? money(order.amount_total, order.currency) : "-"}</span>
              </Row>
              <Row label="Date">{order?.paid_at ? fmtDate(order.paid_at) : order ? fmtDate(order.created_at) : "-"}</Row>
              <Row label="Paid with">{order ? paymentMethodLabel(order.payment_method_type) : "-"}</Row>
              <Row label="Status">
                {order ? <Badge tone={ORDER_TONE[order.status] ?? "neutral"}>{humanize(order.status)}</Badge> : <span className="text-ink-4">No order on file</span>}
              </Row>
              <Row label="Monthly">
                {choosing ? "Hosting and care, see above" : levelMeta?.care ? `${levelMeta.care.name}, see above` : "None. One-time purchase."}
              </Row>
            </dl>
            {/* Only for an order paid through a pay-later provider before checkout went card only
                (Tekmadev 3.5). Card, Link and everything else show nothing extra. */}
            {order && paidThroughProvider(order.payment_method_type) && (
              <p className="mt-4 text-xs text-ink-4">
                This purchase was paid through {paymentMethodLabel(order.payment_method_type)}. Their app shows anything still owed to them.
              </p>
            )}
          </Panel>
        ) : (
          <Panel title="Plan" action={tier ? <Badge tone="gold">{tier.name}</Badge> : undefined}>
            <dl className="divide-y divide-line">
              <Row label="Plan">{tier?.name ?? humanize(client.plan_id) ?? "Custom"}</Row>
              <Row label="Monthly">
                {plan ? <span className="tabular-nums">{`${money(plan.monthly_amount, plan.currency)} a month`}</span> : "Custom"}
              </Row>
              <Row label="Status">
                {planEnds ? (
                  <Badge tone="warn">Ending</Badge>
                ) : status ? (
                  <Badge tone={SUB_TONE[status] ?? "neutral"}>{humanize(status)}</Badge>
                ) : (
                  <span className="text-ink-4">No subscription on file</span>
                )}
              </Row>
              <Row label={planEnds ? "Ends" : status === "trialing" ? "First monthly charge" : "Next renewal"}>
                {planEnds ? fmtDate(planEnds) : sub?.current_period_end ? fmtDate(sub.current_period_end) : "-"}
              </Row>
              {/* Only a client who already holds the retired guarantee sees this row (owner
                  decision D4, Tekmadev 3.5). Nobody else is told a guarantee exists. */}
              {client.guarantee_eligible && (
                <Row label="Guarantee">{`${client.guarantee_target} booked appointments in ${client.guarantee_window_days} days`}</Row>
              )}
            </dl>
            {status === "trialing" && !planEnds && (
              <p className="mt-4 text-xs text-ink-4">Your first monthly charge is about {PLAN_TRIAL_DAYS} days after you paid the setup fee.</p>
            )}
            {planEnds && (
              <p className="mt-4 text-xs text-ink-4">
                Your plan is cancelled and runs until {fmtDate(planEnds)}. Nothing more is charged. Changed your mind? Renew from
                Manage billing before then.
              </p>
            )}
          </Panel>
        )}

        <Panel
          title={product && !careReady ? "Receipts and invoices" : "Manage billing"}
          description={
            product && !careReady
              ? "Download your receipt and invoice, or update your billing details. Handled securely by Stripe."
              : "Update your card, cancel or renew, change billing email, view and download invoices. Handled securely by Stripe."
          }
        >
          {canManage ? (
            <PortalForm action={billingPortalAction}>
              <SubmitButton className="w-full sm:w-auto" pendingLabel="Opening">
                {product && !careReady ? "Open receipts" : "Open billing portal"}
                <ExternalLink className="h-4 w-4" />
              </SubmitButton>
            </PortalForm>
          ) : (
            <p className="text-sm text-ink-3">Only account owners and admins can manage billing.</p>
          )}
          <p className="mt-4 text-sm text-ink-3">
            {pilot ? (
              <>
                Moving to Convert or Grow? Open{" "}
                <Link href="/plans" className="font-medium text-ink underline underline-offset-2 hover:text-gold-deep">
                  Plans
                </Link>
                . What you paid for the Pilot comes off the setup.
              </>
            ) : product ? (
              "Want more bookings next? The Convert and Grow systems plug straight into your Webline site. Ask us anytime."
            ) : (
              "Month to month. Either side can end it with 30 days' written notice. You keep your domain, your website content, your ad accounts and your customer data."
            )}
          </p>
        </Panel>
      </div>

      <Panel
        id="invoices"
        title="Invoices"
        description="Every payment has a numbered invoice you can download for your records and your accountant."
      >
        {!canManage ? (
          <p className="text-sm text-ink-3">Only account owners and admins can see invoices.</p>
        ) : invoices === null ? (
          <p className="text-sm text-ink-3">
            We could not load your invoices just now. Refresh in a minute, or open the billing portal above to get them.
          </p>
        ) : invoices.length === 0 ? (
          <p className="text-sm text-ink-3">No invoices yet. Your first one appears here as soon as a payment goes through.</p>
        ) : (
          <InvoiceList invoices={invoices} />
        )}
      </Panel>
    </div>
  );
}

/**
 * The care step when more than one plan is offered (Webline Care and Webline
 * Plus). One panel, the plans side by side as columns split by a rule (never
 * a card inside the panel), default first. Each column starts its own
 * checkout for that level; the action re-checks the level on the server.
 */
function CareChoicePanel({
  levels,
  canManage,
  order,
}: {
  levels: CareLevelOption[];
  canManage: boolean;
  order: { paid_at: string | null; created_at: string } | null;
}) {
  return (
    <Panel title="Hosting and care" action={<Badge tone="warn">Needs setup</Badge>}>
      <p className="max-w-prose text-base text-ink-2 text-pretty">
        Pick the plan for your site and add a card. Your site goes live once one is set up.
      </p>

      <ul className="mt-6 grid divide-y divide-line border-t border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0">
        {levels.map((level) => {
          const first = careFirstCharge(order, level.trialDays);
          return (
          <li key={level.id} className="flex flex-col py-6 sm:px-6 sm:first:pl-0 sm:last:pr-0">
            <h3 className="text-lg font-semibold text-ink text-balance">{level.name}</h3>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-1.5">
              <span className="font-display text-3xl font-bold text-ink tabular-nums">
                {formatMoney(level.monthlyAmount, level.currency, { code: true })}
              </span>
              <span className="text-base text-ink-3">a month</span>
            </p>
            <p className="mt-3 text-base text-ink-2 text-pretty">
              {level.setupAmount > 0 ? (
                <>
                  Plus a <span className="tabular-nums">{formatMoney(level.setupAmount, level.currency, { code: true })}</span> setup,
                  charged today.{" "}
                  {first ? `Your first monthly charge is on ${first}.` : "Your first monthly charge is today too."}
                </>
              ) : first ? (
                `Nothing is charged today. Your first charge is on ${first}.`
              ) : (
                "Your first monthly charge is today."
              )}
            </p>
            <ul className="mt-5 flex flex-col gap-2.5">
              {level.includes.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-base text-ink-2">
                  <Check aria-hidden className="mt-1 h-4 w-4 shrink-0 text-gold-deep" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            {canManage && (
              <PortalForm action={startCarePlanAction} className="mt-auto pt-6">
                <input type="hidden" name="level" value={level.id} />
                <SubmitButton className="w-full sm:w-auto" pendingLabel="Opening secure page">
                  Set up {level.name}
                  <ExternalLink aria-hidden className="h-4 w-4" />
                </SubmitButton>
              </PortalForm>
            )}
          </li>
          );
        })}
      </ul>

      {!canManage && <p className="border-t border-line pt-4 text-sm text-ink-3">Ask your account owner to set this up.</p>}
      <p className={canManage ? "border-t border-line pt-4 text-sm text-ink-3 text-pretty" : "mt-2 text-sm text-ink-3 text-pretty"}>
        A care plan is required for as long as we host your site. Both are month to month. Cancel from Manage billing, and we move
        the site to hosting in your name when you ask.
      </p>
    </Panel>
  );
}
