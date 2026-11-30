import type { Metadata } from "next";
import { business, notFoundCopy } from "@/config/site";
import { cn } from "@/lib/cn";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { PageHeader } from "@/components/home/ui/PageHeader";
import { ButtonLink } from "@/components/home/ui/ButtonLink";
import { LocalLink } from "@/components/home/ui/LocalLink";
import { homeType } from "@/components/home/ui/type";

/**
 * The 404 (Phase 4): the same header, type and footer as every page, so a
 * broken link still lands somewhere that looks like Tekmadev and offers the
 * two ways forward. No motion, no glow, no gradient "404". Copy lives in
 * config/site.ts `notFoundCopy`.
 *
 * Next marks the page noindex itself. The metadata export only gives the tab
 * its own title ("Page not found · Tekmadev", not the homepage's) and replaces
 * the root layout's "index, follow" robots tag, which would otherwise print
 * beside Next's noindex.
 */
export const metadata: Metadata = {
  title: notFoundCopy.metaTitle,
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <Nav />
      <main id="main" className="relative bg-bg text-ink outline-none">
        {/* From 1024 the h1 is held to 8em, so it breaks onto the same two lines in
            the fallback face shown before Geist arrives as in Geist itself: on a
            first visit nothing under it moves (it shifted 0.04 to 0.05 without). */}
        <PageHeader id="not-found" title={notFoundCopy.title} lede={notFoundCopy.body} className="lg:[&_h1]:max-w-[8em]">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <ButtonLink href="/" variant="primary" size="lg" className="w-full sm:w-auto">
              {notFoundCopy.home}
            </ButtonLink>
            <ButtonLink
              href="/#book"
              variant="secondary"
              size="lg"
              icon="arrow"
              track={{ event: "book_call_click", location: "not_found" }}
              className="w-full sm:w-auto"
            >
              {notFoundCopy.book}
            </ButtonLink>
          </div>
          <p className={cn(homeType.fine, "mt-6")}>
            {notFoundCopy.phoneLead}{" "}
            <LocalLink
              href={`tel:${business.phone.tel}`}
              track={{ event: "phone_click", location: "not_found" }}
              // A 44px tap target around the inline number, without changing the line.
              className="relative whitespace-nowrap font-medium tabular-nums text-gold-deep underline decoration-current/40 underline-offset-[3px] transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-[13px] after:content-[''] hover:text-ink hover:decoration-current dark:text-gold"
            >
              {business.phone.display}
            </LocalLink>
            .
          </p>
        </PageHeader>
      </main>
      <Footer />
    </>
  );
}
