"use client";

// Offers the French or Spanish version to visitors of an English page whose
// browser prefers that language. It never redirects (Google advises against
// automatic language redirects); the choice is remembered on this browser.

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PAGE_SLUGS, equivalentPath } from "@/lib/routes.mjs";
import { track } from "@/lib/analytics";

const KEY = "folde-language-suggest";
const COPY = {
  fr: { text: "Ce site existe aussi en français.", yes: "Voir en français", no: "Rester en anglais", close: "Fermer" },
  es: { text: "Esta web también está en español.", yes: "Ver en español", no: "Seguir en inglés", close: "Cerrar" },
};

// English marketing pages only: never on invitations, checkout or the dashboard.
function isEnglishMarketingPage(pathname = "") {
  if (pathname === "/" || pathname === "/blog" || pathname.startsWith("/blog/")) return true;
  return Object.values(PAGE_SLUGS).some((slugs) => slugs.en && pathname === `/${slugs.en}`);
}

export default function LanguageSuggest() {
  const pathname = usePathname();
  const [target, setTarget] = useState(null);

  useEffect(() => {
    if (!isEnglishMarketingPage(pathname)) return;
    let dismissed = false;
    try { dismissed = window.localStorage.getItem(KEY) === "dismissed"; } catch {}
    if (dismissed) return;
    const preferred = (navigator.languages || [navigator.language]).map((lang) => String(lang).slice(0, 2).toLowerCase());
    const first = preferred.find((lang) => ["en", "fr", "es"].includes(lang));
    const timer = setTimeout(() => setTarget(first === "fr" || first === "es" ? first : null));
    return () => clearTimeout(timer);
  }, [pathname]);

  if (!target || !isEnglishMarketingPage(pathname)) return null;
  const t = COPY[target];
  const dismiss = () => { try { window.localStorage.setItem(KEY, "dismissed"); } catch {} setTarget(null); track("language_suggest", { action: "dismiss", language: target }); };

  return (
    <div role="region" aria-label={t.text} style={{ position: "fixed", left: "50%", top: 124, transform: "translateX(-50%)", zIndex: 1050, width: "min(calc(100% - 32px), 460px)", display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center", padding: "0.8rem 1rem", borderRadius: 16, background: "#2c1b10", color: "#f6ece0", boxShadow: "0 14px 40px rgba(0,0,0,0.28)", fontSize: "0.88rem" }}>
      <span style={{ flex: "1 1 180px" }}>{t.text}</span>
      <Link href={equivalentPath(pathname, target)} onClick={() => { try { window.localStorage.setItem(KEY, "dismissed"); } catch {} track("language_suggest", { action: "switch", language: target }); }} style={{ padding: "0.5rem 0.9rem", borderRadius: 999, background: "linear-gradient(135deg,#e0bd82,#b98a4c)", color: "#22150c", fontWeight: 700, textDecoration: "none", whiteSpace: "nowrap" }}>
        {t.yes}
      </Link>
      <button type="button" onClick={dismiss} style={{ padding: "0.5rem 0.4rem", border: 0, background: "none", color: "#d6b37a", font: "inherit", fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>
        {t.no}
      </button>
    </div>
  );
}
