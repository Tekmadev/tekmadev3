import { aliasesFor, anchors, faq, type FaqItem } from "@/config/home";
import { cn } from "@/lib/cn";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { homeType } from "@/components/home/ui/type";
import { FaqDisclosure } from "@/components/home/ui/FaqDisclosure";

/**
 * The FAQ (PHASE3_DESIGN.md 2.11, 5.5). `items` is faqItems(prices, goLive),
 * the same output the FAQPage JSON-LD is built from, rendered as given and
 * never re-worded here, so the page and the markup match character for
 * character.
 *
 * The list is the shared FaqDisclosure (native <details>: every answer is in
 * the HTML, opens with the keyboard and works without JavaScript; the first
 * item loads open). 1024 and up: the h2 in columns 1 to 4 and the list in 5
 * to 12; under 1024 they stack.
 */
export function HomeFAQ({ items }: { items: FaqItem[] }): React.JSX.Element {
  return (
    <HomeSection id={anchors.faq} labelledBy="faq-title" tone="bone" size="M" aliasIds={aliasesFor(anchors.faq)}>
      <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-12 lg:gap-x-6">
        <h2 id="faq-title" className={cn(homeType.h2, "text-ink lg:col-span-4")}>
          {faq.heading}
        </h2>
        <FaqDisclosure items={items} className="border-t border-line-strong lg:col-span-8 lg:col-start-5" />
      </div>
    </HomeSection>
  );
}
