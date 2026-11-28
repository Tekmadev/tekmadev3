import { cn } from "@/lib/cn";
import { homeType } from "@/components/home/ui/type";

/**
 * A section's h2 and intro. "split" (1024 and up): the h2 in columns 1 to 7,
 * the intro in 9 to 12 on the h2's last baseline. Under 1024, and for
 * "stack", the intro sits under the h2. More space below the head than inside
 * it: 48px to the content from 1024, 32px under.
 */
export function SectionHead({
  id,
  title,
  intro,
  layout = "split",
  className,
}: {
  /** The h2 id, which the section's aria-labelledby points at. */
  id: string;
  title: string;
  intro?: string;
  layout?: "split" | "stack";
  className?: string;
}) {
  const split = layout === "split";
  return (
    <div
      className={cn(
        "mb-8 grid grid-cols-1 gap-5 lg:mb-12",
        split && "lg:grid-cols-12 lg:gap-x-6 lg:items-last-baseline",
        className,
      )}
    >
      <h2 id={id} className={cn(homeType.h2, "text-ink", split && "lg:col-span-7")}>
        {title}
      </h2>
      {intro ? (
        <p className={cn(homeType.intro, "max-w-[34em]", split && "lg:col-span-4 lg:col-start-9 lg:max-w-none")}>
          {intro}
        </p>
      ) : null}
    </div>
  );
}
