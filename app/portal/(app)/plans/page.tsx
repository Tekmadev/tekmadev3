import Link from "next/link";
import { Check } from "lucide-react";
import { requireClient } from "@/lib/portal-auth";
import { getDisplayTiers, type DisplayTier } from "@/lib/pricing-data";
import { getDisplayProduct } from "@/lib/products-data";
import { findCreditablePilotOrder, hasUsedPilotCredit, type CreditablePilotOrder } from "@/lib/pilot-credit";
import { pilotCreditCents } from "@/lib/checkout-math";
import { formatMoney } from "@/lib/money";
import { INSTALL_NAME, PLAN_TRIAL_DAYS, PROMO } from "@/config/pricing";
import { getProductMeta, type ProductMeta } from "@/config/products";
import { WEBLINE_ID, webline } from "@/config/webline";
import { business, portal } from "@/config/site";
import { Badge, Notice, PageHeader, Panel, btnPrimary, btnSecondary } from "@/components/portal/ui";
import { PortalForm } from "@/components/portal/PortalForm";
import { SubmitButton } from "@/components/portal/SubmitButton";
import { startCheckoutAction } from "../actions";

export const dynamic = "force-dynamic";

/**
 * Plans. A free account picks its first plan here; a client on a plan that
 * moves up from the portal (the Pilot) picks Convert or Grow, with what they
 * paid for the Pilot off the Build & Install. Checkout starts with the
 * member's email, Stripe customer and account id attached, so the webhook
 * turns THIS account into the onboarding rather than creating a second one.
 * The offer is re-checked on the server (startCheckoutAction).
 */
