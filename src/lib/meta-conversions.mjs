import { createHash } from 'node:crypto';
import { ADS_COOKIE, readCookie, purchaseEventId } from './meta-tracking.mjs';

const hash = value => createHash('sha256').update(value).digest('hex');
const validMetaCookie = value => /^fb\.\d\.\d{10,16}\.[\w-]{1,200}$/.test(value || '');

// Store only consented attribution, not the invitation's names, date or venue.
export function checkoutTrackingMetadata(request) {
  const cookies = request.headers.get('cookie');
  if (readCookie(cookies, ADS_COOKIE) !== 'granted' || !process.env.NEXT_PUBLIC_META_PIXEL_ID) return {};
  const metadata = { meta_consent: 'granted', meta_ua: (request.headers.get('user-agent') || '').slice(0, 500) };
  for (const name of ['_fbp', '_fbc']) {
    const value = readCookie(cookies, name);
    if (validMetaCookie(value)) metadata[`meta${name}`] = value;
  }
  for (const name of ['source', 'medium', 'campaign', 'content', 'term']) {
    const value = readCookie(cookies, `folde_utm_${name}`);
    if (/^[\w.-]{1,100}$/.test(value)) metadata[`utm_${name}`] = value;
  }
  return metadata;
}

export function verifiedMetaPurchase(session) {
  if (session?.payment_status !== 'paid' || session.metadata?.meta_consent !== 'granted' || !/^cs_[\w]+$/.test(session.id || '') || !Number.isInteger(session.amount_total) || session.amount_total <= 0 || !/^[a-z]{3}$/i.test(session.currency || '')) return null;
  return { eventId: purchaseEventId(session.id), value: session.amount_total / 100, currency: session.currency.toUpperCase() };
}

export function buildPurchaseEvent(session, eventTime) {
  const purchase = verifiedMetaPurchase(session);
  if (!purchase) return null;
  const metadata = session.metadata;
  const userData = { client_user_agent: metadata.meta_ua || '' };
  if (validMetaCookie(metadata.meta_fbp)) userData.fbp = metadata.meta_fbp;
  if (validMetaCookie(metadata.meta_fbc)) userData.fbc = metadata.meta_fbc;
  // Only an opaque account identifier is hashed; no email or wedding details.
  if (metadata.userId) userData.external_id = [hash(metadata.userId)];
  if (!userData.client_user_agent || (!userData.fbp && !userData.fbc && !userData.external_id)) return null;
  return {
    event_name: 'Purchase', event_id: purchase.eventId, event_time: eventTime,
    action_source: 'website', event_source_url: 'https://folde-wedding.com/success',
    user_data: userData, custom_data: { value: purchase.value, currency: purchase.currency },
  };
}

export async function sendMetaPurchase(session, eventTime, fetcher = fetch) {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const token = process.env.META_CAPI_ACCESS_TOKEN;
  if (!/^\d+$/.test(pixelId || '') || !token) return { skipped: true };
  const event = buildPurchaseEvent(session, eventTime);
  if (!event) return { skipped: true };
  const version = process.env.META_GRAPH_API_VERSION || 'v25.0';
  if (!/^v\d+\.0$/.test(version)) throw new Error('Invalid Meta API version');
  const response = await fetcher(`https://graph.facebook.com/${version}/${pixelId}/events`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ data: [event], ...(process.env.META_TEST_EVENT_CODE ? { test_event_code: process.env.META_TEST_EVENT_CODE } : {}) }),
    signal: AbortSignal.timeout(5000),
  });
  // Never log Meta's response: it can contain identifiers. Stripe retries on 500.
  if (!response.ok) throw new Error('Meta purchase delivery failed');
  const result = await response.json();
  if (result.events_received !== 1) throw new Error('Meta purchase was not acknowledged');
  return { sent: true };
}
