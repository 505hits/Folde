"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localizeHref, pagePath } from "@/lib/routes.mjs";

// Search landing pages. Kept here (not imported) so their full text never
// reaches the browser with the footer.
const TOPICS = [
  ["landing", "Digital wedding invitations", "Faire-part de mariage numérique", "Invitaciones de boda digitales"],
  ["animated", "Animated invitations", "Faire-part animé", "Invitaciones animadas"],
  ["rsvp", "Online RSVP", "RSVP en ligne", "Confirmación online"],
  ["whatsapp", "WhatsApp invitations", "Faire-part WhatsApp", "Invitaciones por WhatsApp"],
  ["cost", "Invitation cost", "Prix d’un faire-part", "Precio de una invitación"],
];

export default function Footer() {
  const pathname = usePathname();
  const locale = pathname?.startsWith("/es") ? "es" : pathname?.startsWith("/fr") ? "fr" : "en";
  const link = (path) => localizeHref(locale, path);
  const translations = { es: {
    home: "Inicio",
    collections: "Colecciones",
    process: "Nuestro proceso",
    packages: "Planes",
    about: "Sobre FOLDÈ",
    dashboard: "Panel de boda",
    legal: "Aviso legal",
    privacy: "Política de privacidad",
    terms: "Términos y condiciones",
    rights: "Todos los derechos reservados.",
  }, fr: {
    home: "Accueil", collections: "Collections", process: "Notre méthode", packages: "Formules", about: "À propos de FOLDÈ",
    dashboard: "Tableau de bord", legal: "Mentions légales", privacy: "Politique de confidentialité", terms: "Conditions générales", rights: "Tous droits réservés.",
  }, en: {
    home: "Home",
    collections: "Collections",
    process: "Our Process",
    packages: "Packages",
    about: "About",
    dashboard: "Wedding Dashboard",
    legal: "Legal Notice",
    privacy: "Privacy Policy",
    terms: "Terms & Conditions",
    rights: "All rights reserved.",
  }};
  const t = translations[locale];
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <img src="/images/logo.png" alt="FOLDÈ Design" style={{ height: '62px', margin: '0 auto 1.5rem', display: 'block', objectFit: 'contain' }} />
        </div>
        <div className="footer-links">
          <Link href={link("/")}>{t.home}</Link>
          <Link href={link("/collections")}>{t.collections}</Link>
          <Link href={link("/blog")}>{locale === "fr" ? "Blog" : locale === "es" ? "Blog" : "Journal"}</Link>
          <Link href={link("/approach")}>{t.process}</Link>
          <Link href={link("/packages")}>{t.packages}</Link>
          <Link href={link("/story")}>{t.about}</Link>
          <Link href={link("/dashboard")}>{t.dashboard}</Link>
          <Link href={pagePath(locale, "affiliates")}>{locale === "fr" ? "Affiliation" : locale === "es" ? "Afiliados" : "Affiliates"}</Link>
        </div>
        <div className="footer-links" style={{ marginTop: '1rem' }}>
          {TOPICS.map(([key, en, fr, es]) => <Link key={key} href={pagePath(locale, key)}>{{ en, fr, es }[locale]}</Link>)}
        </div>
        <div className="footer-links" style={{ marginTop: '1rem' }}>
          <Link href="mailto:folde.wedding@gmail.com">folde.wedding@gmail.com</Link>
        </div>
        <div className="footer-links" style={{ marginTop: '0.5rem' }}>
          <Link href={pagePath(locale, "legal")}>{t.legal}</Link>
          <Link href={pagePath(locale, "privacy")}>{t.privacy}</Link>
          <Link href={pagePath(locale, "terms")}>{t.terms}</Link>
          <button type="button" onClick={() => window.dispatchEvent(new Event("folde:cookies"))} style={{ background: "none", border: 0, padding: 0, color: "inherit", font: "inherit", cursor: "pointer" }}>Cookies</button>
        </div>
        <p className="footer-copy">
          © {new Date().getFullYear()} FOLDÈ Design. {t.rights}
        </p>
      </div>
    </footer>
  );
}
