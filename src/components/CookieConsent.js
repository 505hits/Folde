"use client";

// Preferences open only through the footer; no automatic banner or overlay.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { pagePath } from '@/lib/routes.mjs';
import { ADS_COOKIE, ADS_KEY, CONSENT_EVENT, isTrackingPage } from '@/lib/meta-tracking.mjs';

export const GA_ID = 'G-G5CB9NQHZL';
export const OPEN_EVENT = 'folde:cookies';
const COPY = {
  en: { text: 'Optional cookies stay off until you choose. Change your preferences here at any time.', analytics: 'Audience measurement (Google Analytics)', ads: 'Advertising measurement (Meta)', save: 'Save', refuse: 'Refuse all', close: 'Close', more: 'Privacy policy' },
  fr: { text: 'Les cookies facultatifs restent désactivés sans votre accord. Modifiez vos choix ici à tout moment.', analytics: 'Mesure d’audience (Google Analytics)', ads: 'Mesure publicitaire (Meta)', save: 'Enregistrer', refuse: 'Tout refuser', close: 'Fermer', more: 'Confidentialité' },
  es: { text: 'Las cookies opcionales permanecen desactivadas hasta que elijas. Cambia tus preferencias aquí cuando quieras.', analytics: 'Medición de audiencia (Google Analytics)', ads: 'Medición publicitaria (Meta)', save: 'Guardar', refuse: 'Rechazar todo', close: 'Cerrar', more: 'Privacidad' },
};

function syncAnalytics(pathname) {
  let granted = false;
  try { granted = localStorage.getItem('folde-consent') === 'granted'; } catch {}
  window[`ga-disable-${GA_ID}`] = !granted || !isTrackingPage(pathname);
  if (!granted || !isTrackingPage(pathname)) {
    window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
    return;
  }
  if (!window.__foldeGaLoaded) {
    window.__foldeGaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', GA_ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
    const script = document.createElement('script');
    script.async = true; script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(script);
  }
  window.gtag('consent', 'update', { analytics_storage: 'granted' });
  window.gtag('event', 'page_view', { page_location: window.location.origin + pathname, page_referrer: '', page_title: 'FOLDÈ Wedding' });
}

export default function CookieConsent() {
  const pathname = usePathname() || '/';
  const locale = pathname.startsWith('/fr') ? 'fr' : pathname.startsWith('/es') ? 'es' : 'en';
  const t = COPY[locale];
  const [open, setOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [ads, setAds] = useState(false);
  useEffect(() => { syncAnalytics(pathname); }, [pathname]);
  useEffect(() => {
    const reopen = () => {
      try {
        setAnalytics(localStorage.getItem('folde-consent') === 'granted');
        setAds(localStorage.getItem(ADS_KEY) === 'granted' && navigator.globalPrivacyControl !== true);
      } catch {}
      setOpen(true);
    };
    window.addEventListener(OPEN_EVENT, reopen);
    return () => window.removeEventListener(OPEN_EVENT, reopen);
  }, []);
  const save = (allowAnalytics, allowAds) => {
    allowAds = allowAds && navigator.globalPrivacyControl !== true;
    try {
      localStorage.setItem('folde-consent', allowAnalytics ? 'granted' : 'denied');
      localStorage.setItem(ADS_KEY, allowAds ? 'granted' : 'denied');
    } catch {}
    document.cookie = `${ADS_COOKIE}=${allowAds ? 'granted' : 'denied'}; Path=/; Max-Age=15552000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
    if (!allowAds) {
      window.fbq?.('consent', 'revoke');
      for (const name of ['_fbp', '_fbc', ...['source', 'medium', 'campaign', 'content', 'term'].map(key => `folde_utm_${key}`)]) {
        for (const domain of ['', `; Domain=${location.hostname}`, '; Domain=.folde-wedding.com']) document.cookie = `${name}=; Max-Age=0; Path=/${domain}`;
      }
    }
    syncAnalytics(pathname);
    window.dispatchEvent(new Event(CONSENT_EVENT));
    setOpen(false);
  };
  if (!open) return null;
  return <section aria-label="Cookies" style={{ maxWidth: 520, margin: '1rem auto', padding: '1rem', color: '#3d2b1f', background: '#fffaf4', borderRadius: 12, fontSize: '0.85rem' }}>
    <p>{t.text} <Link href={pagePath(locale, 'privacy')}>{t.more}</Link></p>
    <label style={{ display: 'block', margin: '0.75rem 0' }}><input type="checkbox" checked={analytics} onChange={e => setAnalytics(e.target.checked)} /> {t.analytics}</label>
    {process.env.NEXT_PUBLIC_META_PIXEL_ID && <label style={{ display: 'block', margin: '0.75rem 0' }}><input type="checkbox" checked={ads} onChange={e => setAds(e.target.checked)} /> {t.ads}</label>}
    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
      <button type="button" onClick={() => save(analytics, ads)}>{t.save}</button>
      <button type="button" onClick={() => save(false, false)}>{t.refuse}</button>
      <button type="button" onClick={() => setOpen(false)}>{t.close}</button>
    </div>
  </section>;
}
