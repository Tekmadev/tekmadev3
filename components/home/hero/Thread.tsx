import type { Ref } from "react";
import { CalendarCheck } from "lucide-react";
import type { IndustryVariant } from "@/config/home";
import { cn } from "@/lib/cn";
import { conversation } from "@/components/home/hero/conversation";
import styles from "@/components/home/hero/hero.module.css";

/** "9:30 AM" never breaks between the time and its AM or PM. */
const keepTimes = (text: string) => text.replace(/(\d) (AM|PM)\b/g, "$1 $2");

/**
 * One conversation as the phone shows it. Every message is in the markup from
 * the first paint, laid out in full; the player only changes opacity and
 * transform. `ghost` threads are invisible copies that hold the phone at the
 * height of the tallest conversation (see .stack in hero.module.css).
 *
 * The phone is decorative (aria-hidden); screen readers get the same
 * conversation from ConversationText.
 */
export function Thread({ variant, ghost = false, ref }: { variant: IndustryVariant; ghost?: boolean; ref?: Ref<HTMLOListElement> }) {
  return (
    <ol ref={ref} className={cn(styles.thread, ghost && styles.ghost)} data-thread={ghost ? undefined : ""}>
      {conversation(variant).map((m, i) => {
        if (m.kind === "system") {
          return (
            <li key={i} className={styles.sys}>
              <span data-msg className={styles.sysText}>
                {m.text}
              </span>
            </li>
          );
        }
        if (m.kind === "booked") {
          return (
            <li key={i} className={styles.bookedRow}>
              <span data-msg className={styles.booked}>
                <CalendarCheck aria-hidden strokeWidth={2} className={styles.bookedIcon} />
                <span className={styles.bookedText}>
                  <span className={styles.bookedTitle}>{keepTimes(m.text)}</span>
                  <span className={styles.bookedNote}>{m.note}</span>
                </span>
              </span>
            </li>
          );
        }
        return (
          <li key={i} className={styles.row} data-side={m.kind}>
            {ghost ? null : (
              <span data-typing className={styles.typing}>
                <span className={styles.dot} />
                <span className={styles.dot} />
                <span className={styles.dot} />
              </span>
            )}
            <span data-msg className={cn(styles.bubble, m.kind === "out" ? styles.out : styles.in)}>
              {keepTimes(m.text)}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
