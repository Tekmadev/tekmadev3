import { captureEvent } from "@/lib/analytics";

/**
 * The homepage's single tracking call site (docs/3.5/PHASE3_DESIGN.md 5.1).
 * Every click that matters goes through here, so Phase 6 can re-point this one
 * function at the shared track() helper without touching a caller.
 *
 * book_call_click is a click, never a Lead: the booking itself is the
 * conversion. demo_engaged is engagement only (first party and Vercel).
 */
export type HomeEvent = "book_call_click" | "phone_click" | "demo_engaged" | "cta_click";

/** Where on the page a tracked control sits. Free text on purpose; keep values short and stable. */
export type TrackLocation = string;

/**
 * The industry variant the visitor is looking at, read from
 * main[data-home-page] (VariantProvider keeps it current). Undefined off the
 * homepage family, so the nav and footer can track on every page.
 */
function activeVariant(): string | undefined {
  if (typeof document === "undefined") return undefined;
  return document.querySelector<HTMLElement>("main[data-home-page]")?.dataset.variant;
}

export function homeTrack(event: HomeEvent, props: Record<string, string>): void {
  const variant = props.variant ?? activeVariant();
  captureEvent(event, variant ? { ...props, variant } : props);
}
