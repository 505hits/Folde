// No wedding fields, guest data, arbitrary URLs or form values enter this module.
export const ADS_COOKIE = 'folde-ads-consent';
export const ADS_KEY = 'folde-ads-consent';
export const CONSENT_EVENT = 'folde:consent-changed';
export const purchaseEventId = sessionId => `purchase_${sessionId}`;

export function readCookie(header, name) {
  const value = String(header || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${name}=`))?.slice(name.length + 1);
  try { return decodeURIComponent(value || ''); } catch { return ''; }
}

export function isTrackingPage(path = '') {
  const page = path.replace(/^\/(fr|es)(?=\/|$)/, '') || '/';
  if (/^\/(invite|dashboard|guest-gallery|guest-upload|api)(\/|$)/.test(page)) return false;
  return page === '/' || /^\/(blog|checkout|success|collections|modeles-faire-part|plantillas-invitaciones|packages|tarifs|precios|approach|notre-methode|como-trabajamos|story|notre-histoire|nuestra-historia|privacy|confidentialite|privacidad|legal|mentions-legales|aviso-legal|terms|cgv|condiciones|faire-part-mariage-numerique|invitaciones-de-boda-digitales|kissing-couple-wedding-invitation|affiliates|affiliation|afiliados|digital-wedding-invitations|animated-wedding-invitations|faire-part-mariage-anime|invitaciones-de-boda-animadas|online-wedding-rsvp|rsvp-mariage-en-ligne|confirmacion-asistencia-boda-online|whatsapp-wedding-invitations|faire-part-mariage-whatsapp|invitaciones-de-boda-whatsapp|digital-wedding-invitation-cost|prix-faire-part-mariage-numerique|precio-invitaciones-de-boda-digitales)(\/|$)/.test(page);
}

export function hasAdsConsent() {
  if (typeof window === 'undefined' || navigator.globalPrivacyControl === true) return false;
  return readCookie(document.cookie, ADS_COOKIE) === 'granted';
}

// The ad click arrives in the first address only. Kept in memory (never stored)
// so a visitor who accepts a page or two later is still credited to the ad.
let landing = '';
export function rememberLanding(search = '') {
  if (!landing && /[?&](utm_\w+|fbclid)=/.test(search)) landing = search;
  return landing;
}

function safeBrowserPage() {
  if (!isTrackingPage(window.location.pathname)) return false;
  // Pixel reads the document URL itself. Do not load it on private resume links.
  return [...new URLSearchParams(window.location.search).keys()].every(key => /^(utm_(source|medium|campaign|content|term|id)|fbclid|session_id|theme|template|plan|step|continue)$/.test(key)) && !window.location.hash;
}

export function initMetaPixel() {
  const id = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  if (!/^\d+$/.test(id || '') || !hasAdsConsent() || !safeBrowserPage()) return false;
  if (!window.fbq) {
    const fbq = function () { if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments); else fbq.queue.push(arguments); };
    fbq.queue = []; fbq.loaded = true; fbq.version = '2.0'; fbq.push = fbq;
    window.fbq = fbq; window._fbq = fbq;
    fbq('consent', 'grant');
    fbq('set', 'autoConfig', false, id);
    fbq('init', id);
    const script = document.createElement('script');
    script.async = true; script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
  } else window.fbq('consent', 'grant');
  return true;
}

export function trackMeta(name, data = {}, eventId) {
  try {
    if (!initMetaPixel()) return false;
    const standard = ['PageView', 'ViewContent', 'CustomizeProduct', 'Lead', 'CompleteRegistration', 'InitiateCheckout', 'AddPaymentInfo', 'Purchase'];
    window.fbq(standard.includes(name) ? 'track' : 'trackCustom', name, data, { eventID: eventId || crypto.randomUUID() });
    return true;
  } catch { return false; } // Measurement must never affect checkout.
}

export function trackMetaPurchase(purchase) {
  if (!purchase?.eventId || !Number.isFinite(purchase.value) || !/^[A-Z]{3}$/.test(purchase.currency || '')) return;
  try {
    const key = `folde-meta-${purchase.eventId}`;
    if (localStorage.getItem(key)) return;
    if (trackMeta('Purchase', { value: purchase.value, currency: purchase.currency }, purchase.eventId)) localStorage.setItem(key, '1');
  } catch { /* Storage can be blocked. The shared event ID still deduplicates. */ }
}

export function captureAdAttribution() {
  if (!process.env.NEXT_PUBLIC_META_PIXEL_ID || !hasAdsConsent() || !isTrackingPage(window.location.pathname)) return;
  const params = new URLSearchParams(rememberLanding(window.location.search) || window.location.search);
  const write = (name, value) => { document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=7776000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`; };
  const click = params.get('fbclid');
  if (/^[\w-]{1,440}$/.test(click || '')) {
    const previous = readCookie(document.cookie, '_fbc');
    if (!previous.endsWith(`.${click}`)) write('_fbc', `fb.1.${Date.now()}.${click}`);
  }
  for (const name of ['source', 'medium', 'campaign', 'content', 'term']) {
    const value = params.get(`utm_${name}`);
    if (/^[\w.-]{1,100}$/.test(value || '')) write(`folde_utm_${name}`, value);
  }
}
