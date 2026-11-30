import { about } from "@/config/about";
import { cn } from "@/lib/cn";
import { homeType } from "@/components/home/ui/type";
import { LocalLink } from "@/components/home/ui/LocalLink";

/**
 * "Tekmadev at a glance" (PHASE4_PLAN.md, the /about page): the entity facts
 * as a ruled table, label (14px ink-3) and value (15px 600 ink), the same
 * words as the footer and the schema. From 640 the label and the value share
 * a row; under 640 the label sits above its value.
 *
 * The phone number and the email address are links with a 44px target. The
 * negative margins keep that target inside the row's padding (4px clear of
 * the rule below), so a row with a link is no taller than one without from
 * 640, and 4px taller under it.
 */

const LINK =
  "-mx-2 -mb-2 -mt-3 flex min-h-11 w-fit items-center rounded-[8px] px-2 text-gold-deep underline decoration-current/40 transition-colors duration-150 hover:text-ink hover:decoration-current sm:-mb-3 dark:text-gold dark:hover:text-ink";

export function FactsTable({ className }: { className?: string }): React.JSX.Element {
  return (
    <dl className={cn("border-t border-line-strong", className)}>
      {about.facts.map((fact) => (
        <div
          key={fact.label}
          className="grid grid-cols-1 gap-y-1 border-b border-line py-3 sm:grid-cols-[176px_minmax(0,1fr)] sm:items-baseline sm:gap-x-6 sm:py-4"
        >
          <dt className={homeType.factLabel}>{fact.label}</dt>
          <dd className={cn(homeType.factValue, "text-pretty")}>
            {fact.href && fact.track === "phone" ? (
              <LocalLink
                href={fact.href}
                track={{ event: "phone_click", location: "about_facts" }}
                className={cn(LINK, "whitespace-nowrap tabular-nums")}
              >
                {fact.value}
              </LocalLink>
            ) : fact.href ? (
              <a href={fact.href} className={LINK}>
                {fact.value}
              </a>
            ) : (
              fact.value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
