import Image from "next/image";
import { Mail, Phone } from "lucide-react";
import { business, footerColumns, footerCopy, navCopy } from "@/config/site";
import { CanadianBadge } from "@/components/CanadianBadge";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import { Container } from "@/components/home/ui/Container";
import { LocalLink } from "@/components/home/ui/LocalLink";

/** Under 1024px (touch) every link is a full-width row at least 44px tall; from 1024px they sit closer as text links. */
const LINK =
  "flex min-h-11 items-center text-[15px] text-ink-2 underline-offset-[3px] transition-colors duration-150 hover:text-ink hover:underline lg:inline-flex lg:min-h-0 lg:py-1";

/**
 * The site footer (Tekmadev 3.5, PHASE3_DESIGN.md section 7): the newsletter,
 * the brand column, three link columns and the colophon. Small text is ink-3,
 * never ink-4 (which fails contrast). `/#x` links follow the homepage-family
 * rule through LocalLink.
 *
 * `newsletter="after"` (the homepage family) moves the newsletter under the
 * link columns as one compact row with an outline button, so the booking band
 * just above the footer stays the page's last call to action. Every other page
 * keeps it on top.
 */
export function Footer({ newsletter = "first" }: { newsletter?: "first" | "after" }) {
  const after = newsletter === "after";
  return (
    <footer className="relative border-t border-line bg-bg text-ink">
      <Container className="py-16 md:py-20">
        {after ? null : (
          <div className="mb-14 border-b border-line pb-14">
            <NewsletterSignup />
          </div>
        )}

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-5">
            <LocalLink href="/#top" className="-ml-1 inline-flex h-12 items-center gap-3 rounded-full pl-1 pr-2">
              <Image src="/images/logo/TMD2_logo.svg" alt="" width={44} height={44} className="h-11 w-11" />
              <span className="font-display text-[26px] font-bold tracking-[-0.02em] text-ink">{business.name}</span>
            </LocalLink>
            <p className="mt-5 max-w-[26em] text-[16px] leading-[1.6] text-ink-2 text-pretty">{footerCopy.tagline}</p>

            <ul className="mt-6 flex flex-col lg:gap-1">
              <li>
                <LocalLink
                  href={`tel:${business.phone.tel}`}
                  track={{ event: "phone_click", location: "footer" }}
                  className={`${LINK} gap-2.5 tabular-nums`}
                >
                  <Phone aria-hidden strokeWidth={2} className="h-4 w-4 shrink-0 text-ink-3" />
                  {business.phone.display}
                </LocalLink>
              </li>
              <li>
                <a href={`mailto:${business.email}`} className={`${LINK} gap-2.5`}>
                  <Mail aria-hidden strokeWidth={2} className="h-4 w-4 shrink-0 text-ink-3" />
                  {business.email}
                </a>
              </li>
            </ul>

            <CanadianBadge variant="block" className="mt-8" />
          </div>

          <nav aria-label={navCopy.footerNavLabel} className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:col-span-7">
            {footerColumns.map((col) => (
              <div key={col.label}>
                <p className="text-[14px] font-semibold text-ink">{col.label}</p>
                <ul className="mt-3 flex flex-col lg:mt-4 lg:gap-1.5">
                  {col.items.map((it) => (
                    <li key={it.label}>
                      <LocalLink
                        href={it.href}
                        className={LINK}
                        track={
                          it.href === "/#book"
                            ? { event: "book_call_click", location: "footer" }
                            : it.href.startsWith("tel:")
                              ? { event: "phone_click", location: "footer" }
                              : undefined
                        }
                      >
                        {it.label}
                      </LocalLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {after ? (
          <div className="mt-14 border-t border-line pt-10">
            <NewsletterSignup variant="compact" />
          </div>
        ) : null}

        <div className="mt-14 flex flex-col gap-x-8 gap-y-1 border-t border-line pt-6 text-[14px] text-ink-3 lg:flex-row lg:flex-wrap lg:items-center">
          <p className="py-2 text-balance">
            © {new Date().getFullYear()} {business.legalName}
          </p>
          <p className="py-2 text-balance">{footerCopy.builtFrom}</p>
          <CookieSettingsButton className="inline-flex min-h-11 items-center self-start underline decoration-line-strong underline-offset-[3px] transition-colors duration-150 hover:text-ink lg:ml-auto lg:min-h-0 lg:self-auto" />
        </div>
      </Container>
    </footer>
  );
}
