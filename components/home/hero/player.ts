import { animate, inView, type AnimationPlaybackControlsWithThen } from "motion/react";
import type { IndustryVariant } from "@/config/home";
import { CONSENT_EVENT, getConsent, globalPrivacyControl } from "@/lib/consent";
import { buildCalmRun, buildRun, EASE_EXIT, type ThreadParts, type WindowFollow } from "@/components/home/hero/timeline";

/**
 * Plays the phone demo (PHASE3_DESIGN.md 5.3 and motion M1, M2).
 *
 * - Motion mode (html[data-motion], set before first paint when scripts run
 *   and reduced motion is off): plays once when half the phone is in view,
 *   300ms later; replays on request and on an industry change; pauses while
 *   the tab is hidden; a replay or a switch cancels the run at once. Under
 *   1024px, on a first visit, the cookie banner covers the lower half of the
 *   phone: until the visitor chooses, the conversation shows still, from its
 *   start, and the one autoplay runs once the banner closes (a replay or a
 *   switch never waits).
 * - Calm mode (no data-motion): the whole conversation is visible and static.
 *   A replay reveals it again by opacity alone, 400ms apart; a switch is
 *   instant.
 *
 * Every async step carries a generation number, so a newer request always
 * wins and an older one quietly stops.
 */
type Status = "idle" | "playing" | "done";

const WINDOWED = "(max-width: 1023.98px)";
const REDUCE = "(prefers-reduced-motion: reduce)";

export type PlayerDeps = {
  /** The phone: half of it in view starts a run. */
  phone: HTMLElement;
  /** The chat window (a fixed 312px under 1024px in motion mode). */
  win: HTMLElement;
  /** What scrolls inside the window. */
  stack: HTMLElement;
  /** The visible thread (its text follows the variant). */
  thread: () => HTMLOListElement | null;
  /** Swap the thread's text; resolves once React has committed it. */
  commit: (v: IndustryVariant) => Promise<void>;
  /** A run reached its end (not called for an instant switch). */
  onFinished: () => void;
};

export class DemoPlayer {
  private status: Status = "idle";
  private calm: boolean;
  private gen = 0;
  /** The run in progress. stop() leaves its promise pending, so every await is guarded by `gen`. */
  private controls: AnimationPlaybackControlsWithThen | null = null;
  /**
   * The quick fade-out while a restart clears the old conversation. Native
   * WAAPI on purpose: Motion writes an animation's final value on the frame
   * after its promise resolves, which would land on top of the reset.
   */
  private fading: Animation | null = null;
  private stopWait: (() => void) | null = null;
  private visible = true;
  private readonly windowed: MediaQueryList;
  private readonly reduce: MediaQueryList;
  private resize: ResizeObserver | null = null;
  private lastWidth = 0;

  constructor(private readonly d: PlayerDeps) {
    this.calm = !document.documentElement.hasAttribute("data-motion");
    this.windowed = window.matchMedia(WINDOWED);
    this.reduce = window.matchMedia(REDUCE);
  }

  mount(): void {
    const thread = this.d.thread();
    if (!thread) return;
    if (this.calm) {
      this.status = "done";
      this.markReady(thread);
      return;
    }
    // The CSS failsafe reveals everything 5s after first paint if no script
    // took over. If it already has, start finished and do not autoplay.
    const first = thread.querySelector<HTMLElement>("[data-msg]");
    if (first && Number.parseFloat(getComputedStyle(first).opacity) > 0.5) {
      this.d.win.dataset.expanded = "";
      this.showAll(thread);
      this.status = "done";
      this.markReady(thread);
      return;
    }
    this.markReady(thread);
    this.windowed.addEventListener("change", this.onLayout);
    this.reduce.addEventListener("change", this.onReduce);
    this.resize = new ResizeObserver(() => {
      const w = this.d.stack.getBoundingClientRect().width;
      if (Math.abs(w - this.lastWidth) < 0.5) return;
      const first = this.lastWidth === 0;
      this.lastWidth = w;
      if (!first) this.onLayout();
    });
    this.resize.observe(this.d.stack);
    void this.autoplay();
  }

  destroy(): void {
    this.gen++;
    this.stopWait?.();
    this.halt();
    this.windowed.removeEventListener("change", this.onLayout);
    this.reduce.removeEventListener("change", this.onReduce);
    this.resize?.disconnect();
    this.resize = null;
  }

  /** "Watch it answer a lead", or step 02's note in the loop. */
  replay(): void {
    void this.restart();
  }

