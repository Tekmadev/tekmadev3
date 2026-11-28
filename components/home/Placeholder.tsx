import { cn } from "@/lib/cn";

/**
 * The only way bracket text such as "[OWNER QUOTE, in his words]" reaches a
 * page (owner input 2026-11-28). It shows in local dev and on Vercel previews
 * so the gap is visible, and renders nothing in production
 * (VERCEL_ENV=production). docs/3.5/OWNER_CHECKLIST.md tracks each one.
 *
 * Server components only. VERCEL_ENV is not exposed to the browser, so a
 * client component rendering this would show the bracket text in production
 * after hydration. As a second guard, it renders nothing in the browser.
 */
export function Placeholder({ text, className }: { text: string; className?: string }) {
  if (process.env.VERCEL_ENV === "production") return null;
  if (typeof window !== "undefined") return null;
  return (
    <span
      data-placeholder
      className={cn(
        "inline-block rounded-[6px] border border-dashed border-line-strong px-1.5 py-0.5 align-baseline text-ink-3",
        className,
      )}
    >
      {text}
    </span>
  );
}
