import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * A link's text with its ArrowUpRight glued to the last word, so when the text
 * wraps the arrow travels with it ("QR code ↗") instead of being left at the end
 * of the box. Typesetting only: the words are the copy, unchanged.
 *
 * Put it inside a link that has the `group` class: on hover the arrow moves 2px
 * up and right (motion M4, the link itself never moves); with reduced motion
 * only the colour changes.
 */
export function ArrowTail({ text, iconClassName }: { text: string; iconClassName?: string }) {
  const cut = text.lastIndexOf(" ");
  const head = cut >= 0 ? text.slice(0, cut + 1) : "";
  const tail = cut >= 0 ? text.slice(cut + 1) : text;
  return (
    <>
      {head}
      <span className="whitespace-nowrap">
        {tail}
        <ArrowUpRight
          aria-hidden
          strokeWidth={2}
          className={cn(
            "ml-1 inline-block h-4 w-4 align-[-0.15em] transition-transform duration-150 ease-out motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5",
            iconClassName,
          )}
        />
      </span>
    </>
  );
}
