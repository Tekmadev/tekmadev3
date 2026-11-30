"use client";

import { useEffect, useState } from "react";
import { attributionProps, getAttribution } from "@/lib/attribution";
import { captureEvent } from "@/lib/analytics";

/**
 * Reads `?checkout=` after Stripe sends the buyer back, and says what happens
 * next. It sits at the top of the /webline header, above the h1, so a buyer
 * back on a phone reads it without scrolling (PHASE4_PLAN A7). The texts are
 * resolved on the server (config/webline.ts `checkoutNotice`, the go-live
 * sentence filled in). The status region is always in the page, empty until
 * the notice arrives, so screen readers announce it; it takes no space while
 * empty. The notice appears after hydration and pushes the header down in
 * that state only, which is accepted: the buyer must see it first.
 */
export function CheckoutNotice({
  productId,
  successText,
  cancelledText,
}: {
  productId: string;
  successText: string;
  cancelledText: string;
}) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("checkout");
    if (status === "success") {
      setText(successText);
      captureEvent("checkout_success", { product: productId, ...attributionProps(getAttribution()) });
    } else if (status === "cancelled") {
      setText(cancelledText);
    }
  }, [productId, successText, cancelledText]);

  return (
    <div role="status" className="lg:grid lg:grid-cols-12 lg:gap-x-6">
      {text ? (
        <p className="mb-8 rounded-[16px] border border-line-strong bg-bg-2 px-5 py-4 text-[16px] leading-[1.55] text-ink text-pretty lg:col-span-8">
          {text}
        </p>
      ) : null}
    </div>
  );
}
