import { portfolioBuilds } from "@/config/site";
import { cn } from "@/lib/cn";
import { MonoLabel } from "@/components/home/ui/MonoLabel";
import { ExternalLink } from "@/components/home/ui/ExternalLink";

/**
 * "More builds" at the foot of the case study list, set exactly as under the
 * homepage results (components/home/Results.tsx): the mono label, then the
 * builds by name (`portfolioBuilds` in config/site.ts). Builds only (spec
 * section 6): no number, no result, and no bracket placeholders here. A build
 * links out only when it has a live URL; the others are plain names, so
 * nothing looks clickable that is not.
 */
export function MoreBuilds({
  label,
  location,
  className,
}: {
  label: string;
  /** Tracking location of the build links. */
  location: string;
  className?: string;
}): React.JSX.Element {
  return (
    <div
      className={cn(
        "flex flex-col gap-y-3 border-t border-line pt-6 sm:flex-row sm:flex-wrap sm:items-baseline sm:gap-x-8",
        className,
      )}
    >
      <MonoLabel as="p">{label}</MonoLabel>
      <ul role="list" className="flex flex-wrap items-baseline gap-x-7 gap-y-2 text-[16px] leading-[1.6]">
        {portfolioBuilds.map((build) => (
          <li key={build.id}>
            {build.url ? (
              <ExternalLink
                href={build.url}
                track={{ event: "cta_click", location, props: { build: build.id } }}
                // A name in a row, not a link inside a sentence: it gets the full 44px target.
                className="min-h-11"
              >
                {build.name}
              </ExternalLink>
            ) : (
              <span className="text-ink-2">{build.name}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
