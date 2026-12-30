"use client";

// Follows the customer journey between the named funnel steps: which button led
// where, and how far a page was read. Sends page areas only, never typed text.
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { track } from '@/lib/analytics';
import { ctaTarget } from '@/lib/journey.mjs';

function area(element) {
  if (element.closest('header')) return 'header';
  if (element.closest('footer')) return 'footer';
  if (element.closest('[class*="mobile-nav"]')) return 'mobile_menu';
  const block = element.closest('section[id]');
  if (block) return block.id.slice(0, 40);
  const position = (element.getBoundingClientRect().top + window.scrollY) / document.documentElement.scrollHeight;
  return position < 0.1 ? 'top' : position < 0.5 ? 'upper_half' : 'lower_half';
}

export default function JourneyTracking() {
  const pathname = usePathname();
  useEffect(() => {
    const click = (event) => {
      const link = event.target.closest?.('a[href]');
      const target = link && ctaTarget(link.getAttribute('href'));
      if (target) track('cta_click', { cta_target: target, cta_location: area(link) });
    };
    const reached = new Set();
    // Just after a page change the scroll position is still the previous page's.
    const openedAt = performance.now();
    const scroll = () => {
      if (performance.now() - openedAt < 800) return;
      const height = document.documentElement.scrollHeight;
      if (height < window.innerHeight * 1.5) return;
      const seen = (window.scrollY + window.innerHeight) / height * 100;
      for (const mark of [25, 50, 75, 90]) if (seen >= mark && !reached.has(mark)) { reached.add(mark); track('scroll_depth', { percent: mark }); }
    };
    document.addEventListener('click', click, true);
    window.addEventListener('scroll', scroll, { passive: true });
    return () => { document.removeEventListener('click', click, true); window.removeEventListener('scroll', scroll); };
  }, [pathname]);
  return null;
}
