import { Plus } from "lucide-react";
import { aliasesFor, anchors, faq, type FaqItem } from "@/config/home";
import { cn } from "@/lib/cn";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { homeType } from "@/components/home/ui/type";
import { FaqList } from "@/components/home/b/FaqList";
import styles from "@/components/home/b/faq.module.css";

/**
 * The FAQ (PHASE3_DESIGN.md 2.11, 5.5). `items` is faqItems(prices, goLive),
 * the same output the FAQPage JSON-LD is built from, rendered as given and
 * never re-worded here, so the page and the markup match character for
 * character.
 *
 * Native <details>: every answer is in the HTML, opens with the keyboard and
 * works without JavaScript. The first item loads open. 1024 and up: the h2 in
 * columns 1 to 4 and the list in 5 to 12; under 1024 they stack.
 */
export function HomeFAQ({ items }: { items: FaqItem[] }): React.JSX.Element {
  return (
    <HomeSection id={anchors.faq} labelledBy="faq-title" tone="bone" size="M" aliasIds={aliasesFor(anchors.faq)}>
      <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-6">
        <h2 id="faq-title" className={cn(homeType.h2, "text-ink lg:col-span-4")}>
          {faq.heading}
        </h2>
        <FaqList className="border-t border-line-strong lg:col-span-8 lg:col-start-5">
          {items.map((item, i) => (
            <details
              key={item.id}
              open={i === 0}
              data-initial={i === 0 ? "" : undefined}
              className={cn("group/faq border-b border-line last:border-b-0", styles.item)}
            >
              {/* -mx/px cancel out: the text keeps its edge while the focus ring gets 10px of air. */}
              <summary className="group/q -mx-2.5 flex min-h-11 cursor-pointer touch-manipulation select-none items-start justify-between gap-6 rounded-[12px] px-2.5 py-[22px] text-[18px] font-semibold leading-[1.3] tracking-[-0.01em] text-ink text-balance group-open/faq:pb-3 lg:text-[20px]">
                <span className="transition-transform duration-100 ease-out motion-safe:group-active/q:translate-y-px">{item.q}</span>
                {/* One line tall, so the icon centres on the question's first line at any size. */}
                <span aria-hidden className="flex h-[1.3em] shrink-0 items-center">
                  <Plus
                    strokeWidth={2}
                    className="h-5 w-5 text-ink-3 transition-[transform,color] duration-[180ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/q:text-ink group-open/faq:rotate-45"
                  />
                </span>
              </summary>
              <div className={styles.answer}>
                <p className="max-w-[62ch] pb-[22px] text-[17px] leading-[1.55] text-ink-2 text-pretty">{item.a}</p>
              </div>
            </details>
          ))}
        </FaqList>
      </div>
    </HomeSection>
  );
}
