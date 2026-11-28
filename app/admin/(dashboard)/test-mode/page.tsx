import { adminCan, requireAdminCapability } from "@/lib/admin";
import { business } from "@/config/site";
import { getProductMeta, offerName } from "@/config/products";
import { testModeSwitchedOn } from "@/lib/test-mode";
import { getTestModeStatus, listTestOrders, type TestModeStatus } from "@/lib/test-mode-data";
import { PageHeader, Panel, DataTable, Badge, Notice, fmtDateTime, fmtMoney, txt } from "@/components/admin/ui";
import { CheckoutButton } from "@/components/webline/CheckoutButton";
import { purgeTestDataAction, setupTestCatalogAction, switchTestModeAction } from "./actions";
import { PendingSubmit } from "@/components/PendingSubmit";

export const dynamic = "force-dynamic";

const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";
const primary = `inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 text-sm font-medium text-bg transition-colors hover:bg-ink-2 disabled:opacity-60 ${focusRing}`;
const secondary = `inline-flex min-h-11 items-center justify-center rounded-full border border-line-strong px-5 text-sm font-medium text-ink transition-colors hover:border-ink/40 disabled:opacity-60 ${focusRing}`;

const ERRORS: Record<string, string> = {
  keys: "Test mode is not configured yet. Add STRIPE_TEST_SECRET_KEY and STRIPE_TEST_WEBHOOK_SECRET in Vercel, then redeploy.",
  catalog: "Set up the test catalog first, so there is something to buy in the sandbox.",
  confirm: "Tick the box to confirm before deleting test data.",
  stripe: "Stripe refused that. The message is below.",
};

const NOT_IN_DB = "Not in the database yet";

type CatalogRow = TestModeStatus["products"][number];

function Step({ done, children }: { done: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3 py-3">
      <Badge tone={done ? "ok" : "neutral"}>{done ? "Done" : "To do"}</Badge>
      <span className="min-w-0 text-sm leading-relaxed text-ink-2">{children}</span>
    </li>
  );
}

/** Ready to buy in the sandbox: the row exists and its test price is built. */
const ready = (row: CatalogRow | undefined) => Boolean(row?.inDatabase && row.oneTimeReady && (!row.monthlyNeeded || row.monthlyReady));

/**
 * One line per product in "Rehearse a purchase": what it is, then how to buy it
 * in the sandbox, or why it cannot be bought yet.
 */
function RehearseRow({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <li className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <span className="text-sm font-medium text-ink">{name}</span>
      <div className="text-sm leading-relaxed text-ink-3 sm:max-w-sm sm:text-right">{children}</div>
    </li>
  );
}

function Rehearse({ products }: { products: CatalogRow[] }) {
  const row = (id: string) => products.find((p) => p.id === id);
  const webline = row("webline");
  const plus = row("webline_plus");
  const pilot = row("pilot");
  const magnet = row("review_magnet");

  return (
    <div className="mt-6 border-t border-line pt-5">
      <h3 className="text-sm font-semibold text-ink">Rehearse a purchase</h3>
      <ul className="mt-1 divide-y divide-line">
        <RehearseRow name="Webline">
          {ready(webline) ? (
            <a href="/webline" className={secondary}>
              Buy Webline
            </a>
          ) : (
            unavailableReason(webline)
          )}
        </RehearseRow>
        <RehearseRow name="Webline Plus">
          {plus?.inDatabase
            ? "Buy Webline first, then pick Webline Plus on the Billing page of that test client's portal."
            : NOT_IN_DB}
        </RehearseRow>
        <RehearseRow name="Pilot">
          {ready(pilot) ? (
            <a href="/start" className={secondary}>
              Buy the Pilot
            </a>
          ) : (
            unavailableReason(pilot)
          )}
        </RehearseRow>
        <RehearseRow name="Review Magnet">
          {ready(magnet) ? (
            <CheckoutButton productId="review_magnet" purchasable location="admin_test_mode" variant="outline" size="sm" className="min-h-11">
              Buy a Review Magnet
            </CheckoutButton>
          ) : (
            unavailableReason(magnet)
          )}
        </RehearseRow>
      </ul>
      <p className="mt-3 text-sm leading-relaxed text-ink-3">
        Convert and Grow cannot be bought in the sandbox yet, so a Pilot credit cannot be rehearsed here.
      </p>
    </div>
  );
}

