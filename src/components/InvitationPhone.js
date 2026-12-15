"use client";

import { useEffect, useRef } from 'react';
import styles from './invitation-phone.module.css';

// A real mobile browsing context: media queries, vw and vh must use the phone,
// never the width/height of the pricing page around it.
export default function InvitationPhone({ data, title }) {
  const screenRef = useRef(null);
  const frameRef = useRef(null);
  const dataRef = useRef(data);
  dataRef.current = data;

  const sendPreview = () => {
    frameRef.current?.contentWindow?.postMessage({ type: 'folde:invitation-preview', data: dataRef.current }, window.location.origin);
  };

  useEffect(() => {
    const screen = screenRef.current;
    if (!screen) return;
    const resize = () => screen.style.setProperty('--phone-scale', String(screen.clientWidth / 390));
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(screen);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    sendPreview();
  }, [data]);

  useEffect(() => {
    // onLoad alone can precede hydration of the child: wait for its listener too.
    const ready = event => {
      if (event.origin === window.location.origin && event.source === frameRef.current?.contentWindow && event.data?.type === 'folde:invitation-preview-ready') sendPreview();
    };
    window.addEventListener('message', ready);
    return () => window.removeEventListener('message', ready);
  }, []);

  return <div className={styles.phone} data-invitation-phone>
    <div className={styles.island} aria-hidden="true" />
    <div ref={screenRef} className={styles.screen}>
      <iframe ref={frameRef} src="/invitation-preview" title={title} className={styles.frame} width="390" height="844" loading="lazy" onLoad={sendPreview} />
    </div>
  </div>;
}
