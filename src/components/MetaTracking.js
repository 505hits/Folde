"use client";
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { CONSENT_EVENT, hasAdsConsent, isTrackingPage, captureAdAttribution, rememberLanding, trackMeta } from '@/lib/meta-tracking.mjs';

export default function MetaTracking() {
  const pathname = usePathname();
  useEffect(() => {
    let sent = false;
    rememberLanding(window.location.search);
    const page = () => {
      if (!hasAdsConsent() || !isTrackingPage(pathname || '')) { window.fbq?.('consent', 'revoke'); return; }
      captureAdAttribution();
      if (!sent) sent = trackMeta('PageView');
    };
    page();
    window.addEventListener(CONSENT_EVENT, page);
    return () => window.removeEventListener(CONSENT_EVENT, page);
  }, [pathname]);
  return null;
}
