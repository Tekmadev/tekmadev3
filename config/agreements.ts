import { business } from "@/config/site";

/**
 * Agreements a client accepts in the portal. Each has a version
 * (`legalDates.termsLastUpdated` in config/site.ts). Moving it does not touch rows
 * already accepted, and no code marks older rows superseded. A row for the new
 * version is created the next time provisioning runs for that client
 * (`ensureSupportingRows` in lib/client-provisioning.ts), and the portal then asks
 * for acceptance. The portal shows the current summary for every open row of a
 * kind, whatever its version. The click-accept evidence (who, when, which version)
 * is stored per client in `client_agreements`; it holds no copy of the text.
 *
 * The document itself is the public Terms until a dedicated service agreement
 * exists. Lawyer review of these terms is still open (see project notes).
 *
 * Tekmadev 3.5: the guarantee lines and the pay-later line were removed. The
 * summaries clients accepted at version 2026-10-06 are archived at
 * docs/3.5/archive/agreements-2026-10-06.ts.txt; docs/3.5/LEGAL_CHANGES.md lists
 * every change.
 */
export type AgreementKind = "service_agreement" | "order_form" | "guarantee_terms" | "dpa" | "other";

export type AgreementDefinition = {
  kind: AgreementKind;
  title: string;
  version: string;
  url: string;
  /** Plain-language summary shown above the accept button. Not the contract. */
  summary: string[];
  acceptLabel: string;
};

/**
 * Keyed by the `agreement_kind` an onboarding template names in its payload.
 * The portal looks definitions up by `kind`, so each definition needs a
 * distinct kind (Webline uses `order_form`: the Terms plus a fixed scope).
 */
export const AGREEMENTS: Record<"service_agreement" | "webline_agreement", AgreementDefinition> = {
  service_agreement: {
    kind: "service_agreement",
    title: `${business.name} Service Agreement`,
    version: business.legalDates.termsLastUpdated,
    url: `${business.url}/terms`,
    summary: [
      "We build and run the system described in your plan. You own your domain, your website content, your ad accounts and all of your customer data, and you keep ownership of every account we get access to. The automation and AI setup is ours, and it runs for as long as you are a client. If you leave, we export your data to you on request.",
      "We no longer offer a performance guarantee. If your plan already included one when you signed up, you keep it for that engagement on the terms you accepted (Terms, Section 4). We send you a copy of those terms on request.",
      "Your monthly starts about 30 days after setup. Cancel any month. No long-term contract.",
      "We never store your passwords. Access is granted through partner or manager invitations you control and can revoke.",
    ],
    acceptLabel: "I have read and accept the Service Agreement",
  },
  webline_agreement: {
    kind: "order_form",
    title: `${business.name} Webline Agreement`,
    version: business.legalDates.termsLastUpdated,
    url: `${business.url}/terms#one-time-packages`,
    summary: [
      "Webline is a fixed-scope website: custom design, up to 5 pages with the copy written for you, and the SEO, GEO, and AEO foundation, launched on your domain. The build fee is one payment, paid in full by card at checkout.",
      "Webline Care, our hosting and maintenance plan, is required for as long as we host your site. It is month to month and billed to your card. The amount, and how many days after your purchase billing starts, are shown on the Webline page when you buy and in your Billing page. You can cancel at any time from your portal or by writing to us, and it stops at the end of the month you are in. A month already started is not refunded. If you cancel, we move the site to hosting in your name when you ask. We switch your site on once the plan is set up.",
      "You see your homepage design concept first and approve it before we build the rest. Once we have your content and access, we build and launch as fast as the work allows. There is no fixed delivery date.",
      "If you do not love the concept after a revision round, you can cancel for a full refund of the build fee, and Webline Care is cancelled before it ever charges. Once you approve the concept and the build proceeds, the build fee is non-refundable.",
      "You own the site, the design, and the copy the moment it is live, and your domain stays in your name. We never store your passwords.",
      "Post-launch fixes are included for 30 days. Anything beyond the agreed scope is quoted separately before any work starts.",
    ],
    acceptLabel: "I have read and accept the Webline Agreement",
  },
};
