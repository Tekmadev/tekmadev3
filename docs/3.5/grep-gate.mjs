#!/usr/bin/env node
/**
 * Tekmadev 3.5 grep gate (master prompt, section 10).
 *
 * None of the phrases below may appear in user-facing text, metadata, JSON-LD,
 * llms.txt, emails or current docs. Run from the repo root:
 *
 *   node docs/3.5/grep-gate.mjs            hard gate, exits 1 on any hit
 *   node docs/3.5/grep-gate.mjs --review   also lists every use of "agency" and
 *                                          every vendor name, for a human read
 *   node docs/3.5/grep-gate.mjs --quiet    one line per check, no hit lines
 *   node docs/3.5/grep-gate.mjs --self-test
 *                                          runs the KeyFoby rule (below) on
 *                                          built-in good and bad samples only
 *
 * It needs only Node and git. It reads every file git tracks, plus new files
 * that are not ignored, so a claim cannot hide in a file that is not committed
 * yet.
 *
 * What is exempt, and why:
 *
 *   supabase/migrations/           applied migrations are history, never edited
 *   TEKMADEV_3_5_MASTER_PROMPT.md  the spec itself, which defines this list
 *   docs/3.5/                      the release's own working docs (plan, owner
 *                                  checklist, changelog). They describe the
 *                                  removals, so they have to name what was removed
 *   package-lock.json, build output, images and other binary files
 *
 *   LEDGER (below)                 files that record how a PAST order was paid.
 *                                  An order paid through a pay-later provider
 *                                  before 3.5 still has to say so in the books.
 *                                  Only the three provider names are allowed
 *                                  there, and only there.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const args = new Set(process.argv.slice(2));
const REVIEW = args.has("--review");
const QUIET = args.has("--quiet");

const EXEMPT_PREFIXES = ["supabase/migrations/", "docs/3.5/", "node_modules/", ".next/", ".git/"];
const EXEMPT_FILES = new Set(["TEKMADEV_3_5_MASTER_PROMPT.md", "package-lock.json", "tsconfig.tsbuildinfo"]);
const BINARY_EXT = /\.(png|jpe?g|webp|gif|avif|ico|svg|mp4|mov|webm|woff2?|ttf|otf|pdf|zip|apk)$/i;

/**
 * The admin's payment ledger. Keep this list short and keep the reason true:
 * every entry is a place that names the method a past order was paid with, and
 * none of it is ever shown to a buyer.
 */
const LEDGER = new Set([
  // paymentMethodLabel(): decodes orders.payment_method_type for the admin
  // Subscriptions list, the order notification and the client's own Billing row.
  "lib/orders-data.ts",
  // Admin app API: PAYMENT_METHODS and paidWith() map stored Stripe types for
  // past orders; the values are part of the Android app's schema.
  "lib/admin-api/billing/index.ts",
  // Admin app API: billingPaymentMethods labels for filtering past orders by method.
  "lib/admin-api/meta/billing.ts",
]);