/** Why a product cannot be bought in the sandbox right now. */
function unavailableReason(row: CatalogRow | undefined): string {
  return row?.inDatabase ? "Rebuild the test catalog first, so it has a sandbox price." : NOT_IN_DB;
}

/**
 * Rehearse a real purchase on the real site without moving money (testmode.view to look, testmode.write to act).
 * Nothing here can affect a real customer: see lib/stripe-mode.ts for the rules. The purchase links only show
 * while test mode is on in this browser, because only then does checkout use the sandbox.
 */
export default async function TestModePage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; e?: string; m?: string; n?: string; c?: string; o?: string; s?: string; l?: string }>;
}) {
  const ctx = await requireAdminCapability("testmode.view");
  const canWrite = adminCan(ctx, "testmode.write");
  const [p, status, on, orders] = await Promise.all([searchParams, getTestModeStatus(), testModeSwitchedOn(), listTestOrders()]);
  const active = on && status.configured && status.catalogReady;
  // Stripe must call the www host (the bare domain redirects, and Stripe does not follow redirects).
  const webhookUrl = `${business.url.replace(/^https:\/\/(?!www\.)/, "https://www.")}/api/webhooks/stripe`;
  const notSeeded = status.products.filter((prod) => !prod.inDatabase).map((prod) => prod.name);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Test mode"
        subtitle="Buy any product on the live site with a Stripe test card and walk the whole onboarding. No money moves, and nothing here reaches a real customer."
      />

      <div role="status" className="flex flex-col gap-3 empty:hidden">
        {p.ok === "on" && <Notice kind="ok">Test mode is on in this browser for two hours. Use the links below to buy.</Notice>}
        {p.ok === "off" && <Notice kind="ok">Test mode is off. Checkout in this browser is live again.</Notice>}
        {p.ok === "catalog" && (
          <Notice kind="ok">
            Test catalog is ready
            {p.n && p.n !== "0" ? ` (${p.n} item${p.n === "1" ? "" : "s"} created in the sandbox)` : ", nothing needed rebuilding"}.
            {notSeeded.length > 0 && ` Skipped, not in the database yet: ${notSeeded.join(", ")}.`}
          </Notice>
        )}
        {p.ok === "purged" && (
          <Notice kind="ok">
            Deleted {p.c ?? 0} test account{p.c === "1" ? "" : "s"}, {p.o ?? 0} order{p.o === "1" ? "" : "s"}, {p.s ?? 0} subscription{p.s === "1" ? "" : "s"} and {p.l ?? 0} login{p.l === "1" ? "" : "s"}.
          </Notice>
        )}
      </div>
      {(p.e || status.keyIsLive) && (
        <div role="alert" className="flex flex-col gap-3">
          {p.e && (
            <Notice kind="err">
              {ERRORS[p.e] ?? "Something went wrong."}
              {p.m ? ` ${p.m}` : ""}
            </Notice>
          )}
          {status.keyIsLive && (
            <Notice kind="err">
              STRIPE_TEST_SECRET_KEY contains a LIVE key. Test mode is disabled until it holds a sandbox key (it starts with sk_test_).
            </Notice>
          )}
        </div>
      )}

      <Panel title={active ? "Test mode is ON in this browser" : "Test mode is off"}>
        <p className="max-w-prose text-base leading-relaxed text-ink-2">
          {active
            ? "Checkout in this browser now uses the Stripe sandbox. Every other visitor, and every other browser, still pays for real. It switches itself off after two hours."
            : "Checkout is live for everyone, including you. Switching it on affects only this browser, only while you are signed in as an admin."}
        </p>
        {canWrite && (
          <form action={switchTestModeAction} className="mt-5">
            <input type="hidden" name="on" value={active ? "0" : "1"} />
            <PendingSubmit className={active ? secondary : primary}>{active ? "Switch test mode off" : "Switch test mode on"}</PendingSubmit>
          </form>
        )}
        {active && (
          <>
            <Rehearse products={status.products} />
            <dl className="mt-6 grid gap-5 border-t border-line pt-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-medium text-ink-2">Test card</dt>
                <dd className="mt-1 font-mono tabular-nums text-ink">4242 4242 4242 4242</dd>
                <dd className="mt-0.5 text-ink-3">Any future expiry, any CVC, any postal code.</dd>
              </div>
              <div>
                <dt className="font-medium text-ink-2">Use a fresh email</dt>
                <dd className="mt-1 font-mono text-ink">you+test1@gmail.com</dd>
                <dd className="mt-0.5 text-ink-3">It lands in your normal inbox. Never a real client&apos;s address, and not your admin login.</dd>
              </div>
            </dl>
          </>
        )}
      </Panel>

      <Panel title="Setup">
        <ol className="divide-y divide-line">
          <Step done={status.keyPresent && !status.keyIsLive}>
            In Stripe, open the account picker and create a <strong>sandbox</strong> for this site. Copy its secret key into Vercel as{" "}
            <code className="font-mono wrap-anywhere text-ink">STRIPE_TEST_SECRET_KEY</code>.
          </Step>
          <Step done={status.webhookSecretPresent}>
            Inside that sandbox, add a webhook endpoint for <code className="font-mono wrap-anywhere text-ink">{webhookUrl}</code> with the same events as your live one. Copy its signing secret into Vercel as{" "}
            <code className="font-mono wrap-anywhere text-ink">STRIPE_TEST_WEBHOOK_SECRET</code>, then redeploy.
          </Step>
          <Step done={status.catalogReady}>
            Build the test catalog: every product and care plan, at today&apos;s prices, inside the sandbox.
          </Step>
        </ol>
        {canWrite && (
          <form action={setupTestCatalogAction} className="mt-5">
            <PendingSubmit className={status.catalogReady ? secondary : primary} disabled={!status.configured}>
              {status.catalogReady ? "Rebuild test catalog" : "Set up test catalog"}
            </PendingSubmit>
            <p className="mt-3 text-sm leading-relaxed text-ink-3">
              {status.configured
                ? "Run it again after changing a price in Pricing, or after clearing the sandbox's data in Stripe. It only rebuilds what no longer matches."
                : "Available once the sandbox key and its webhook secret are in Vercel."}
            </p>
          </form>
        )}
        <ul className="mt-5 divide-y divide-line border-t border-line" aria-label="Test catalog">
          {status.products.map((prod) => (
            <li key={prod.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-3">
              <span className="text-sm font-medium text-ink">{prod.name}</span>
              {prod.inDatabase ? (
                <span className="flex flex-wrap items-center gap-2">
                  <Badge tone={prod.oneTimeReady ? "ok" : "neutral"}>{prod.oneTimeReady ? "price ready" : "no price"}</Badge>
                  {prod.monthlyNeeded && (
                    <Badge tone={prod.monthlyReady ? "ok" : "neutral"}>{prod.monthlyReady ? "care plan ready" : "no care plan"}</Badge>
                  )}
                </span>
              ) : (
                <span className="text-sm text-ink-3">{NOT_IN_DB}</span>
              )}
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Test purchases">
        <DataTable
          head={["When", "Email", "Business", "Product", "Status", "Amount"]}
          rows={orders.map((o) => [
            fmtDateTime(o.created_at),
            txt(o.email),
            txt(o.business_name),
            getProductMeta(o.product_id)?.name ?? offerName(o.product_id) ?? "-",
            txt(o.status),
            <span key="amount" className="tabular-nums">
              {fmtMoney(o.amount_total, o.currency)}
            </span>,
          ])}
          empty="No test purchases yet. They never appear in Subscriptions or in any total."
        />
        <p className="mt-4 text-sm leading-relaxed text-ink-3">
          Test accounts show in Clients with a Test badge, so you can see the admin side of the onboarding too.
        </p>
      </Panel>

      <Panel title="Clean up">
        <p className="max-w-prose text-base leading-relaxed text-ink-2">
          {status.counts.clients} test account{status.counts.clients === 1 ? "" : "s"}, {status.counts.orders} test order{status.counts.orders === 1 ? "" : "s"},{" "}
          {status.counts.subscriptions} test subscription{status.counts.subscriptions === 1 ? "" : "s"}. Deleting removes them and everything attached: checklist, agreement, uploads,
          notifications, and the login, if it is on no real account. Real clients are never touched. Stripe&apos;s own sandbox data stays; clear it in Stripe if you want.
        </p>
        {canWrite && (
          <form action={purgeTestDataAction} className="mt-5 flex flex-wrap items-center gap-4">
            <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink-2">
              <input type="checkbox" name="confirm" className={`h-4 w-4 accent-[var(--color-gold)] ${focusRing}`} />
              Delete all test data
            </label>
            <PendingSubmit className={secondary}>Delete</PendingSubmit>
          </form>
        )}
      </Panel>
    </div>
  );
}
