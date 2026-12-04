/**
 * Small typesetting helpers for the SECTIONS_B copy. They change spacing, never
 * words: screen readers and search engines read a no-break space as a space.
 *
 * Not for the FAQ: its visible text must equal the FAQPage JSON-LD character
 * for character, so it is rendered exactly as faqItems() returns it.
 */

const NUMBER_THEN_WORD = /(\d)[ \t]+(?=\p{L})/gu;

/**
 * Keeps a number on the same line as the word after it ("18 months",
 * "2 weeks", "30 days"), so no line ends on a bare figure, whatever the
 * width and however `text-wrap: balance` splits the heading.
 */
export function keepNumbersWithWords(text: string): string {
  return text.replace(NUMBER_THEN_WORD, "$1 ");
}
