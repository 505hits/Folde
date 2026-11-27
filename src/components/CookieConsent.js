"use client";

// Cookie consent for Google Analytics 4. gtag.js is only downloaded after the
// visitor accepts; until then events wait in dataLayer and nothing is sent.
// Refusing is as easy as accepting (CNIL rule). The choice is stored on this
// browser and can be changed from the footer ("Cookies").

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { pagePath } from "@/lib/routes.mjs";

export const GA_ID = "G-G5CB9NQHZL";
const KEY = "folde-consent";
export const OPEN_EVENT = "folde:cookies";

const COPY = {
  en: { text: "We use Google Analytics cookies to understand how the site is used and improve it. No advertising cookies.", accept: "Accept", refuse: "Refuse", more: "Privacy policy" },
  fr: { text: "Nous utilisons des cookies Google Analytics pour mesurer l’audience du site et l’améliorer. Aucun cookie publicitaire.", accept: "Accepter", refuse: "Refuser", more: "Politique de confidentialité" },
  es: { text: "Usamos cookies de Google Analytics para medir la audiencia del sitio y mejorarlo. Ninguna cookie publicitaria.", accept: "Aceptar", refuse: "Rechazar", more: "Política de privacidad" },
};

function loadAnalytics() {
  if (typeof window === "undefined" || window.__foldeGaLoaded) return;
  window.__foldeGaLoaded = true;
  if (typeof window.gtag === "function") window.gtag("consent", "update", { analytics_storage: "granted" });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}

// Guests opening a couple's invitation (/invite/…, or /<couple-slug>) are not
// asked: analytics stays off there unless they already accepted on FOLDÈ's site.
const SITE_PREFIXES = ["/fr", "/es", "/blog", "/checkout", "/dashboard", "/success", "/affiliate", "/collections", "/packages", "/approach", "/story", "/legal", "/privacy", "/terms", "/reset-password", "/forgot-password"];
function isGuestPage(pathname = "") {
  if (pathname === "/") return false;
  return !SITE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(prefix + "/") || (prefix === "/affiliate" && pathname.startsWith("/affiliate")));
}

export default function CookieConsent() {
  const pathname = usePathname() || "/";
  const locale = pathname.startsWith("/fr") ? "fr" : pathname.startsWith("/es") ? "es" : "en";
  const t = COPY[locale];
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let choice = null;
    try { choice = window.localStorage.getItem(KEY); } catch {}
    if (choice === "granted") { loadAnalytics(); return; }
    if (choice === "denied" || isGuestPage(pathname)) return;
    const timer = setTimeout(() => setOpen(true), 600);
    return () => clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);

  if (!open) return null;
  const decide = (granted) => {
    try { window.localStorage.setItem(KEY, granted ? "granted" : "denied"); } catch {}
    if (granted) loadAnalytics();
    else if (window.__foldeGaLoaded && typeof window.gtag === "function") window.gtag("consent", "update", { analytics_storage: "denied" });
    setOpen(false);
  };
  const button = { flex: "1 1 120px", minHeight: 44, padding: "0.6rem 1rem", borderRadius: 999, font: "inherit", fontWeight: 700, cursor: "pointer" };

  return (
    <div role="dialog" aria-live="polite" aria-label="Cookies" style={{ position: "fixed", left: 16, right: 16, bottom: 16, zIndex: 1100, maxWidth: 520, margin: "0 auto", padding: "1rem 1.1rem", borderRadius: 18, background: "#fffaf4", color: "#2c1b10", border: "1px solid rgba(201,164,107,0.4)", boxShadow: "0 18px 50px rgba(40,25,15,0.22)", fontSize: "0.86rem", lineHeight: 1.5 }}>
      <p style={{ margin: "0 0 0.8rem" }}>
        {t.text}{" "}
        <Link href={pagePath(locale, "privacy")} style={{ color: "#8a5a35", fontWeight: 600 }}>{t.more}</Link>
      </p>
      <div style={{ display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
        <button type="button" onClick={() => decide(false)} style={{ ...button, border: "1px solid #3d2b1f", background: "transparent", color: "#3d2b1f" }}>{t.refuse}</button>
        <button type="button" onClick={() => decide(true)} style={{ ...button, border: "1px solid #3d2b1f", background: "#3d2b1f", color: "#fff" }}>{t.accept}</button>
      </div>
    </div>
  );
}
