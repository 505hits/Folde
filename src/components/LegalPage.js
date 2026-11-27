import { legalPage, LEGAL_INFO } from "@/lib/legal";

const UPDATED = { en: "Last updated", fr: "Dernière mise à jour", es: "Última actualización" };

export default function LegalPage({ kind, locale = "en" }) {
  const page = legalPage(kind, locale);
  const date = new Date(`${LEGAL_INFO.updated}T12:00:00Z`).toLocaleDateString(locale === "en" ? "en-US" : locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <div className="container" style={{ maxWidth: 760, padding: "7rem 16px 5rem" }}>
      <h1 className="heading-lg" style={{ marginBottom: "0.5rem" }}>{page.title}</h1>
      <p style={{ color: "var(--color-muted)", marginBottom: "2.5rem" }}>{UPDATED[locale] || UPDATED.en} : {date}</p>
      {page.sections.map((section) => (
        <section key={section.heading} style={{ marginBottom: "2rem", lineHeight: 1.7 }}>
          <h2 style={{ fontFamily: "var(--font-heading)", fontWeight: 400, fontSize: "1.4rem", marginBottom: "0.6rem" }}>{section.heading}</h2>
          <div dangerouslySetInnerHTML={{ __html: section.body }} />
        </section>
      ))}
    </div>
  );
}
