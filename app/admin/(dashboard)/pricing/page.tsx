import { adminCan, requireAdminCapability } from "@/lib/admin";
import { getAllPlans, type PlanFull } from "@/lib/pricing-data";
import type { ProductRow } from "@/lib/products-data";
import { getSupabaseAdmin } from "@/lib/supabase";
import { readProducts } from "@/lib/admin-api/pricing/view";
import { getProductMeta, productMeta, type ProductMeta, type ShippingCountry } from "@/config/products";
import { PageHeader, Panel, Notice } from "@/components/admin/ui";
import { SalesTaxPanel } from "@/components/admin/SalesTaxPanel";
import { updatePlanAction, updateProductAction } from "./actions";
import { PendingSubmit } from "@/components/PendingSubmit";

export const dynamic = "force-dynamic";

const NOTICES: Record<string, { kind: "ok" | "err"; text: string }> = {
  "1": { kind: "ok", text: "Saved. The site and Stripe are updated." },
  tax_on: { kind: "ok", text: "Sales tax is on. New checkouts add GST/HST from now." },
  tax_off: { kind: "ok", text: "Sales tax is off. New checkouts add no tax." },
  input: { kind: "err", text: "Enter valid, non-negative numbers." },
  compare_at: { kind: "err", text: "The compare-at price must be higher than the one-time amount." },
  notfound: { kind: "err", text: "Plan or product not found." },
  config: { kind: "err", text: "Supabase is not configured." },
  stripe: {
    kind: "err",
    text: "Stripe did not accept a new price, so that price was not saved. Anything else on the form was saved. Try again in a moment.",
  },
  db: { kind: "err", text: "Could not save to the database." },
};

const MIGRATION = "supabase/migrations/20261127000002_phase2_offers.sql";

const COUNTRY: Record<ShippingCountry, string> = { CA: "Canada", US: "the United States" };

const field =
  "min-h-11 w-full rounded-xl border border-line-strong bg-bg px-3 py-2 text-base tabular-nums text-ink outline-none transition-colors focus-visible:border-gold focus-visible:ring-2 focus-visible:ring-gold/30 disabled:cursor-not-allowed disabled:text-ink-3";
const fieldLabel = "flex flex-col gap-1.5 text-sm font-medium text-ink-2";
const saveButton =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 text-sm font-medium text-bg transition-colors hover:bg-ink-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:opacity-60";
const inlineLink = "text-ink-2 underline decoration-line-strong underline-offset-2 transition-colors hover:text-ink hover:decoration-ink";

type ProductsRead = { ok: true; rows: Map<string, ProductRow> } | { ok: false; reason: "config" | "db" };

/** Every products row that has metadata, by id. A failed read is an error, never "nothing seeded yet". */
async function loadProducts(): Promise<ProductsRead> {
  const db = getSupabaseAdmin();
  if (!db) return { ok: false, reason: "config" };
  try {
    const rows = await readProducts(db);
    return { ok: true, rows: new Map(rows.map((r) => [r.id, r])) };
  } catch {
    return { ok: false, reason: "db" };
  }
}

export default async function PricingAdmin({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; e?: string; p?: string }>;
}) {
  const ctx = await requireAdminCapability("pricing.view");
  // Staff see the prices and the tax status; changing them needs pricing.write.
  const canEdit = adminCan(ctx, "pricing.write");
  const [plans, products] = await Promise.all([getAllPlans(), loadProducts()]);
  const { ok, e, p } = await searchParams;
  const notice = ok ? (NOTICES[ok] ?? NOTICES["1"]) : e ? NOTICES[e] : null;
  // A product save comes back with ?p=<id>#product-<id>: the notice names the product at the top
  // and repeats on that card, next to its fields, where the anchor lands.
  const noticeFor = p && getProductMeta(p) && products.ok && products.rows.has(p) ? p : null;

  return (
    <div className="flex max-w-3xl flex-col gap-8">
      <PageHeader
        title="Pricing"
        subtitle={
          canEdit
            ? "Edit a price and save. The site updates instantly and Stripe stays in sync."
            : "Current prices and products. View only for your role."
        }
      />

      {notice && (
        <div role={notice.kind === "err" ? "alert" : "status"}>
          <Notice kind={notice.kind}>
            {noticeFor ? `${getProductMeta(noticeFor)?.name}: ${notice.text}` : notice.text}
          </Notice>
        </div>
      )}

      <SalesTaxPanel canEdit={canEdit} />

      {canEdit && (
        <p className="text-sm leading-relaxed text-ink-3">
          Saving creates a new Stripe price and archives the old one (Stripe prices are immutable). Existing
          subscribers keep their current price; only new checkouts use the new amount.
        </p>
      )}

      <div className="flex flex-col gap-5">
        {plans.length === 0 && <Notice kind="err">No plans found. Check the Supabase env.</Notice>}
        {plans.map((plan) => (
          <PlanForm key={plan.id} plan={plan} canEdit={canEdit} />
        ))}
      </div>

      <section aria-labelledby="products-heading" className="mt-4 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <h2 id="products-heading" className="font-display text-lg font-bold text-balance text-ink">
            Products
          </h2>
          <p className="max-w-prose text-base leading-relaxed text-pretty text-ink-3">
            Every product the site sells, in the order the site lists them. Prices are in CAD. Saving a new amount
            creates a new Stripe price, points the site at it, and only then archives the old one. Existing subscribers
            keep their current price.
          </p>
        </div>

        {!products.ok ? (
          <div role="alert">
            <Notice kind="err">
              {products.reason === "config"
                ? "Supabase is not configured, so the products cannot be shown."
                : "Could not read the products from the database. Nothing was changed. Refresh the page to try again."}
            </Notice>
          </div>
        ) : (
          productMeta.map((meta) => {
            const row = products.rows.get(meta.id);
            const cardNotice = noticeFor === meta.id ? notice : null;
            return row ? (
              <ProductForm key={meta.id} meta={meta} product={row} canEdit={canEdit} notice={cardNotice} />
            ) : (
              <MissingProduct key={meta.id} meta={meta} />
            );
          })
        )}
      </section>
    </div>
  );
}

