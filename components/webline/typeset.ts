import { keepNumbersWithWords } from "@/components/home/b/typeset";

/** U+2060 WORD JOINER: zero width, never drawn, skipped by screen readers. It only forbids a line break where it sits. */
const WORD_JOINER = "⁠";
/** A figure, a hyphen, then a word: "15-minute". */
const FIGURE_HYPHEN_WORD = /(\d)-(?=\p{L})/gu;

/**
 * The homepage rule (keepNumbersWithWords: a figure stays on the line of the
 * word after it, so "$77 CAD", "5 pages" and "30 days" never split), plus a
 * hyphenated figure kept whole: a browser may break after any hyphen, which
 * left "15-" alone at a line end. It changes spacing only, never a visible
 * character or a word.
 *
 * Not for the FAQ: its visible text must equal the FAQPage JSON-LD character
 * for character, so it renders exactly as weblineFaqItems() returns it.
 */
export function keepFigures(text: string): string {
  return keepNumbersWithWords(text).replace(FIGURE_HYPHEN_WORD, `$1-${WORD_JOINER}`);
}
