"use client";

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const CjkHeadingFont = dynamic(() => import('./CjkHeadingFont'), { ssr: false });
const CJK = /[\u3000-\u9fff\uf900-\ufaff\uff00-\uffef]/;

// Every page needs the Latin, Greek and Cyrillic letters of the heading font
// (globals.css). The rest is fetched when a Chinese or Japanese character is
// shown or typed, a couple's names for instance.
export default function HeadingFontLoader() {
  const pathname = usePathname();
  const [needed, setNeeded] = useState(false);
  useEffect(() => {
    if (needed) return;
    const check = () => { if (CJK.test(document.body.textContent)) setNeeded(true); };
    const typed = (event) => { if (CJK.test(event.target?.value || '')) setNeeded(true); };
    const timers = [300, 2500, 6000].map((delay) => setTimeout(check, delay));
    document.addEventListener('input', typed, true);
    return () => { timers.forEach(clearTimeout); document.removeEventListener('input', typed, true); };
  }, [pathname, needed]);
  return needed ? <CjkHeadingFont /> : null;
}
