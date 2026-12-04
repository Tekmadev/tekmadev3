import { booking } from "@/config/home";
import { business } from "@/config/site";
import { ExternalLink } from "@/components/home/ui/ExternalLink";
import { LocalLink } from "@/components/home/ui/LocalLink";

/**
 * "The calendar did not load. Book on our booking page, or call
 * 1-866-966-1988." Laid over the calendar's reserved box at the same height,
 * so nothing moves. The box is a light card by day and a dark one at night,
 * so links and focus rings use the page's own tokens here, not the band's.
 * The link text never names the booking tool. `location` is the tracking
 * location of both links: the homepage band keeps "band_fallback"; the
 * /grow welcome page passes its own.
 */
export function CalendarFallback({ location = "band_fallback" }: { location?: string }) {
  const f = booking.fallback;
  return (
    <div className="flex h-full items-center justify-center rounded-2xl border border-line-strong bg-surface px-6 py-10 text-center [--focus-ring:var(--color-focus)] sm:px-10">
      <p className="max-w-[24em] text-[17px] leading-[1.55] text-ink-2 text-pretty">
        {f.before}{" "}
        <ExternalLink href={business.booking.url} track={{ event: "book_call_click", location }}>
          {f.link}
        </ExternalLink>
        {f.after}{" "}
        <LocalLink
          href={`tel:${business.phone.tel}`}
          track={{ event: "phone_click", location }}
          className="whitespace-nowrap tabular-nums text-gold-deep underline decoration-current/40 transition-colors duration-150 hover:text-ink hover:decoration-current dark:text-gold"
        >
          {business.phone.display}
        </LocalLink>
        .
      </p>
    </div>
  );
}
