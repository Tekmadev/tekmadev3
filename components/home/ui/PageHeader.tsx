import { cn } from "@/lib/cn";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { homeType } from "@/components/home/ui/type";

/**
 * The first section of every page but the homepage (Phase 4): the page's one
 * h1, its lede and its actions, clear of the fixed site header. Columns 1 to 9
 * from 1024px, one column under. Bone, like every first section.
 */
export function PageHeader({
  id = "page",
  title,
  lede,
  children,
  className,
}: {
  /** Section id; the h1 is `${id}-title`. */
  id?: string;
  title: string;
  /** Inline content only: it renders inside a <p>. */
  lede?: React.ReactNode;
  /** Actions or a fine-print line, under the lede. */
  children?: React.ReactNode;
  className?: string;
}): React.JSX.Element {
  return (
    <HomeSection id={id} labelledBy={`${id}-title`} size="top" className={className}>
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-9">
          <h1 id={`${id}-title`} className={cn(homeType.pageH1, "text-ink")}>
            {title}
          </h1>
          {lede ? <p className={cn(homeType.lede, "mt-6 max-w-[34em] lg:mt-7")}>{lede}</p> : null}
          {children ? <div className="mt-8 lg:mt-10">{children}</div> : null}
        </div>
      </div>
    </HomeSection>
  );
}
