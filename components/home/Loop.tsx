import { aliasesFor, anchors, loop, type LoopStep } from "@/config/home";
import { CASE_STUDIES_PATH, getCaseStudy } from "@/config/case-studies";
import { cn } from "@/lib/cn";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { SectionHead } from "@/components/home/ui/SectionHead";
import { homeType } from "@/components/home/ui/type";
import { LoopCircuit } from "@/components/home/a/LoopCircuit";
import { DemoNoteLink } from "@/components/home/a/DemoNoteLink";
import { TrackedLink } from "@/components/home/ui/TrackedLink";
import { ARROW_LEFT_PATH, ARROW_UP_PATH, LOOP_LG, LOOP_SM, pipLeft } from "@/components/home/a/loop-geometry";

/**
 * The loop (PHASE3_DESIGN.md 2.5, 5.4): Found, Answered, Booked, Reviewed,
 * drawn as a closed circuit so the page shows what the intro says, that step
 * 04 feeds step 01. Everything here is static and server-rendered, and the
 * circuit reads as a loop with motion off: a closed track shaped like a
 * running track, never a box around the steps, with a pip per step on the
 * forward straight and an arrowhead on the way back, which turns into pip 01.
 * The one-time gold draw is a client island on top (LoopCircuit, 1024 and up).
 *
 * 1024 and up: four columns hanging from the 2px rule, a pip over each step's
 * number; the way back is a lane above the rule that turns at both ends. The
 * steps share a subgrid, so numbers, titles, bodies and notes each sit on one
 * line across the four columns. Under 1024: one column on a 2px rail, the way
 * back up a lane beside it. Geometry: a/loop-geometry.ts.
 *
 * Two notes point at their evidence: 01 opens the Fixible case study while it
 * is published, 02 scrolls to the phone demo and replays it.
 */

/** Pip 01 is the start and stays gold; the others are open rings on the rule. */
const PIP_START = "border-gold bg-gold";
const PIP_OPEN = "border-ink bg-bg";

/**
 * A note that is a link from end to end: gold-deep by day, gold at night
 * (colour job 6), ink on hover like every other inline link. The whole
 * sentence is the target, so it gets the 44px touch height: 13px of padding
 * above and below, cancelled by equal negative margins so the text and the
 * line it sits on never move. The focus ring gets the same air.
 */
const NOTE_LINK =
  "-mx-2 -my-[13px] inline-block rounded-[12px] px-2 py-[13px] text-gold-deep underline decoration-current/40 transition-colors duration-150 hover:text-ink hover:decoration-current dark:text-gold";

function StepNote({ step }: { step: LoopStep }) {
  const link = step.noteLink;
  if (link?.kind === "demo") {
    return <DemoNoteLink className={NOTE_LINK}>{step.note}</DemoNoteLink>;
  }
  if (link?.kind === "caseStudy" && getCaseStudy(link.slug)?.published) {
    return (
      <TrackedLink
        href={`${CASE_STUDIES_PATH}/${link.slug}`}
        track={{ event: "cta_click", location: "loop_note", props: { target: link.slug } }}
        className={NOTE_LINK}
      >
        {step.note}
      </TrackedLink>
    );
  }
  return <>{step.note}</>;
}

const ARROW_BOX = { up: "0 0 14 8", left: "0 0 8 14" } as const;

/** An arrowhead on the way back: the same stroke in both layouts, a shade darker than the track. */
function Arrow({ className, path, box }: { className: string; path: string; box: keyof typeof ARROW_BOX }) {
  return (
    <span className={cn(className, "text-ink-2")}>
      <svg viewBox={ARROW_BOX[box]} className="block size-full overflow-visible">
        <path d={path} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

/**
 * The static circuit, readable with motion off: a closed track whose forward
 * straight carries a pip per step (ink) and whose way back (lighter, rounded
 * at both ends, turning into pip 01) carries an arrowhead halfway. It never
 * encloses the steps. aria-hidden: the <ol> carries the order. The way back is
 * painted first, so the forward path covers the straight it shares.
 */
function Circuit({ steps }: { steps: number }) {
  return (
    <div aria-hidden className="pointer-events-none">
      {/* 1024 and up: the way back is a lane above the forward rule. */}
      <span className={cn(LOOP_LG.track, "hidden border-ink-3 lg:block")} />
      <span className={cn(LOOP_LG.rule, "hidden bg-ink lg:block")} />
      {Array.from({ length: steps }, (_, i) => (
        <span
          key={i}
          className={cn(LOOP_LG.pip, "hidden lg:block", i === 0 ? PIP_START : PIP_OPEN)}
          style={{ left: pipLeft(i, steps) }}
        />
      ))}
      <Arrow className={cn(LOOP_LG.arrow, "hidden lg:block")} path={ARROW_LEFT_PATH} box="left" />

      {/* Under 1024: the same track on its side, the way back up a lane left of the rail. Pips sit on each title (in the list). */}
      <span className={cn(LOOP_SM.track, "border-ink-3 lg:hidden")} />
      <span className={cn(LOOP_SM.rail, "bg-ink lg:hidden")} />
      <Arrow className={cn(LOOP_SM.arrow, "lg:hidden")} path={ARROW_UP_PATH} box="up" />
    </div>
  );
}

export function Loop(): React.JSX.Element {
  const steps = loop.steps;
  return (
    <HomeSection id={anchors.loop} labelledBy="loop-title" size="L" aliasIds={aliasesFor(anchors.loop)}>
      <SectionHead id="loop-title" title={loop.heading} intro={loop.intro} />

      {/* From 1024 the lane of the way back takes 40px above the rule (padding, so it never
          collapses into the head's margin). The frame inside wraps the <ol> exactly, so every
          circuit part can be placed against it. */}
      <div className="lg:pt-10">
        <div className="relative">
          <Circuit steps={steps.length} />
          {/* Under 1024 the steps' text starts 44px in: the track takes the first 18px. */}
          <ol role="list" className="grid grid-cols-1 lg:grid-cols-4 lg:grid-rows-[repeat(4,auto)]">
            {steps.map((step, i) => (
              <li
                key={step.n}
                className="pb-8 pl-11 last:pb-7 lg:row-span-4 lg:grid lg:grid-rows-subgrid lg:px-7 lg:pb-0 lg:pt-8"
              >
                {/* The list is ordered already; the number is for the eye. */}
                <p aria-hidden className={homeType.seq}>
                  {step.n}
                </p>
                <h3 className={cn(homeType.h3, "relative mt-3 text-ink")}>
                  {/* Under 1024 the pip sits on the rail (x 17), level with the title. */}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute left-[-32px] top-1/2 size-[10px] -translate-y-1/2 rounded-full border-2 lg:hidden",
                      i === 0 ? PIP_START : PIP_OPEN,
                    )}
                  />
                  {step.title}
                </h3>
                {/* The measure cap only bites in the single column under 1024. */}
                <p className={cn(homeType.body, "mt-3 max-w-[62ch]")}>{step.body}</p>
                <p className={cn(homeType.fine, "mt-4 max-w-[62ch]")}>
                  <StepNote step={step} />
                </p>
              </li>
            ))}
          </ol>
          <LoopCircuit steps={steps.length} />
        </div>
      </div>
    </HomeSection>
  );
}
