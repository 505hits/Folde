import { Inter, Zen_Old_Mincho } from "next/font/google";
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
        {/* Measurement scripts load only after an explicit preferences choice. */}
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
