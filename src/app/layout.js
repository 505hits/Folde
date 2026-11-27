import { Inter, Zen_Old_Mincho } from "next/font/google";
import Script from "next/script";
import { headers } from "next/headers";
import "./globals.css";
import SiteLayout from "@/components/SiteLayout";
import { SITE_URL } from "@/lib/routes.mjs";
import { OG_IMAGE, organizationSchema, websiteSchema } from "@/lib/seo";
import { DatabaseProvider } from "@/context/DatabaseContext";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const zenOldMincho = Zen_Old_Mincho({
  weight: ['400', '700'],
  subsets: ["latin"],
  variable: "--font-zen",
  display: "swap",
  // Zen Old Mincho is a Japanese font split into ~120 files: preloading them all
  // cost 1-2 MB per page. Without preload the browser only fetches the files that
  // contain the characters actually displayed (latin).
  preload: false,
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "FOLDÈ Wedding | Digital Wedding Invitations", template: "%s" },
  description: "Elegant digital wedding invitations with online RSVP, photo galleries, maps and live guest management.",
  icons: { icon: "/icon.png" },
  openGraph: {
    siteName: "FOLDÈ Wedding",
    images: [OG_IMAGE],
    type: "website",
  },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
};

export default async function RootLayout({ children }) {
  const requestHeaders = await headers();
  const requestedLocale = requestHeaders.get("x-folde-locale");
  const locale = requestedLocale === "es" || requestedLocale === "fr" ? requestedLocale : "en";
  return (
    <html lang={locale} className={`${inter.variable} ${zenOldMincho.variable}`}>
      <head>
        {/* gtag.js itself is loaded by CookieConsent, only after the visitor accepts. */}
        <Script id="google-analytics" strategy="beforeInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
gtag('js', new Date());
gtag('config', 'G-G5CB9NQHZL');`}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify([organizationSchema, websiteSchema]) }}
        />
      </head>
      <body>
        <DatabaseProvider>
          <SiteLayout>{children}</SiteLayout>
        </DatabaseProvider>
      </body>
    </html>
  );
}
