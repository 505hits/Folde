'use client';
import { useEffect, useRef } from 'react';
import { Aref_Ruqaa, EB_Garamond, Great_Vibes, Italianno, Marck_Script, Pinyon_Script } from 'next/font/google';
import { drawInitials, initialsFonts } from '@/lib/envelope-initials-draw.mjs';

const pinyon = Pinyon_Script({ weight: '400', preload: false, display: 'block' });
const italianno = Italianno({ weight: '400', preload: false, display: 'block' });
const greatVibes = Great_Vibes({ weight: '400', preload: false, display: 'block' });
const marck = Marck_Script({ weight: '400', preload: false, display: 'block' });
const ruqaa = Aref_Ruqaa({ weight: '400', preload: false, display: 'block' });
const garamond = EB_Garamond({ weight: '400', preload: false, display: 'block' });
const families = {
  'Pinyon Script': pinyon.style.fontFamily, Italianno: italianno.style.fontFamily, 'Great Vibes': greatVibes.style.fontFamily,
  'Marck Script': marck.style.fontFamily, 'Aref Ruqaa': ruqaa.style.fontFamily, 'EB Garamond': garamond.style.fontFamily,
};

const motions = {};
const loadMotion = (url) => (motions[url] ||= fetch(url).then((answer) => (answer.ok ? answer.json() : null)).catch(() => { delete motions[url]; return null; }));

/**
 * The couple's initials on the seal or the flap of an envelope. They are painted
 * once per material, then carried by the movement measured in the film.
 */
export default function EnvelopeInitials({ initials, videoRef, fit = 'cover' }) {
  const frameRef = useRef(null);
  const squareRef = useRef(null);
  const { frame, style, content, motion: motionUrl } = initials;
  const key = `${initials.name}|${content.first || ''}|${content.second || ''}|${content.lines?.join('/') || ''}`;

  useEffect(() => {
    const box = frameRef.current; const square = squareRef.current;
    if (!box || !square) return;
    const video = videoRef?.current;
    let gone = false; let motion = null; let waiting = 0; let painted = false;

    const show = (index) => {
      if (gone || !painted) return;
      const layers = square.children;
      const moving = motion && index > 0;
      if ((index > 0 && !motion) || (motion && index >= motion.h.length)) { square.style.visibility = 'hidden'; return; }
      square.style.visibility = 'visible';
      const half = frame.reach * box.clientWidth;
      if (moving) {
        const [a, b, c, d, e, f, g, h] = motion.h[index];
        square.style.transform = `matrix3d(${a},${d},0,${g / half},${b},${e},0,${h / half},0,0,1,0,${c * half},${f * half},0,1)`;
      } else square.style.transform = 'none';
      for (let i = 0; i < layers.length; i++) layers[i].style.opacity = motion ? motion.o[i][index] : i ? 0 : 1;
      if (motion?.rise && layers[1]) {
        const line = motion.rise[index] / 4.8;
        layers[1].style.maskImage = layers[1].style.webkitMaskImage = `linear-gradient(to bottom, transparent ${line - 12}%, #000 ${line + 12}%)`;
      }
      if (motion?.split) {
        const gap = motion.split[index] / 4.8;
        square.style.maskImage = square.style.webkitMaskImage = gap ? `linear-gradient(to right, #000 ${48.7 - gap}%, transparent ${48.7 - gap * 0.4}%, transparent ${48.7 + gap * 0.4}%, #000 ${48.7 + gap}%)` : 'none';
      }
    };
    const frameAt = (seconds) => Math.max(0, Math.floor(seconds * (motion?.fps || 24) + 0.02));
    const draw = () => show(video ? frameAt(video.currentTime) : 0);

    const byFrame = video && 'requestVideoFrameCallback' in video;
    const follow = (now, details) => {
      if (gone) return;
      if (details?.mediaTime !== undefined) show(frameAt(details.mediaTime)); else draw();
      waiting = byFrame ? video.requestVideoFrameCallback(follow) : video.paused || video.ended ? 0 : requestAnimationFrame(follow);
    };
    const start = () => { if (!waiting) follow(); };

    const text = content.lines ? content.lines.join('') : `${content.first}${content.second}&`;
    const paint = (index) => {
      const pixels = Math.min(720, Math.max(360, Math.ceil(frame.reach * 2.2 * box.clientWidth * (window.devicePixelRatio || 1))));
      drawInitials(square.children[index], { ...style, families }, style.looks[index], content, pixels);
    };
    Promise.all(initialsFonts(style, content).map((name) => document.fonts.load(`40px ${families[name]}`, text).catch(() => null))).then(() => {
      if (gone) return;
      paint(0); if (video) for (let index = 1; index < style.looks.length; index++) paint(index);
      painted = true; draw();
    });
    if (motionUrl && video) loadMotion(motionUrl).then((loaded) => { motion = loaded; draw(); });

    const resize = new ResizeObserver(draw); resize.observe(box);
    if (video) {
      if (byFrame) start(); else { video.addEventListener('play', start); if (!video.paused) start(); }
      video.addEventListener('seeked', draw);
    }
    return () => {
      gone = true; resize.disconnect();
      if (video) {
        if (byFrame) video.cancelVideoFrameCallback(waiting); else cancelAnimationFrame(waiting);
        video.removeEventListener('play', start); video.removeEventListener('seeked', draw);
      }
    };
  }, [key, motionUrl, videoRef]); // eslint-disable-line react-hooks/exhaustive-deps

  const size = fit === 'contain' ? 'min' : 'max';
  const side = frame.reach * 2.2 * 100;
  return (
    <div data-envelope-initials={content.lines ? content.lines.join(' ') : [content.first, content.second].filter(Boolean).join('&')} aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', pointerEvents: 'none' }}>
      <div ref={frameRef} style={{
        position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
        width: `${size}(100cqw, calc(100cqh * ${frame.ratio}))`, height: `${size}(100cqh, calc(100cqw / ${frame.ratio}))`,
      }}>
        <div ref={squareRef} style={{
          position: 'absolute', width: `${side}%`, aspectRatio: '1', left: `${(frame.x - frame.reach * 1.1) * 100}%`,
          top: `${(frame.y - frame.reach * 1.1 * frame.ratio) * 100}%`, transformOrigin: '50% 50%', willChange: 'transform', visibility: 'hidden',
        }}>
          {style.looks.map((look, index) => <canvas key={index} width="1" height="1" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: index ? 0 : 1 }} />)}
        </div>
      </div>
    </div>
  );
}
