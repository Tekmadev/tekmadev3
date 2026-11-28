import type { IndustryVariant } from "@/config/home";
import { conversationLines } from "@/components/home/hero/conversation";

/**
 * The phone's conversation for screen readers, speaker by speaker, read once
 * in its place in the figure. The animated phone is aria-hidden, so nothing is
 * read twice and nothing is announced message by message.
 */
export function ConversationText({ variant }: { variant: IndustryVariant }) {
  return (
    <ol className="sr-only">
      {conversationLines(variant).map((line, i) => (
        <li key={i}>{line}</li>
      ))}
    </ol>
  );
}
