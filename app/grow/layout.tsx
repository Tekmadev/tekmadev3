import Image from "next/image";
import { Phone } from "lucide-react";
import { business, navCopy } from "@/config/site";
import { growPage } from "@/config/grow";
import { ThemeToggle } from "@/components/ThemeToggle";
import { CookieSettingsButton } from "@/components/CookieSettingsButton";
import { CanadianBadge } from "@/components/CanadianBadge";
import { SkipLink } from "@/components/SkipLink";
import { Container } from "@/components/home/ui/Container";
import { LocalLink } from "@/components/home/ui/LocalLink";

/**
 * Footer links: 44px tall at every width, with 8px of side padding the
 * negative margin gives back, so a short word ("Terms") is still a 44px
 * target and the words keep their spacing.
 */
const LEGAL_LINK =
  "-mx-2 inline-flex min-h-11 items-center rounded-[8px] px-2 underline-offset-[3px] transition-colors duration-150 hover:text-ink hover:underline";

/**
 * /grow and its welcome page are where ads send people, so the chrome is
 * slimmer than the site's (PHASE4_PLAN.md 1.4 #14, 3.5.1): no site menu to
 * wander off into, one phone number, the theme toggle, and in the footer the
 * legal links and cookie settings the consent banner promises. Neither page
 * has the site nav or the site footer, so the newsletter, Guides and Blog are
 * not here either.
 *
 * The header is not fixed: it scrolls away with the page, so nothing covers
 * the form or a followed anchor. "Skip to content" is the first stop, and
 * <main id="main"> holds each page, after the header and before the footer.
 */
export default function GrowLayout({ children }: { children: React.ReactNode }) {
  const call = `${navCopy.callPrefix} ${business.phone.display}`;
  return (
    <>
      <SkipLink />
      <header>
        <Container className="flex h-16 items-center justify-between gap-3 lg:h-[72px]">
          <a
            href="/"
            aria-label={growPage.header.homeLabel}
            className="-ml-1 inline-flex h-11 shrink-0 items-center gap-2.5 rounded-full pl-1 pr-2"
          >
            {/* Eager (above the fold) but low priority, as in the site header. */}
            <Image src="/images/logo/TMD2_logo.svg" alt="" width={32} height={32} className="h-8 w-8" loading="eager" fetchPriority="low" />
            <span className="font-display text-[20px] font-bold tracking-[-0.02em] text-ink">{business.name}</span>
          </a>
          <div className="flex items-center gap-2">
            {/* Under 640px the pill reads "Call"; its name is the whole number on every width. */}
            <LocalLink
              href={`tel:${business.phone.tel}`}
              aria-label={call}
              title={call}
              track={{ event: "phone_click", location: "grow_header" }}
              className="group inline-flex h-11 items-center gap-2 whitespace-nowrap rounded-full border border-line-strong px-4 text-[15px] font-medium text-ink transition-colors duration-150 hover:border-ink/40 hover:bg-ink/[0.03]"
            >
              <Phone aria-hidden strokeWidth={2} className="h-4 w-4 shrink-0 text-ink-2" />
              <span className="hidden tabular-nums sm:inline">{business.phone.display}</span>
              <span className="sm:hidden">{growPage.header.callShort}</span>
            </LocalLink>
            <ThemeToggle className="h-11 w-11" />
          </div>
        </Container>
      </header>

      {/* Not focusable on its own: the skip link focuses it for that one jump. */}
      <main id="main" className="relative bg-bg text-ink outline-none">
        {children}
      </main>

      <footer className="border-t border-line bg-bg">
        <Container className="flex flex-col gap-y-4 py-8 text-[14px] leading-[1.45] text-ink-3 lg:flex-row lg:items-center lg:justify-between lg:gap-x-8 lg:py-10">
          <div className="flex flex-col gap-y-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-6">
            <p className="py-2 lg:py-0">
              © {new Date().getFullYear()} {business.legalName}
            </p>
            <CanadianBadge variant="inline" className="py-2 lg:py-0" />
          </div>
          <nav aria-label={growPage.footer.legalLabel}>
            <ul className="flex flex-wrap items-center gap-x-6">
              <li>
                <a href="/privacy" className={LEGAL_LINK}>
                  {growPage.footer.privacy}
                </a>
              </li>
              <li>
                <a href="/terms" className={LEGAL_LINK}>
                  {growPage.footer.terms}
                </a>
              </li>
              <li>
                <a href="/cookies" className={LEGAL_LINK}>
                  {growPage.footer.cookies}
                </a>
              </li>
              <li>
                <a href="/account-deletion" className={LEGAL_LINK}>
                  {growPage.footer.accountDeletion}
                </a>
              </li>
              <li>
                <CookieSettingsButton className={`${LEGAL_LINK} underline decoration-line-strong`} />
              </li>
            </ul>
          </nav>
        </Container>
      </footer>
    </>
  );
}
