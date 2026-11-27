import LegalPage from "@/components/LegalPage";
import { legalComplete } from "@/lib/legal";
import { pageAlternates } from "@/lib/seo";

export const metadata = {
  title: { absolute: "Legal notice | FOLDÈ Wedding" },
  description: "Publisher, host and contact details of folde-wedding.com.",
  alternates: pageAlternates("en", "legal"),
  // Hidden from search until the company details in src/lib/legal.js are filled in.
  ...(legalComplete() ? {} : { robots: { index: false, follow: true } }),
};

export default function Page({ locale = "en" }) {
  return <LegalPage kind="legal" locale={locale} />;
}
