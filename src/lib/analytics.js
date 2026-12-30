import { hasAdsConsent, isTrackingPage, trackMeta } from './meta-tracking.mjs';
import { GA_ID, startAnalytics } from './ga';

// Google Analytics 4 events for the whole conversion path. Scripts load only
// after consent; events use GA4's recommended names (login, sign_up,
// select_item, view_item_list, begin_checkout, purchase, generate_lead, share)
// so they fill the standard reports, plus a few custom ones (funnel_step,
// publish_invitation, review_rating).
// Never pass names, emails, dates or anything else typed by the couple.

export const CURRENCY = "USD";
export const PLAN_ITEMS = {
  standard: { item_id: "standard", item_name: "Standard", price: 29.9 },
  expert: { item_id: "expert", item_name: "Expert", price: 149 },
};

// Stripe plan ids ("essential", "Custom"…) and display names map to one item.
export function planItem(plan) {
  const key = String(plan || "").toLowerCase();
  return key === "custom" || key === "expert" ? PLAN_ITEMS.expert : PLAN_ITEMS.standard;
}

function once(channel, key, send) {
  const storageKey = `folde-${channel}-${key}`;
  try { if (key && localStorage.getItem(storageKey)) return; } catch {}
  if (send() !== false && key) { try { localStorage.setItem(storageKey, '1'); } catch {} }
}

export function track(event, params = {}, key) {
  if (typeof window === "undefined") return;
  try {
    if (!isTrackingPage(window.location.pathname)) return;
    let analytics = false;
    try { analytics = localStorage.getItem('folde-consent') === 'granted'; } catch {}
    if (analytics) { window[`ga-disable-${GA_ID}`] = false; startAnalytics(); }
    if (analytics && typeof window.gtag === 'function') once('ga', key, () => window.gtag('event', event, {
      ...params, page_location: window.location.origin + window.location.pathname, page_referrer: '', page_title: 'FOLDÈ Wedding',
    }));
    if (hasAdsConsent()) once('meta', key, () => {
      if (event === 'sign_up') return trackMeta('CompleteRegistration');
      if (event === 'begin_checkout') return trackMeta('InitiateCheckout', { currency: CURRENCY, value: Number(params.value) }, params.event_id);
      if (event === 'add_payment_info') return trackMeta('AddPaymentInfo', { currency: CURRENCY, value: Number(params.value) }, params.event_id);
      if (event === 'select_item' && params.item_list_id === 'collections') return trackMeta('ViewContent', { content_type: 'product', content_ids: params.items?.map(item => item.item_id).filter(id => /^[\w-]{1,80}$/.test(id)) || [] });
      if (event === 'funnel_step' && params.step_name === 'account') return trackMeta('InvitationPreview');
      if (event === 'start_customization') return trackMeta('CustomizeProduct');
      if (event === 'generate_lead') return trackMeta('Lead');
      if (event === 'view_item_list' && params.item_list_id === 'pricing') return trackMeta('ViewPricing');
      return false;
    });
    window.dispatchEvent(new CustomEvent("folde:track", { detail: { event, ...params } }));
  } catch {
    // Measurement must never break the site.
  }
}

// Sends an event once per key on this browser (purchase, sign-up…), so a
// reload or a second tab does not count it twice.
export function trackOnce(key, event, params = {}) {
  track(event, params, key);
}

// Called on Supabase's SIGNED_IN. A fresh account (created at its first
// sign-in) is a sign_up; otherwise a login. Keyed on the sign-in time so the
// same session restored on another page is not counted again.
export function trackAuth(user) {
  if (!user?.id) return;
  const signedInAt = user.last_sign_in_at || "";
  const method = user.app_metadata?.provider === "google" ? "google" : "email";
  const created = Date.parse(user.created_at || "");
  const signedIn = Date.parse(signedInAt);
  const isNew = Number.isFinite(created) && Number.isFinite(signedIn) && Math.abs(signedIn - created) < 120000;
  trackOnce(`auth-${user.id}-${signedInAt}`, isNew ? "sign_up" : "login", { method });
}
