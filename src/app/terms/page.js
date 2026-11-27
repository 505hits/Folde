import LegalPage from "@/components/LegalPage";
import { legalComplete } from "@/lib/legal";
import { pageAlternates } from "@/lib/seo";

export const metadata = {
  title: { absolute: "Terms & conditions of sale | FOLDÈ Wedding" },
  description: "FOLDÈ plans, prices, delivery, withdrawal and refunds.",
  alternates: pageAlternates("en", "terms"),
  // Hidden from search until the company details in src/lib/legal.js are filled in.
  ...(legalComplete() ? {} : { robots: { index: false, follow: true } }),
};

export default function Page({ locale = "en" }) {
  return <LegalPage kind="terms" locale={locale} />;
}