/** "One-time", "Care level for Webline", "Shipped". */
function kindLabel(meta: ProductMeta): string {
  if (meta.kind === "care_level") return `Care level for ${getProductMeta(meta.parent)?.name ?? "another product"}`;
  if (meta.kind === "physical") return "Shipped";
  return "One-time";
}

function activeLabel(meta: ProductMeta): string {
  if (meta.kind === "care_level") {
    const standard = getProductMeta(meta.parent)?.care?.name ?? "the standard care plan";
    return `Offered at the care step (uncheck to offer only ${standard})`;
  }
  if (meta.kind === "physical") return "Purchasable (uncheck to pause sales)";
  return "Purchasable (uncheck to pause sales; the page shows a Book a call button instead)";
}

/** The card frame every product shares: name and kind on the left, Stripe status on the right. */
function ProductCard({
  meta,
  title,
  status,
  children,
}: {
  meta: ProductMeta;
  title: string;
  status?: React.ReactNode;
  children: React.ReactNode;
}) {
  const headingId = `product-${meta.id}-title`;
  return (
    <section
      id={`product-${meta.id}`}
      aria-labelledby={headingId}
      className="scroll-mt-6 rounded-2xl border border-line-strong bg-surface p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h3 id={headingId} className="text-base font-semibold text-balance text-ink">
            {title}
          </h3>
          <span className="rounded-full border border-line-strong px-2.5 py-0.5 text-xs font-medium text-ink-3">
            {kindLabel(meta)}
          </span>
        </div>
        {status && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium">{status}</div>}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** A product in config whose row the Phase 2 migration has not seeded yet. Nothing to edit until it has. */
function MissingProduct({ meta }: { meta: ProductMeta }) {
  return (
    <ProductCard meta={meta} title={meta.name}>
      <p className="text-sm leading-relaxed text-ink-3">{meta.tagline}</p>
      <p className="mt-3 text-sm leading-relaxed text-ink-2">
        Not in the database yet. The owner applies{" "}
        <code className="font-mono text-[0.8125rem] wrap-anywhere text-ink">{MIGRATION}</code>, then this card becomes
        editable.
      </p>
    </ProductCard>
  );
}

function ProductForm({
  meta,
  product,
  canEdit,
  notice,
}: {
  meta: ProductMeta;
  product: ProductRow;
  canEdit: boolean;
  notice: { kind: "ok" | "err"; text: string } | null;
}) {
  const currency = (product.currency || meta.currency).toUpperCase();
  const care = meta.care;
  const name = product.name || meta.name;
  const synced = Boolean(product.stripe_price_id) && (!care || Boolean(product.stripe_monthly_price_id));
  const id = (key: string) => `${meta.id}-${key}`;

  return (
    <ProductCard
      meta={meta}
      title={name}
      status={
        <>
          {!product.active && <span className="text-ink-2">Paused</span>}
          <span className={synced ? "text-ink-3" : "text-signal"}>{synced ? "Live in Stripe" : "Not yet in Stripe"}</span>
        </>
      }
    >
      {notice && (
        <div className="mb-4">
          <Notice kind={notice.kind}>{notice.text}</Notice>
        </div>
      )}
      <p className="text-sm leading-relaxed text-ink-3">{meta.tagline}</p>

      <form action={updateProductAction} className="mt-5">
        <input type="hidden" name="product" value={meta.id} />
        {/* View only: the same fields, disabled, and no save. */}
        <fieldset disabled={!canEdit}>
          <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <label className={fieldLabel}>
              {meta.amountLabel} ({currency})
              <input
                name="amount"
                type="number"
                min="0"
                step="1"
                required
                defaultValue={(product.amount ?? 0) / 100}
                className={field}
              />
            </label>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={id("compare_at")} className="text-sm font-medium text-ink-2">
                Compare-at price ({currency}, optional)
              </label>
              <input
                id={id("compare_at")}
                name="compare_at"
                type="number"
                min="0"
                step="1"
                aria-describedby={id("compare_at_help")}
                defaultValue={product.compare_at_amount != null ? product.compare_at_amount / 100 : ""}
                className={field}
              />
              <p id={id("compare_at_help")} className="text-sm text-ink-3">
                Not shown on the site today. Leave it empty.
              </p>
            </div>
          </div>

          {meta.kind === "physical" && meta.quantity && (
            <p className="mt-4 text-sm leading-relaxed text-ink-3">
              Buyers choose {meta.quantity.min} to {meta.quantity.max} at checkout and enter their business name and
              Google review link. Ships to {(meta.shipping?.countries ?? []).map((c) => COUNTRY[c]).join(" and ")}. No
              shipping is charged.
            </p>
          )}

          {care && (
            <div className="mt-5 border-t border-line pt-5">
              {/* A care level sells a plan of its own name; say what the block is instead of repeating the title. */}
              <h4 className="text-sm font-semibold text-ink">{care.name === name ? "Monthly plan" : care.name}</h4>
              <p className="mt-1 max-w-prose text-sm leading-relaxed text-ink-3">{care.adminNote}</p>
              <div className="mt-4 grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                <label className={fieldLabel}>
                  Monthly ({currency})
                  <input
                    name="monthly"
                    type="number"
                    min="1"
                    step="1"
                    required
                    defaultValue={product.monthly_amount != null ? product.monthly_amount / 100 : care.defaultMonthlyAmount / 100}
                    className={field}
                  />
                </label>
                <label className={fieldLabel}>
                  First charge after (days)
                  <input
                    name="trial_days"
                    type="number"
                    min="1"
                    max="365"
                    step="1"
                    required
                    defaultValue={product.monthly_trial_days ?? care.defaultTrialDays}
                    className={field}
                  />
                </label>
              </div>
            </div>
          )}

          <label className="mt-5 flex min-h-11 cursor-pointer items-start gap-3 py-2.5 text-sm text-ink-2">
            <input
              type="checkbox"
              name="active"
              defaultChecked={product.active}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-gold)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            />
            <span>{activeLabel(meta)}</span>
          </label>
          <p className="text-sm text-ink-3">
            {meta.kind === "care_level" ? "Offered in the client portal care step, and named on " : "Public page: "}
            <a href={meta.path} className={inlineLink}>
              {meta.path}
            </a>
          </p>
        </fieldset>
        {canEdit && <PendingSubmit className={`mt-5 ${saveButton}`}>Save {name}</PendingSubmit>}
      </form>
    </ProductCard>
  );
}

function PlanForm({ plan, canEdit }: { plan: PlanFull; canEdit: boolean }) {
  const currency = (plan.currency || "cad").toUpperCase();
  const synced = Boolean(plan.stripe_monthly_price_id);

  return (
    <Panel
      title={plan.name}
      action={
        <span className={"text-xs font-medium " + (synced ? "text-ink-3" : "text-signal")}>
          {synced ? "Live in Stripe" : "Not yet in Stripe"}
        </span>
      }
    >
      <form action={updatePlanAction}>
        <input type="hidden" name="tier" value={plan.id} />
        <fieldset disabled={!canEdit}>
          <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
            <label className={fieldLabel}>
              Monthly ({currency})
              <input
                name="monthly"
                type="number"
                min="0"
                step="1"
                defaultValue={(plan.monthly_amount ?? 0) / 100}
                className={field}
              />
            </label>
            <label className={fieldLabel}>
              Setup fee ({currency})
              <input
                name="setup"
                type="number"
                min="0"
                step="1"
                defaultValue={(plan.setup_amount ?? 0) / 100}
                className={field}
              />
            </label>
          </div>
        </fieldset>
        {canEdit && <PendingSubmit className={`mt-5 ${saveButton}`}>Save {plan.name}</PendingSubmit>}
      </form>
    </Panel>
  );
}
