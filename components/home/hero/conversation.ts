import { demo, type IndustryVariant } from "@/config/home";

/**
 * The sample conversation as one ordered list, built from config/home.ts only.
 * The phone, the screen-reader copy and the live announcement all read it, so
 * the three can never disagree.
 *
 * Slot order is fixed: 0 the missed-call line, 1 to 5 the messages, 6 the
 * booked card. The player's timeline (timeline.ts) is written against it.
 */
export type MessageKind = "system" | "out" | "in" | "booked";

export type Message = {
  kind: MessageKind;
  text: string;
  /** The booked card's second line. */
  note?: string;
};

/** The middle dot (U+00B7) read aloud is noise; screen readers get a comma. */
const MIDDLE_DOT = /\s*·\s*/g;

export function conversation(v: IndustryVariant): Message[] {
  const t = v.thread;
  return [
    { kind: "system", text: demo.missedCall },
    { kind: "out", text: demo.greeting },
    { kind: "in", text: t.ask },
    { kind: "out", text: t.offer },
    { kind: "in", text: t.pick },
    { kind: "out", text: t.done },
    { kind: "booked", text: t.slot, note: demo.bookedNote },
  ];
}

/** One line per message, with the speaker named: the screen-reader version of the phone. */
export function conversationLines(v: IndustryVariant): string[] {
  return conversation(v).map((m) => {
    switch (m.kind) {
      case "system":
        return demo.sr.missedCall;
      case "out":
        return `${demo.sr.business}: ${m.text}`;
      case "in":
        return `${demo.sr.customer}: ${m.text}`;
      case "booked":
        return `${m.text.replace(MIDDLE_DOT, ", ")}. ${m.note ?? ""}`.trim();
    }
  });
}

/**
 * The whole conversation as one announcement for the polite live region, read
 * once when a run the visitor asked for finishes. Lines without their own
 * closing punctuation get a period, so a screen reader pauses between speakers.
 */
export function conversationAnnouncement(v: IndustryVariant): string {
  return conversationLines(v)
    .map((line) => (/[.?]$/.test(line) ? line : `${line}.`))
    .join(" ");
}
