"use client";

import { useEffect, useRef } from "react";

/**
 * The FAQ list's one piece of script. The answers are native <details>, so they
 * open and close without it. The item that loads open carries data-initial,
 * which keeps its answer from animating on page load; the first time the
 * visitor closes that item, the mark comes off, so reopening it animates like
 * every other item (faq.module.css).
 */
export function FaqList({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // toggle does not bubble, so listen in the capture phase.
    const onToggle = (e: Event) => {
      const item = e.target;
      if (item instanceof HTMLDetailsElement && !item.open) item.removeAttribute("data-initial");
    };
    el.addEventListener("toggle", onToggle, true);
    return () => el.removeEventListener("toggle", onToggle, true);
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