/** [label, pattern, options]. Patterns run per line. `ledgerOk` skips the ledger files. */
const CHECKS = [
  ["Aggregate stats that cannot be documented"],
  ["40+", /40\+/i],
  ["forty-plus", /forty[- ]plus/i],
  ["94%", /(?<![\d.])94 ?%/],
  ["3.2x lift", /(?<![\d.])3\.2(?![\d.])/],
  ["11 seconds", /(?<![\d.])11[- ]seconds?|(?<![\d.\w])11s\b/i],
  ["more than 40", /more than (40|forty)\b/i],
  ["percent spellings", /\b(94|480|288|1,?100) percent\b/i],

  ["Positioning that was retired"],
  ["performance-based", /performance[- ]based/i],
  ["30-in-60", /30[- ]in[- ]60/i],
  ["fee at risk", /fee at risk/i],
  ["Carpet Masters", /carpet masters/i],

  ["The retired guarantee"],
  ["30 bookings", /30 bookings/i],
  ["30 booked", /30 booked/i],
  ["30 qualified", /30 qualified/i],
  // Also catches the HTML entity spellings used in JSX (don&apos;t, don&#39;t, don&rsquo;t).
  ["or you don't pay", /or you don(.|&apos;|&#39;|&rsquo;)?t pay/i],
  ["zero risk", /zero[- ]risk/i],
  ["No retainer until", /no retainer until/i],

  ["Claims that were not true"],
  ["10x", /(?<![\w.])10 ?[x×](?!\w)/i],
  ["own the stack", /owns? the stack/i],
  ["1,100%", /1,?100 ?%/],
  ["480%", /(?<![\d.])480 ?%/],
  ["288%", /(?<![\d.])288 ?%/],
  ["9 to 52", /\b9 to 52\b/i],

  ["Payment plans"],
  ["Klarna", /klarna/i, { ledgerOk: true }],
  ["Afterpay", /afterpay/i, { ledgerOk: true }],
  ["Affirm", /\baffirm\b/i, { ledgerOk: true }],
  ["pay in 4", /pay[- ]in[- ](4|four)/i],
  ["249.25", /249\.25/],
  ["interest-free", /interest[- ]free|0 ?% interest/i],
  ["installment", /instal?lments?/i],

  ["Markup"],
  ["aggregateRating", /aggregateRating/],
  ["em dash", /—/],
];

const REVIEW_CHECKS = [
  ["REVIEW ONLY: every use of 'agency' (a failure only when it describes Tekmadev)", /agenc(y|ies)/i],
  [
    "REVIEW ONLY: vendor names (a failure only in text a visitor, client or email reader sees)",
    /gohighlevel|go high level|highlevel|\bGHL\b|leadconnector|twilio|\bvapi\b|retell|elevenlabs|manychat/i,
  ],
];

/**
 * KeyFoby wording (owner decisions of 2026-11-29, which override spec section
 * 6 for KeyFoby; docs/3.5/PLAN.md section 4). He is a client, and his line is
 * "We built the website and its search rankings, and helped build his ads. He
 * ran the ads himself." The old relationship label ("family business") and the
 * old ads line ("his own ads") must not come back with him.
 *
 * Per line is not enough here: the old words often sit a sentence or a line
 * after his name (a fact table, the next string in a config entry). So the rule
 * reads the text after every "KeyFoby", up to KEYFOBY_WINDOW characters (a few
 * sentences), and stops at the next business's name: one string can describe
 * KeyFoby and then Stoneworks, whose own line keeps "ran his own ads to it",
 * and Dessert Shot may still be called a family business. It fails on the old
 * words inside that window. Scope: what reaches a visitor or an email reader
 * (app, components, config, content, lib and the email templates), comments
 * included, so nobody copies the old line back from a comment.
 */
const KEYFOBY_SCOPE = ["app/", "components/", "config/", "content/", "lib/", "docs/email-templates/"];
const KEYFOBY_WINDOW = 700;
const NEXT_BUSINESS = /stoneworks|fixible|down2detail|dessert\s*shot/i;
const KEYFOBY_OLD = [
  ["family business", /family[- ]business/gi],
  ["his own ads", /\b(his|its) own (ads|advertising)\b/gi],
];

/** Every old-wording hit after a "KeyFoby" in one text: [{ label, offset }]. */
function keyfobyHits(text) {
  const hits = new Map();
  const re = /keyfoby/gi;
  let m;
  while ((m = re.exec(text))) {
    const start = m.index + m[0].length;
    let win = text.slice(start, start + KEYFOBY_WINDOW);
    const stop = win.search(NEXT_BUSINESS);
    if (stop !== -1) win = win.slice(0, stop);
    for (const [label, pattern] of KEYFOBY_OLD) {
      for (const found of win.matchAll(pattern)) {
        hits.set(`${label}@${start + found.index}`, { label, offset: start + found.index });
      }
    }
  }
  return [...hits.values()];
}

if (args.has("--self-test")) {
  const bad = [
    "KeyFoby, a mobile car locksmith in Hamilton, went from 2 or 3 leads a week to more than 50. We built the website and its search rankings. He ran his own ads. Family business.",
    'title: "KeyFoby went from 2 or 3 leads a week to more than 50.",\n    body: "A mobile car locksmith in Hamilton.",\n    facts: { built: "Website", ownerDid: "His own ads", relationship: "Client" },',
    'title: "KeyFoby went from 2 or 3 leads a week to more than 50.",\n    facts: { built: "Website", ownerDid: "The ads himself", relationship: "Family business" },',
    "Those numbers are KeyFoby's. Relationship: family business.",
    "KeyFoby ran its own advertising. We did not run his ads.",
  ];
  const good = [
    "KeyFoby, a mobile car locksmith in Hamilton, went from 2 or 3 leads a week to more than 50. We built the website and its search rankings, and helped build his ads. He ran the ads himself.",
    "KeyFoby went from 2 or 3 leads a week to more than 50. He ran the ads himself. Stoneworks Interlock, a client: revenue went from $8K to $31K a month in 5 months. We built the site. The owner ran his own ads to it.",
    "KeyFoby is a client. Dessert Shot is a family business.",
    `KeyFoby is a client.${" ".repeat(KEYFOBY_WINDOW)}A family business with his own ads, far away.`,
  ];
  let wrong = 0;
  for (const s of bad) if (keyfobyHits(s).length === 0) (wrong += 1), console.log(`MISSED (should fail): ${s.slice(0, 120)}`);
  for (const s of good) if (keyfobyHits(s).length > 0) (wrong += 1), console.log(`FALSE HIT (should pass): ${s.slice(0, 120)}`);
  console.log(wrong ? `KeyFoby rule self-test: FAILED (${wrong})` : `KeyFoby rule self-test: PASSED (${bad.length} bad caught, ${good.length} good passed)`);
  process.exit(wrong ? 1 : 0);
}

function listFiles() {
  const out = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "-z"], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  return out
    .split("\0")
    .filter(Boolean)
    .filter((f) => !EXEMPT_FILES.has(f) && !BINARY_EXT.test(f) && !EXEMPT_PREFIXES.some((p) => f.startsWith(p)));
}

function readLines(file) {
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    return null;
  }
  if (text.includes("\u0000")) return null; // binary
  return text.split("\n");
}

