import { cn } from "@/lib/cn";
import { homeType } from "@/components/home/ui/type";

/**
 * The few mono labels the approved reference keeps, and nothing else
 * (PHASE3_DESIGN.md 1.7): the "Show me this for" legend, "More builds", the
 * three offer card labels, "The Review Magnet", the tool labels and the
 * phone's missed-call line. Stored in sentence case and uppercased by CSS, so
 * screen readers read words.
 */
export function MonoLabel({
  as: Tag = "span",
  tone = "muted",
  id,
  className,
  children,
}: {
  as?: "span" | "p" | "div" | "legend" | "dt";
  tone?: "muted" | "gold";
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tag id={id} className={cn(homeType.mono, tone === "gold" ? "text-gold-deep" : "text-ink-3", className)}>
      {children}
    </Tag>
  );
}
