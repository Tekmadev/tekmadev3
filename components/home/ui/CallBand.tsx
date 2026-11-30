import { booking } from "@/config/home";
import { business } from "@/config/site";
import { HomeSection } from "@/components/home/ui/HomeSection";
import { ButtonLink } from "@/components/home/ui/ButtonLink";
import { LocalLink } from "@/components/home/ui/LocalLink";
import { TrackedLink } from "@/components/home/ui/TrackedLink";
import { homeType } from "@/components/home/ui/type";

const BAND_LINK =
  "-mx-2 inline-flex min-h-11 items-center rounded-[12px] px-2 text-[16px] font-medium text-on-band underline decoration-on-band/45 transition-[text-decoration-color] duration-150 hover:decoration-on-band";

/**
 * The closing call to action on every page but the homepage (Phase 4): the
 * homepage's dark band, without the calendar. "Book a call" goes to the
 * homepage booking band (/#book), where the calendar is. `location` is the
 * tracking location of every control in the band. `headingSize="section"`
 * sets the h2 at the section scale, for pages whose h1 is smaller than the
 * band scale (the case studies), so the h1 stays the largest heading.
 */
export function CallBand({
  id = "call",
  heading,
  body = booking.body,
  location,
  secondary,
  headingSize = "band",
}: {
  id?: string;
  heading: string;
  body?: string;
  location: string;
  secondary?: { label: string; href: string };
  headingSize?: "band" | "section";
}): React.JSX.Element {
  return (
    <HomeSection id={id} labelledBy={`${id}-title`} tone="band" size="M">
      <div className="lg:grid lg:grid-cols-12 lg:gap-x-6">
        <div className="lg:col-span-8">
          <h2 id={`${id}-title`} className={headingSize === "section" ? homeType.h2 : homeType.bandH2}>
            {heading}
          </h2>
          <p className="mt-6 max-w-[30em] text-[18px] leading-[1.5] text-on-band-2 text-pretty lg:mt-7 lg:text-[20px]">{body}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2 lg:mt-10">
            <ButtonLink href="/#book" variant="onBand" size="lg" icon="arrow" track={{ event: "book_call_click", location }}>
              {booking.cta.label}
            </ButtonLink>
            <LocalLink href={`tel:${business.phone.tel}`} track={{ event: "phone_click", location }} className={BAND_LINK}>
              {booking.phoneLead}&nbsp;<span className="whitespace-nowrap tabular-nums">{business.phone.display}</span>
            </LocalLink>
            {secondary ? (
              <TrackedLink href={secondary.href} track={{ event: "cta_click", location }} className={BAND_LINK}>
                {secondary.label}
              </TrackedLink>
            ) : null}
          </div>
        </div>
      </div>
    </HomeSection>
  );
}
