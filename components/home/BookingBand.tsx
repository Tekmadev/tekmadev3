import { aliasesFor, anchors, booking } from "@/config/home";
import { business } from "@/config/site";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { LocalLink } from "@/components/home/ui/LocalLink";
import { homeType } from "@/components/home/ui/type";
import { BandCta } from "@/components/home/b/BandCta";
import { CalendarSlot } from "@/components/home/b/CalendarSlot";
import { CalendarFallback } from "@/components/home/b/CalendarFallback";

/**
 * The booking band (PHASE3_DESIGN.md 2.12, 5.5): the one dark band on the
 * page, ink by day and the warm gold tint at night (never bone, which would
 * flash). Every site-wide "/#book" link lands here, so the id stays `book`.
 *
 * 1024 and up: the heading, the body and the two actions in columns 1 to 6,
 * vertically centred against the live calendar in columns 7 to 12. Under
 * 1024: the text, then the calendar. The calendar's 720px box is reserved
 * before it loads, so nothing shifts when it arrives.
 */
export function BookingBand(): React.JSX.Element {
  return (
    <HomeSection id={anchors.book} labelledBy="book-title" tone="band" size="L" aliasIds={aliasesFor(anchors.book)}>
      <div className="grid grid-cols-1 gap-y-12 md:gap-y-14 lg:grid-cols-12 lg:items-center lg:gap-x-6">
        <div className="lg:col-span-6 lg:pr-12">
          <h2 id="book-title" className={homeType.bandH2}>
            {booking.heading}
          </h2>
          <p className="mt-6 max-w-[30em] text-[18px] leading-[1.5] text-on-band-2 text-pretty lg:mt-7 lg:text-[20px]">
            {booking.body}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2 lg:mt-10">
            <BandCta />
            <LocalLink
              href={`tel:${business.phone.tel}`}
              track={{ event: "phone_click", location: "band" }}
              className="-mx-2 inline-flex min-h-11 items-center rounded-[12px] px-2 text-[16px] font-medium text-on-band underline decoration-on-band/45 transition-[text-decoration-color] duration-150 hover:decoration-on-band"
            >
              {booking.phoneLead}&nbsp;<span className="whitespace-nowrap tabular-nums">{business.phone.display}</span>
            </LocalLink>
          </div>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <CalendarSlot>
            <noscript>
              <div className="absolute inset-0">
                <CalendarFallback />
              </div>
            </noscript>
          </CalendarSlot>
        </div>
      </div>
    </HomeSection>
  );
}
