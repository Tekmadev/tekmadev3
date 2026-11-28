"use client";

import { anchors } from "@/config/home";
import { useHomeVariant } from "@/components/home/VariantContext";

/**
 * Step 02's note in the loop ("The conversation at the top of this page is
 * this step."), as a link to the phone demo that replays it (PHASE3_DESIGN.md
 * 5.4). The browser follows the anchor itself (smooth by the site's CSS,
 * instant under reduced motion); the replay waits until most of the demo is
 * on screen, so the conversation starts where it can be seen.
 * requestReplay() reports demo_engaged with trigger "loop_note".
 *
 * Arrival is read with an IntersectionObserver, never a scroll listener
 * (design 5.1).
 */

/** Share of the demo that must be visible before the replay starts: the glide is nearly over by then. */
const IN_VIEW = 0.85;
/** If the demo never reaches IN_VIEW (a very short window), replay anyway. */
const FALLBACK_MS = 1200;

function whenInView(target: Element, done: () => void): void {
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    observer.disconnect();
    window.clearTimeout(fallback);
    done();
  };
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.intersectionRatio >= IN_VIEW)) finish();
  }, { threshold: IN_VIEW });
  observer.observe(target);
  const fallback = window.setTimeout(finish, FALLBACK_MS);
}

export function DemoNoteLink({ className, children }: { className?: string; children: React.ReactNode }): React.JSX.Element {
  const { requestReplay } = useHomeVariant();
  return (
    <a
      href={`#${anchors.demo}`}
      className={className}
      onClick={(e) => {
        // A new-tab or modified click keeps its native meaning and replays nothing here.
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const demo = document.getElementById(anchors.demo);
        if (demo) whenInView(demo, () => requestReplay("loop_note"));
      }}
    >
      {children}
    </a>
  );
}
