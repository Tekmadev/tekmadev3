import type { FounderProfile } from "@/config/site";

/**
 * The LinkedIn and Instagram marks beside the founder's portrait (the founders
 * card with `profiles`, and the guides' author box). Drawn here on purpose:
 * the icon library is dropping brand icons, and an upgrade should not quietly
 * remove these. 16px, stroked in the link's colour; always decorative, so the
 * link carries the name.
 */
const MARKS: Record<FounderProfile["network"], React.ReactNode> = {
  linkedin: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  instagram: (
    <>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </>
  ),
};

export function ProfileMark({ network }: { network: FounderProfile["network"] }): React.JSX.Element {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {MARKS[network]}
    </svg>
  );
}