export default async function PlansPage({ searchParams }: { searchParams: Promise<{ checkout?: string }> }) {
  const [{ client, member }, params] = await Promise.all([requireClient(), searchParams]);
  const canBuy = member.role === "owner" || member.role === "admin";
  const planProduct = getProductMeta(client.plan_id);

  if (client.status !== "lead" && planProduct?.upgradeTo?.length) {
    const upgradeTo: readonly string[] = planProduct.upgradeTo;
    const [allTiers, credit] = await Promise.all([
      getDisplayTiers(),
      planProduct.creditsTowardSetup ? findCreditablePilotOrder(client) : Promise.resolve(null),
    ]);
    // "Already used" only when a credited Pilot order is on file. No order, a
    // refunded one or a failed lookup gets the "we could not find it" line.
    const creditUsed = planProduct.creditsTowardSetup && !credit ? await hasUsedPilotCredit(client) : false;
    const tiers = allTiers.filter((t) => upgradeTo.includes(t.id) || t.cta.type === "contact");
    return (
      <UpgradeView
        from={planProduct}
        tiers={tiers}
        credit={credit}
        creditUsed={creditUsed}
        canBuy={canBuy}
        ownerEmail={client.primary_email}
        cancelled={params.checkout === "cancelled"}
      />
    );
  }

  if (client.status !== "lead") {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="Plans" subtitle="Your account already has a plan." />
        <Panel>
          <p className="text-sm text-ink-3">
            To change or add a plan, email {business.email} or call {business.phone.display} and we will set it up with you.
          </p>
          <Link href="/" className={btnSecondary + " mt-4"}>
            Back home
          </Link>
        </Panel>
      </div>
    );
  }

  const [tiers, product] = await Promise.all([getDisplayTiers(), getDisplayProduct(WEBLINE_ID)]);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Pick your plan"
        subtitle="Pay and your onboarding starts the same minute. Growth plans are month to month. Webline is one payment for the build, then monthly hosting and care."
      />

      {params.checkout === "cancelled" && <Notice kind="info">Checkout cancelled. No charge was made.</Notice>}
      {!canBuy && <Notice kind="info">Only account owners and admins can choose a plan. Ask {client.primary_email}.</Notice>}
      {PROMO.active && <Notice kind="ok">{PROMO.text}</Notice>}

      <div className="grid gap-6 lg:grid-cols-3">
        {tiers.map((tier) => {
          const custom = tier.monthlyAmount === null;
          return (
            <Panel
              key={tier.id}
              title={tier.name}
              action={tier.badge ? <Badge tone="gold">{tier.badge}</Badge> : undefined}
              className={tier.highlighted ? "ring-1 ring-gold/40" : undefined}
            >
              <p className="text-sm text-ink-3">{tier.blurb}</p>
              <div className="mt-5">
                {custom ? (
                  <p className="font-display text-3xl font-bold text-ink">Custom</p>
                ) : (
                  <p className="font-display text-3xl font-bold text-ink">
                    {formatMoney(tier.monthlyAmount as number, tier.currency, { code: true })}
                    <span className="text-sm font-medium text-ink-4"> /mo</span>
                  </p>
                )}
                <p className="mt-1 text-xs text-ink-4">
                  {custom
                    ? "scoped one-to-one"
                    : tier.setupAmount && tier.setupAmount > 0
                      ? `${formatMoney(tier.setupAmount, tier.currency, { code: true })} setup today, first monthly in ${PLAN_TRIAL_DAYS} days`
                      : "billed monthly"}
                </p>
              </div>
              {/* The bookings guarantee badge was removed in Tekmadev 3.5: the guarantee is
                  retired for new buyers. Do not bring a results promise back here. */}
              <ul className="mt-5 flex flex-col gap-2.5">
                {tier.features.slice(0, 6).map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-ink-2">
                    {f.endsWith("plus:") ? (
                      <span className="font-medium text-ink">{f}</span>
                    ) : (
                      <>
                        <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-gold/15">
                          <Check className="h-2.5 w-2.5 text-gold-deep" />
                        </span>
                        <span>{f}</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                {tier.cta.type === "checkout" ? (
                  canBuy ? (
                    <PortalForm action={startCheckoutAction}>
                      <input type="hidden" name="offer" value={tier.id} />
                      <SubmitButton className="w-full" pendingLabel="Opening secure checkout" variant={tier.highlighted ? "primary" : "secondary"}>
                        Choose {tier.name}
                      </SubmitButton>
                    </PortalForm>
                  ) : null
                ) : (
                  <a href={portal.kickoffCalUrl} target="_blank" rel="noopener" className={btnSecondary + " w-full"}>
                    {tier.cta.label}
                  </a>
                )}
              </div>
            </Panel>
          );
        })}
      </div>

      {product && (
        <Panel title={`${product.name}: just the website`} action={<Badge tone="neutral">Build + care</Badge>}>
          <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-start">
            <div>
              <p className="text-sm text-ink-3">{product.tagline}</p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {webline.stack.items.map((it) => (
                  <li key={it.title} className="flex items-start gap-2.5 text-sm text-ink-2">
                    <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-gold/15">
                      <Check className="h-2.5 w-2.5 text-gold-deep" />
                    </span>
                    {it.title}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-ink-4">
                {webline.guarantee.headline} Full details at{" "}
                <a href={`${business.url}${product.path}`} target="_blank" rel="noopener" className="text-ink underline-offset-2 hover:underline">
                  {business.domain}
                  {product.path}
                </a>
                .
              </p>
            </div>
            <div className="rounded-2xl border border-line-strong bg-bg p-5 lg:w-72">
              <p className="font-display text-3xl font-bold text-ink">{formatMoney(product.amount, product.currency, { code: true })}</p>
              <p className="mt-1 text-xs text-ink-4">One payment for the build.</p>
              {product.monthly && (
                <p className="mt-1 text-xs text-ink-4">
                  Then {formatMoney(product.monthly.amount, product.currency, { code: true })} a month for hosting and care, starting{" "}
                  {product.monthly.trialDays} days after you buy. Webline Care is required for as long as we host your site. It is month to
                  month. If you cancel, we move the site to hosting in your name when you ask.
                </p>
              )}
              <div className="mt-4">
                {canBuy ? (
                  product.purchasable ? (
                    <PortalForm action={startCheckoutAction}>
                      <input type="hidden" name="offer" value={product.id} />
                      <SubmitButton className="w-full" pendingLabel="Opening secure checkout">
                        Get {product.name}
                      </SubmitButton>
                    </PortalForm>
                  ) : (
                    <a href={portal.kickoffCalUrl} target="_blank" rel="noopener" className={btnPrimary + " w-full"}>
                      Book a call
                    </a>
                  )
                ) : null}
              </div>
            </div>
          </div>
        </Panel>
      )}

      <p className="text-xs text-ink-4">
        Checkout is handled by Stripe. Growth plans: a short qualification call confirms fit before kickoff. Prices in {tiers[0]?.currency ?? "CAD"}, taxes added where applicable.
      </p>
    </div>
  );
}

const money = (cents: number, currency: string) => formatMoney(cents, currency, { code: true });

/**
 * Plans for a client whose plan moves up from the portal (the Pilot). Only
 * the tiers the plan upgrades to can be bought here; Scale is a call. The
 * credit shown is the one the checkout applies: the Pilot's pre-tax net,
 * capped at each tier's Build & Install (pilotCreditCents), usable once.
 */
function UpgradeView({
  from,
  tiers,
  credit,
  creditUsed,
  canBuy,
  ownerEmail,
  cancelled,
}: {
  from: ProductMeta;
  tiers: DisplayTier[];
  credit: CreditablePilotOrder | null;
  creditUsed: boolean;
  canBuy: boolean;
  ownerEmail: string;
  cancelled: boolean;
}) {
  const upgrades = tiers.filter((t) => t.cta.type === "checkout");
  const contact = tiers.filter((t) => t.cta.type === "contact");
  const creditCurrency = (credit?.order.currency || "CAD").toUpperCase();

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Move to Convert or Grow"
        subtitle={`Pay here and your ${from.name} checklist closes and your new one opens the same minute. Both plans are month to month.`}
      />

      {cancelled && <Notice kind="info">Checkout cancelled. No charge was made.</Notice>}
      {credit ? (
        <Notice kind="ok">
          What you paid for your {from.name}, <span className="font-semibold tabular-nums">{money(credit.netPaidCents, creditCurrency)}</span>,
          comes off the {INSTALL_NAME} at checkout. It can be used once.
        </Notice>
      ) : creditUsed ? (
        <Notice kind="info">
          Your {from.name} credit has already been used, so the full {INSTALL_NAME} applies. Questions? Email{" "}
          <a href={`mailto:${business.email}`} className="font-medium underline underline-offset-2 hover:text-gold-deep">
            {business.email}
          </a>
          .
        </Notice>
      ) : from.creditsTowardSetup ? (
        <Notice kind="info">
          We could not find a {from.name} payment to credit on this account. Email{" "}
          <a href={`mailto:${business.email}`} className="font-medium underline underline-offset-2 hover:text-gold-deep">
            {business.email}
          </a>{" "}
          and we apply it by hand.
        </Notice>
      ) : null}
      {!canBuy && <Notice kind="info">Only account owners and admins can choose a plan. Ask {ownerEmail}.</Notice>}

      <div className="grid gap-6 lg:grid-cols-2">
        {upgrades.map((tier) => (
          <UpgradeCard key={tier.id} tier={tier} from={from} credit={credit} canBuy={canBuy} />
        ))}
      </div>

      {contact.map((tier) => (
        <Panel key={tier.id}>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div className="min-w-0">
              <h2 className="font-display text-xl font-bold text-ink text-balance">{tier.name}</h2>
              <p className="mt-1 max-w-prose text-base text-ink-2 text-pretty">
                <span className="font-medium text-ink">{tier.promise}</span> {tier.blurb}
              </p>
            </div>
            <a href={portal.kickoffCalUrl} target="_blank" rel="noopener" className={btnSecondary + " w-full shrink-0 sm:w-auto"}>
              Book a call
            </a>
          </div>
        </Panel>
      ))}

      {/* No processor named here (Tekmadev 3.5 voice rule: no vendor in client-facing copy). */}
      <p className="text-sm text-ink-3">Checkout opens on a secure payment page. Prices are in CAD.</p>
    </div>
  );
}

function UpgradeCard({
  tier,
  from,
  credit,
  canBuy,
}: {
  tier: DisplayTier;
  from: ProductMeta;
  credit: CreditablePilotOrder | null;
  canBuy: boolean;
}) {
  const priced = tier.monthlyAmount !== null;
  const setup = tier.setupAmount ?? 0;
  // The same rule the checkout uses, so the page never promises more than Stripe takes off.
  const applied = credit && setup > 0 ? pilotCreditCents(credit.order, setup) : 0;
  const due = setup - applied;

  return (
    <Panel className={tier.highlighted ? "flex flex-col ring-1 ring-gold/40" : "flex flex-col"}>
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-ink text-balance">{tier.name}</h2>
        {tier.badge && <Badge tone="gold">{tier.badge}</Badge>}
      </div>
      <p className="mt-1 text-base font-medium text-ink text-pretty">{tier.promise}</p>

      {priced ? (
        <>
          <p className="mt-5 flex flex-wrap items-baseline gap-x-1.5">
            <span className="font-display text-3xl font-bold text-ink tabular-nums">{money(tier.monthlyAmount as number, tier.currency)}</span>
            <span className="text-base text-ink-3">/mo</span>
          </p>
          <p className="mt-2 text-base text-ink-2 text-pretty">
            {setup <= 0 ? (
              `No ${INSTALL_NAME} fee. The monthly starts ${PLAN_TRIAL_DAYS} days later, plus tax where it applies.`
            ) : applied > 0 ? (
              <>
                <span className="tabular-nums">{money(setup, tier.currency)}</span> {INSTALL_NAME}, less your{" "}
                <span className="tabular-nums">{money(applied, tier.currency)}</span> {from.name} credit:{" "}
                <strong className="font-semibold text-ink tabular-nums">{money(due, tier.currency)} today</strong>, plus tax where it
                applies. The monthly starts {PLAN_TRIAL_DAYS} days later.
              </>
            ) : (
              <>
                <strong className="font-semibold text-ink tabular-nums">
                  {money(setup, tier.currency)} {INSTALL_NAME} today
                </strong>
                , plus tax where it applies. The monthly starts {PLAN_TRIAL_DAYS} days later.
              </>
            )}
          </p>
        </>
      ) : (
        <p className="mt-5 text-base text-ink-2">Priced on a call.</p>
      )}

      <ul className="mt-5 flex flex-col gap-2.5 border-t border-line pt-5">
        {tier.features.slice(0, 6).map((f) =>
          f.endsWith("plus:") ? (
            <li key={f} className="text-base font-medium text-ink">
              {f}
            </li>
          ) : (
            <li key={f} className="flex items-start gap-2.5 text-base text-ink-2">
              <Check aria-hidden className="mt-1 h-4 w-4 shrink-0 text-gold-deep" />
              <span>{f}</span>
            </li>
          ),
        )}
      </ul>

      <div className="mt-auto pt-6">
        {!priced ? (
          <a href={portal.kickoffCalUrl} target="_blank" rel="noopener" className={btnSecondary + " w-full"}>
            Book a call
          </a>
        ) : canBuy ? (
          <PortalForm action={startCheckoutAction}>
            <input type="hidden" name="offer" value={tier.id} />
            <SubmitButton className="w-full" pendingLabel="Opening secure checkout" variant={tier.highlighted ? "primary" : "secondary"}>
              Choose {tier.name}
            </SubmitButton>
          </PortalForm>
        ) : null}
      </div>
    </Panel>
  );
}
