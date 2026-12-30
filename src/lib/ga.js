export const GA_ID = 'G-G5CB9NQHZL';

// Prepares Google Analytics once, after consent. Page components report events
// before the layout's own effect runs on a first load: calling this from both
// keeps those early events in the queue instead of losing them.
export function startAnalytics() {
  if (window.__foldeGaLoaded) return;
  window.__foldeGaLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
  window.gtag('consent', 'update', { analytics_storage: 'granted' });
  const script = document.createElement('script');
  script.async = true; script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
}
