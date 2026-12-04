import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { JsonLd } from "@/components/JsonLd";
import { PublicChrome } from "@/components/PublicChrome";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import { NavProgress } from "@/components/NavProgress";
import { getLoaderSettings } from "@/lib/site-settings";
import { loaderCssVars } from "@/config/loader";
import { organizationJsonLd, personJsonLd, websiteJsonLd } from "@/lib/seo";
import { brand, business, theme, themeDark } from "@/config/site";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const geistDisplay = Geist({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["700", "800", "900"],
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500"],
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: theme.bg },
    { media: "(prefers-color-scheme: dark)", color: themeDark.bg },
  ],
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(business.url),
  title: {
    default: `${business.name}. ${brand.slogan}`,
    template: `%s · ${business.name}`,
  },
  // The short line, sized for a search snippet. `business.description` is the
  // long company description, kept for JSON-LD and llms.txt (3.5 plan, 4.1).
  description: brand.subhead,
  applicationName: business.name,
  authors: [{ name: business.legalName, url: business.url }],
  publisher: business.legalName,
  creator: business.legalName,
  category: "Business Services",
  keywords: [...brand.keywords],
  // No canonical here on purpose. A default at the root is inherited by every
  // page that forgets its own, which quietly told Google that the 404 page, the
  // login page and anything new were copies of the homepage. Each page sets its
  // own. No hreflang either: one language, one URL.
  formatDetection: { email: false, address: false, telephone: false },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    siteName: business.name,
    url: business.url,
    title: brand.slogan,
    description: brand.subhead,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: brand.slogan,
    description: brand.subhead,
    creator: business.social.twitter,
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    other: [
      { rel: "android-chrome", url: "/android-chrome-192x192.png", sizes: "192x192" },
      { rel: "android-chrome", url: "/android-chrome-512x512.png", sizes: "512x512" },
    ],
  },
  manifest: "/manifest.webmanifest",
  referrer: "origin-when-cross-origin",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // The loader's look, tuned in Admin, Loader. Cached, never a per-visit read.
  const loader = loaderCssVars(await getLoaderSettings());
  return (
    // data-scroll-behavior="smooth": in-page anchors glide (globals.css), but
    // Next 16 jumps instantly on route changes instead of gliding from the old
    // scroll position (upgrade guide, "Scroll Behavior Override").
    // suppressHydrationWarning: the pre-paint script below adds the `dark`
    // class and `data-motion` before React hydrates <html>.
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geist.variable} ${geistDisplay.variable} ${geistMono.variable}`}
      style={loader as React.CSSProperties}
    >
      <body className="bg-bg text-ink antialiased">
        {/* Before first paint: the theme (light unless the visitor chose
            dark), and `data-motion` when JS runs and reduced motion is off.
            Only under data-motion may a component hide content it is about to
            animate (the hero demo), so without JS, or with reduced motion,
            everything is visible from the first paint and nothing shifts. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var d=document.documentElement;try{if(localStorage.getItem('theme')==='dark'){d.classList.add('dark')}}catch(e){}try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.setAttribute('data-motion','')}}catch(e){}})();`,
          }}
        />
        {/* Without JavaScript. Every page renders inside the root loading
            boundary (app/loading.tsx), so a static page reaches the browser
            as the loader plus the finished page in a hidden segment that a
            script swaps in. With scripts off nothing swaps it, and the
            visitor would see the loader forever: show the finished page and
            hide the loader instead. Browsers that run scripts read noscript
            as text, so this never applies to them. The reveal sits in the
            base layer because Tailwind's preflight hides [hidden] there with
            !important, and an important rule in a layer beats an unlayered one. */}
        <noscript>
          <style
            dangerouslySetInnerHTML={{
              __html: `@layer base{[hidden][id^='S:']{display:block!important}}template[id^='B:']+*{display:none!important}`,
            }}
          />
        </noscript>
        <JsonLd data={organizationJsonLd} />
        <JsonLd data={personJsonLd} />
        <JsonLd data={websiteJsonLd} />
        {/* useSearchParams needs a boundary, or every static page would render on the client. */}
        <Suspense fallback={null}>
          <NavProgress />
        </Suspense>
        {children}
        <PublicChrome />
        <SiteAnalytics />
      </body>
    </html>
  );
}
