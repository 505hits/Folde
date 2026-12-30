"use client";

import { useEffect, useRef, useState } from 'react';

// Runs once the page has finished loading and the browser is idle, or earlier
// when the element comes close to the screen after the first paint.
export function useAfterFirstPaint(ref) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (ready) return;
    let idle, timer, observer;
    const go = () => setReady(true);
    const whenIdle = () => { idle = window.requestIdleCallback ? requestIdleCallback(go, { timeout: 2000 }) : setTimeout(go, 200); };
    if (document.readyState === 'complete') whenIdle();
    else window.addEventListener('load', whenIdle, { once: true });
    // A very slow image must not hold everything else back for ever.
    timer = setTimeout(go, 6000);
    const watch = () => {
      if (!ref.current || typeof IntersectionObserver === 'undefined') return;
      observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) go(); }, { rootMargin: '400px 200px' });
      observer.observe(ref.current);
    };
    // Scrolling means the visitor is ahead of the background loading.
    window.addEventListener('scroll', watch, { once: true, passive: true });
    return () => {
      clearTimeout(timer); observer?.disconnect();
      window.removeEventListener('load', whenIdle); window.removeEventListener('scroll', watch);
      if (idle) (window.cancelIdleCallback || clearTimeout)(idle);
    };
  }, [ready, ref]);
  return [ready, setReady];
}

// Shows `placeholder` until then; `children` is a function so nothing inside is
// even prepared before its turn. It receives true after an early tap.
export default function AfterFirstPaint({ placeholder, children, style }) {
  const ref = useRef(null);
  const [tapped, setTapped] = useState(false);
  const [ready, setReady] = useAfterFirstPaint(ref);
  return <div ref={ref} style={style} onClick={ready ? undefined : () => { setTapped(true); setReady(true); }}>
    {ready ? children(tapped) : placeholder}
  </div>;
}
