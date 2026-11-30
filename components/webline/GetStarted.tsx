import { cn } from "@/lib/cn";
import { fillWebline, webline, type WeblineMoney } from "@/config/webline";
import { business } from "@/config/site";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { LocalLink } from "@/components/home/ui/LocalLink";
import { homeType } from "@/components/home/ui/type";
import { CheckoutButton } from "@/components/webline/CheckoutButton";
import { keepFigures } from "@/components/webline/typeset";

/** A text link on the dark band: on-band ink, a soft underline that firms up on hover, a 44px row. */
const BAND_LINK =
  "-mx-2 inline-flex min-h-11 items-center rounded-[12px] px-2 text-[16px] font-medium text-on-band underline decoration-on-band/45 transition-[text-decoration-color] duration-150 hover:decoration-on-band";

/**
 * The closing band on /webline (PHASE4_PLAN 3.1, section 10): ink by day and
 * the warm gold tint at night, like the homepage booking band. The buy button
 * is the band's one filled control; under it the pay line (only under a
 * printed price) and the three things in writing, then the phone and "Book a
 * call" as text links. While Webline cannot be bought, the button already is
 * "Book a call to get started", so the second "Book a call" link is left out.
 * `#get-started` is what the phone buy bar watches: it steps aside here.
 */
export function GetStarted({
  productId,
  purchasable,
  money,
}: {
  productId: string;
  purchasable: boolean;
  money: WeblineMoney | null;
}): React.JSX.Element {
  const f = webline.finalCta;
  const body = keepFigures(money?.monthly ? fillWebline(f.body, money) : f.bodyNoCare);
  const payLine = money ? keepFigures(money.monthly ? fillWebline(f.payLine, money) : f.payLineNoCare) : null;
  return (
    <HomeSection id="get-started" labelledBy="get-started-title" tone="band" size="L">
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-8">
          <h2 id="get-started-title" className={homeType.bandH2}>
            {f.heading}
          </h2>
          <p className="mt-6 max-w-[30em] text-[18px] leading-[1.5] text-on-band-2 text-pretty lg:mt-7 lg:text-[20px]">{body}</p>

          <div className="mt-8 lg:mt-10">
            <CheckoutButton productId={productId} purchasable={purchasable} variant="band" size="pillLg" location="final">
              {money ? fillWebline(f.ctaWithPrice, money) : f.cta}
            </CheckoutButton>
            {payLine ? <p className="mt-4 text-[15px] leading-[1.45] text-on-band-2 text-pretty">{payLine}</p> : null}
            {/* One line from 640 with middle dots; one item per line on phones, so no line starts or ends on a dot. */}
            <ul
              role="list"
              className={cn(
                // Under the pay line it joins it; with no pay line it keeps the line's distance from the button.
                payLine ? "mt-2" : "mt-4",
                "flex flex-col gap-y-1 text-[15px] leading-[1.45] text-on-band-2 sm:flex-row sm:flex-wrap",
              )}
            >
              {f.reassurance.map((item, i) => (
                <li key={item}>
                  {i > 0 ? (
                    <span aria-hidden className="mx-2 hidden sm:inline">
                      ·
                    </span>
                  ) : null}
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-7 gap-y-2 lg:mt-8">
            <LocalLink href={`tel:${business.phone.tel}`} track={{ event: "phone_click", location: "webline_final" }} className={BAND_LINK}>
              {f.phoneLead}&nbsp;<span className="whitespace-nowrap tabular-nums">{business.phone.display}</span>
            </LocalLink>
            {purchasable ? (
              <LocalLink href="/#book" track={{ event: "book_call_click", location: "webline_final" }} className={BAND_LINK}>
                {f.book}
              </LocalLink>
            ) : null}
          </div>
        </div>
      </div>
    </HomeSection>
  );
}
