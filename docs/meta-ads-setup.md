# Meta measurement

All optional measurement stays off without consent. A small banner asks once
(not on checkout, success or pricing pages). It names Google Analytics, and Meta
too once NEXT_PUBLIC_META_PIXEL_ID is set; Choose accepts them separately. There is no language suggestion. Cookies in the footer opens
inline preferences with independent analytics and advertising choices. Existing GA
consent never opts anyone into Meta. Header language links are unchanged.

Set these deployment variables after creating the Meta dataset:

```
NEXT_PUBLIC_META_PIXEL_ID=
META_CAPI_ACCESS_TOKEN=
META_GRAPH_API_VERSION=v25.0
# Test only; remove before collecting live campaign events:
META_TEST_EVENT_CODE=
```

The token is server-only. Never put it in a NEXT_PUBLIC variable or Git.
Configure the Stripe webhook for checkout.session.completed and
checkout.session.async_payment_succeeded (existing affiliate events stay intact).
The webhook must have STRIPE_WEBHOOK_SECRET configured. Tracking failures return
500 so Stripe retries; the event ID is stable per checkout session.

Browser events: PageView, ViewContent on design selection, CustomizeProduct
on continuing creation, Lead once the preview is saved, ViewPricing on pricing, InvitationPreview on reaching the account step,
CompleteRegistration for a new account, InitiateCheckout after payment Elements
is ready (or a hosted Stripe URL is returned), and Purchase after authenticated
server verification. Only paid Stripe sessions with checkout-time ad consent
produce server Purchase events. Pixel and CAPI share purchase_<session_id>.
Value and currency come from Stripe, never the browser. UTM source, medium,
campaign, content and term are retained in Stripe metadata only with ad consent.

Blocking points, GA4 only: funnel_error (reason), auth_start, auth_error,
paywall_cta_click, checkout_closed, checkout_error, payment_failed, cta_click
(target and page area) and scroll_depth. Meta also receives AddPaymentInfo.

No tracking on guest invitations, unknown couple slugs, guest uploads, galleries
or dashboard. No names, emails, dates, venues or guest data are sent to Meta.
Auto-configuration is disabled on Pixel. Resume links containing private
invitation choices never load Pixel. Server matching uses consented fbp/fbc,
browser user agent and a SHA-256 account ID; no raw account ID or email.

Checkout-time consent is a snapshot in Stripe metadata: later cookie withdrawal
stops browser events and future checkout attribution, but cannot recall a webhook
already queued for that checkout. Refunds are not reported as new purchases.

Before live ads: grant advertising consent through footer preferences, use Meta
Test Events and a Stripe test payment, verify one deduplicated Purchase with the
actual amount/currency, test denied consent, reload /success, and remove the Meta
test code. Disable GA4 Enhanced Measurement automatic history/page/form tracking
in the GA data stream; this app sends manual sanitized page views and events.

## Password authentication

Only Google and email/password sign-in are offered; no signInWithOtp calls remain.
Supabase hosted Auth must have **Confirm email disabled** under Authentication
> Sign In / Providers > Email. This is a hosted Auth setting, not something a
client-side signUp option can disable. Without it new users still get a
confirmation email and no session. Do not auto-confirm arbitrary existing
accounts or use the service role to bypass password verification. Existing
unconfirmed accounts need a separate deliberate recovery/confirmation decision.
No passwords are written to local/session storage or analytics.
