import LegalPage from "@/components/LegalPage";
import { legalComplete } from "@/lib/legal";
import { pageAlternates } from "@/lib/seo";

export const metadata = {
  title: { absolute: "Privacy policy | FOLDÈ Wedding" },
  description: "What personal data FOLDÈ collects, why, who processes it and how to exercise your rights.",
  alternates: pageAlternates("en", "privacy"),
  // Hidden from search until the company details in src/lib/legal.js are filled in.
  ...(legalComplete() ? {} : { robots: { index: false, follow: true } }),
};

export default function Page({ locale = "en" }) {
  return <LegalPage kind="privacy" locale={locale} />;
}