  /** A new industry, after the chip has settled. */
  switchTo(v: IndustryVariant): void {
    // Nothing on screen yet (waiting to scroll into view): change the words and keep
    // waiting. (While the cookie banner holds the autoplay, the still conversation is on
    // screen, status "done", so a chip restarts and plays at once.)
    if (!this.calm && this.status === "idle") {
      void this.d.commit(v);
      return;
    }
    void this.restart(v);
  }

  setPageVisible(visible: boolean): void {
    this.visible = visible;
    if (!this.controls) return;
    if (visible) this.controls.play();
    else this.controls.pause();
  }

  /* ---------- runs ---------- */

  private async autoplay(): Promise<void> {
    const g = this.gen;
    if (this.bannerHolds()) {
      const thread = this.d.thread();
      if (thread) {
        // Never an empty phone while the banner is up: the conversation shows, still,
        // from its start (the part above the banner); it plays from the top once the
        // banner closes. A chip or the demo button restarts it at once, as ever.
        this.showAll(thread);
        this.d.stack.style.transform = "none";
        this.status = "done";
      }
      if (!(await this.waitForBanner(g))) return;
      // The static conversation steps aside (120ms) and the run starts about 300ms after the choice.
      await new Promise<void>((resolve) => window.setTimeout(resolve, 180));
      if (g !== this.gen) return;
      void this.restart();
      return;
    }
    if (!(await this.waitForStage(g, 300))) return;
    if (g !== this.gen || this.status !== "idle") return;
    this.start(g);
  }

  /**
   * Under 1024px the cookie banner, open on a first visit, covers the lower
   * half of the phone, booked card included, so the one autoplay waits for the
   * visitor's choice (the same open rule the banner uses) and never plays out
   * behind it.
   */
  private bannerHolds(): boolean {
    return this.windowed.matches && !getConsent() && !globalPrivacyControl();
  }

  /** Resolves true when the cookie banner closes, false if a newer request took over first. */
  private waitForBanner(g: number): Promise<boolean> {
    this.stopWait?.();
    return new Promise<boolean>((resolve) => {
      const finish = (ok: boolean) => {
        window.removeEventListener(CONSENT_EVENT, onClose);
        this.stopWait = null;
        resolve(ok && g === this.gen);
      };
      const onClose = () => finish(true);
      window.addEventListener(CONSENT_EVENT, onClose);
      this.stopWait = () => finish(false);
    });
  }

  private async restart(next?: IndustryVariant): Promise<void> {
    const g = ++this.gen;
    this.stopWait?.();
    const thread = this.d.thread();
    if (!thread) return;
    const showing = this.status !== "idle";
    // Read before halting: cancelling a fade in flight would snap it back to full.
    const from = Number.parseFloat(getComputedStyle(thread).opacity);
    this.halt();

    if (this.calm) {
      if (next) {
        await this.d.commit(next);
        if (g !== this.gen) return;
        this.showAll(thread);
        this.status = "done";
        return;
      }
      this.calmRun(g, thread);
      return;
    }

    if (showing) {
      // The old conversation steps aside quickly (120ms, ease-in) before the next one starts.
      const fade = thread.animate([{ opacity: Number.isFinite(from) ? from : 1 }, { opacity: 0 }], {
        duration: 120,
        easing: `cubic-bezier(${EASE_EXIT.join(", ")})`,
        fill: "forwards",
      });
      this.fading = fade;
      try {
        await fade.finished;
      } catch {
        return; // cancelled by a newer request
      }
      if (g !== this.gen) return;
      thread.style.opacity = "0";
      fade.cancel();
      this.fading = null;
    }
    if (next) {
      await this.d.commit(next);
      if (g !== this.gen) return;
    }
    this.reset(thread);
    if (!(await this.waitForStage(g, 0))) return;
    this.start(g);
  }

  private start(g: number): void {
    const thread = this.d.thread();
    if (!thread) return;
    const run = animate(buildRun(this.parts(thread), this.follow(thread)));
    this.controls = run;
    this.status = "playing";
    thread.dataset.state = "playing";
    if (!this.visible) run.pause();
    void run.then(() => {
      if (g !== this.gen || this.controls !== run) return;
      this.controls = null;
      this.status = "done";
      thread.dataset.state = "done";
      this.d.onFinished();
    });
  }

  private calmRun(g: number, thread: HTMLOListElement): void {
    const parts = this.parts(thread);
    for (const el of parts.msgs) el.style.opacity = "0";
    const run = animate(buildCalmRun(parts));
    this.controls = run;
    this.status = "playing";
    void run.then(() => {
      if (g !== this.gen || this.controls !== run) return;
      this.controls = null;
      this.status = "done";
      this.d.onFinished();
    });
  }

