import { isTrackingPage } from './meta-tracking.mjs';

// What Google Analytics may know about a page: its path, campaign tags and the
// site the visitor came from. Any other parameter (resume links, session ids)
// can hold private invitation choices and is dropped.
const CAMPAIGN = /^utm_(source|medium|campaign|content|term)$/;

export function analyticsLocation({ origin, pathname, search = '' }) {
  const kept = new URLSearchParams();
  for (const [key, value] of new URLSearchParams(search)) {
    if (CAMPAIGN.test(key) && /^[\w.\-+ ]{1,100}$/.test(value)) kept.append(key, value);
  }
  const query = kept.toString();
  return `${origin}${pathname}${query ? `?${query}` : ''}`;
}

// Only the referring site, never the full address of its page.
export function analyticsReferrer(referrer, origin) {
  try {
    const url = new URL(referrer);
    return /^https?:$/.test(url.protocol) && url.origin !== origin ? `${url.origin}/` : '';
  } catch { return ''; }
}

// The banner asks once, on public pages only. Payment pages stay clear so it
// never covers their fixed buttons.
// With a Meta Pixel in place, visitors who only answered about analytics are asked
// about advertising too; a refusal is never asked again.
export function shouldAskConsent(pathname, choice, adsChoice = null, adsAvailable = false) {
  const pendingAds = adsAvailable && choice === 'granted' && !adsChoice;
  if (((choice === 'granted' || choice === 'denied') && !pendingAds) || !isTrackingPage(pathname)) return false;
  return !isDesignPage(pathname) && !/^\/(?:(?:fr|es)\/)?(checkout|success|packages|tarifs|precios)(\/|$)/.test(pathname);
}

// Full-screen design pages: nothing may cover the invitation or its button.
export function isDesignPage(pathname = '') {
  return /^\/(collections|fr\/modeles-faire-part|es\/plantillas-invitaciones)\/[^/]+/.test(pathname);
}