const files = listFiles();
const cache = new Map();
for (const f of files) {
  const lines = readLines(f);
  if (lines) cache.set(f, lines);
}

function scan(pattern, opts = {}) {
  const hits = [];
  for (const [file, lines] of cache) {
    if (opts.ledgerOk && LEDGER.has(file)) continue;
    for (let i = 0; i < lines.length; i++) {
      if (pattern.test(lines[i])) hits.push(`${file}:${i + 1}: ${lines[i].trim().slice(0, 170)}`);
    }
  }
  return hits;
}

let failed = 0;
let total = 0;
for (const [label, pattern, opts] of CHECKS) {
  if (!pattern) {
    console.log(`\n== ${label}`);
    continue;
  }
  const hits = scan(pattern, opts);
  if (hits.length === 0) {
    console.log(`ok    ${label}`);
    continue;
  }
  failed += 1;
  total += hits.length;
  console.log(`FAIL  ${label.padEnd(20)} ${hits.length} hit(s)`);
  if (!QUIET) for (const h of hits) console.log(`        ${h}`);
}

{
  console.log("\n== KeyFoby is a client, and we helped build his ads (owner decisions 2026-11-29)");
  const hits = [];
  for (const [file, lines] of cache) {
    if (!KEYFOBY_SCOPE.some((p) => file.startsWith(p))) continue;
    const text = lines.join("\n");
    for (const h of keyfobyHits(text)) {
      const line = text.slice(0, h.offset).split("\n").length;
      hits.push(`${file}:${line}: [${h.label}] ${lines[line - 1].trim().slice(0, 150)}`);
    }
  }
  const label = "old KeyFoby wording";
  if (hits.length === 0) console.log(`ok    ${label}`);
  else {
    failed += 1;
    total += hits.length;
    console.log(`FAIL  ${label.padEnd(20)} ${hits.length} hit(s)`);
    if (!QUIET) for (const h of hits) console.log(`        ${h}`);
  }
}

if (REVIEW) {
  for (const [label, pattern] of REVIEW_CHECKS) {
    const hits = scan(pattern);
    console.log(`\n== ${label}: ${hits.length} line(s)`);
    for (const h of hits) console.log(`        ${h}`);
  }
}

console.log("");
console.log(`Files read: ${cache.size}`);
if (failed > 0) {
  console.log(`GREP GATE: FAILED (${failed} checks, ${total} hits)`);
  process.exit(1);
}
console.log("GREP GATE: PASSED");