  /** Resolves true once half the phone is in view (then after `delay` ms), false if a newer request took over. */
  private waitForStage(g: number, delay: number): Promise<boolean> {
    this.stopWait?.();
    return new Promise<boolean>((resolve) => {
      let timer = 0;
      let done = false;
      const finish = (ok: boolean) => {
        if (done) return;
        done = true;
        this.stopWait = null;
        resolve(ok && g === this.gen);
      };
      const stopObserving = inView(
        this.d.phone,
        () => {
          stopObserving();
          timer = window.setTimeout(() => finish(true), delay);
        },
        { amount: 0.5 },
      );
      this.stopWait = () => {
        stopObserving();
        window.clearTimeout(timer);
        finish(false);
      };
    });
  }

  private halt(): void {
    const run = this.controls;
    const fade = this.fading;
    this.controls = null;
    this.fading = null;
    run?.stop();
    fade?.cancel();
  }

  /* ---------- the DOM ---------- */

  private markReady(thread: HTMLOListElement): void {
    thread.dataset.ready = "";
    this.d.win.dataset.ready = "";
  }

  private parts(thread: HTMLOListElement): ThreadParts {
    const rows = Array.from(thread.children) as HTMLElement[];
    return {
      msgs: rows.map((li) => li.querySelector<HTMLElement>("[data-msg]")).filter((el): el is HTMLElement => el !== null),
      typing: rows.map((li) => li.querySelector<HTMLElement>("[data-typing]")),
    };
  }

  /** Every message hidden, nothing moved, the window at the top. */
  private reset(thread: HTMLOListElement): void {
    for (const el of thread.querySelectorAll<HTMLElement>("[data-msg], [data-typing]")) {
      el.style.opacity = "0";
      el.style.transform = "none";
    }
    this.d.stack.style.transform = "none";
    thread.style.opacity = "1";
    thread.dataset.state = "idle";
    this.status = "idle";
  }

  private showAll(thread: HTMLOListElement): void {
    for (const el of thread.querySelectorAll<HTMLElement>("[data-msg]")) {
      el.style.opacity = "1";
      el.style.transform = "none";
    }
    for (const el of thread.querySelectorAll<HTMLElement>("[data-typing]")) el.style.opacity = "0";
    thread.style.opacity = "1";
    thread.dataset.state = "done";
    this.d.stack.style.transform = this.windowY(thread);
  }

  /**
   * Under 1024px in motion mode the thread scrolls inside a fixed window:
   * returns how to keep a point of the thread at the window's bottom edge.
   * null when the whole thread shows.
   */
  private follow(thread: HTMLOListElement): WindowFollow | null {
    const win = this.d.win;
    if (this.calm || !this.windowed.matches || "expanded" in win.dataset) return null;
    const height = win.clientHeight;
    const pad = Number.parseFloat(getComputedStyle(thread).paddingBottom) || 0;
    const stackTop = this.d.stack.getBoundingClientRect().top;
    return {
      stack: this.d.stack,
      bottomOf: (el) => el.getBoundingClientRect().bottom - stackTop,
      targetFor: (bottom) => Math.min(0, Math.round(height - (bottom + pad))),
    };
  }

  /** Where the window rests when the whole conversation has played. */
  private windowY(thread: HTMLOListElement): string {
    const follow = this.follow(thread);
    const last = thread.lastElementChild?.querySelector<HTMLElement>("[data-msg]");
    if (!follow || !last) return "none";
    const y = follow.targetFor(follow.bottomOf(last));
    return y === 0 ? "none" : `translateY(${y}px)`;
  }

  /**
   * The layout changed (a breakpoint, or a new width that re-wraps the text):
   * a run in progress jumps to its end, and the window comes to rest where the
   * finished conversation belongs at the new size.
   */
  private onLayout = (): void => {
    const thread = this.d.thread();
    // Idle, or a restart is clearing the stage: the next run measures the new layout itself.
    if (!thread || this.calm || this.status === "idle" || this.fading) return;
    const wasPlaying = this.status === "playing";
    this.halt();
    this.showAll(thread);
    this.status = "done";
    if (wasPlaying) this.d.onFinished();
  };

  /** Reduced motion switched on mid-visit: show the whole conversation and stop moving. */
  private onReduce = (e: MediaQueryListEvent): void => {
    if (!e.matches || this.calm) return;
    this.gen++;
    this.stopWait?.();
    this.halt();
    this.calm = true;
    this.d.win.dataset.expanded = "";
    const thread = this.d.thread();
    if (thread) this.showAll(thread);
    this.status = "done";
  };
}
