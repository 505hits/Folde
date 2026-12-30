import React, { useEffect, useRef, useState } from 'react';

// Scratch card laid over the names on the first picture. Only the card itself
// catches the finger: the page still scrolls from everywhere around it.
const TONES = {
  burgundy: { base: ['#a3283c', '#74101f'], ink: '#f6dcc9', grain: ['#c65a68', '#4f0813'] },
  pearl: { base: ['#fffdf8', '#e6dccd'], ink: '#8a6a45', grain: ['#ffffff', '#cdbfa9'] },
  lace: { base: ['#f6e8d6', '#dcc3a2'], ink: '#7d5a36', grain: ['#fffaf2', '#bd9d76'] },
};
const LABELS = {
  en: 'Scratch to reveal', fr: 'Grattez pour découvrir', es: 'Rasca para descubrir', it: 'Gratta per scoprire', de: 'Zum Aufdecken rubbeln',
  pt: 'Raspe para descobrir', nl: 'Kras om te onthullen', ar: 'احك للكشف', ru: 'Сотрите, чтобы открыть',
};
const REVEALED_AT = 0.45;

function drawCard(ctx, w, h, tone) {
  const cx = w / 2, cy = h / 2, unit = w / 100;
  const oval = (inset) => { ctx.beginPath(); ctx.ellipse(cx, cy, cx - inset * unit, cy - inset * unit, 0, 0, Math.PI * 2); };
  const around = (inset, count, draw) => {
    for (let i = 0; i < count; i += 1) {
      const a = (i / count) * Math.PI * 2;
      draw(cx + Math.cos(a) * (cx - inset * unit), cy + Math.sin(a) * (cy - inset * unit));
    }
  };
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, w, h);
  const foil = ctx.createLinearGradient(0, 0, w, h);
  foil.addColorStop(0, tone.base[0]); foil.addColorStop(0.45, tone.base[1]); foil.addColorStop(0.6, tone.base[0]); foil.addColorStop(1, tone.base[1]);
  ctx.fillStyle = foil;
  oval(3); ctx.fill();
  around(3, 44, (x, y) => { ctx.beginPath(); ctx.arc(x, y, 3 * unit, 0, Math.PI * 2); ctx.fill(); });
  // Foil grain, only where the card is painted.
  ctx.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 5200; i += 1) {
    ctx.globalAlpha = 0.1 + Math.random() * 0.3;
    ctx.fillStyle = tone.grain[i % 2];
    const size = unit * (0.25 + Math.random() * 0.5);
    ctx.fillRect(Math.random() * w, Math.random() * h, size, size);
  }
  // Lace border.
  ctx.strokeStyle = tone.ink; ctx.fillStyle = tone.ink; ctx.globalAlpha = 0.6; ctx.lineWidth = 0.45 * unit;
  around(3, 44, (x, y) => { ctx.beginPath(); ctx.arc(x, y, 1.9 * unit, 0, Math.PI * 2); ctx.stroke(); });
  around(8, 88, (x, y) => { ctx.beginPath(); ctx.arc(x, y, 0.55 * unit, 0, Math.PI * 2); ctx.fill(); });
  oval(10.5); ctx.stroke();
  oval(12); ctx.stroke();
  ctx.globalAlpha = 1;
}

export default function ScratchCanvas({ tone = 'pearl', language = 'en', buttonLabel = 'Reveal', onComplete }) {
  const canvasRef = useRef(null);
  const last = useRef(null);
  const painted = useRef(0);
  const [touched, setTouched] = useState(false);
  const [cleared, setCleared] = useState(false);
  const palette = TONES[tone] || TONES.pearl;

  // Pixels still covered, on a coarse grid: exact enough, and quick on a phone.
  const covered = (canvas) => {
    const { data, width, height } = canvas.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, canvas.width, canvas.height);
    let count = 0;
    for (let y = 0; y < height; y += 6) for (let x = 0; x < width; x += 6) if (data[(y * width + x) * 4 + 3] > 40) count += 1;
    return count;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    let width = 0;
    const draw = () => {
      // A phone's address bar changes the height, not the width: keep the scratches.
      if (!canvas.offsetWidth || canvas.offsetWidth === width) return;
      width = canvas.offsetWidth;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(canvas.offsetHeight * ratio);
      drawCard(canvas.getContext('2d', { willReadFrequently: true }), canvas.width, canvas.height, palette);
      painted.current = covered(canvas);
      setTouched(false);
    };
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    return () => observer.disconnect();
  }, [palette]);

  const reveal = () => { if (!cleared) { setCleared(true); onComplete?.(); } };
  const scratch = (event) => {
    if (!last.current || cleared) return;
    const canvas = canvasRef.current, box = canvas.getBoundingClientRect(), ctx = canvas.getContext('2d', { willReadFrequently: true });
    const scale = canvas.width / box.width;
    const point = { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = canvas.width * 0.17;
    ctx.beginPath(); ctx.moveTo(last.current.x ?? point.x, last.current.y ?? point.y); ctx.lineTo(point.x, point.y + 0.01); ctx.stroke();
    last.current = point;
  };
  const start = (event) => {
    if (event.button) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    last.current = {};
    setTouched(true);
    scratch(event);
  };
  const stop = () => {
    if (!last.current) return;
    last.current = null;
    if (covered(canvasRef.current) < painted.current * (1 - REVEALED_AT)) reveal();
  };

  return (
    <div data-scratch-card={cleared ? 'revealed' : 'covered'} style={{ position: 'absolute', inset: 0, zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', paddingTop: '5rem', opacity: cleared ? 0 : 1, visibility: cleared ? 'hidden' : 'visible', transition: 'opacity 0.8s ease, visibility 0.8s', pointerEvents: 'none' }}>
      <div style={{ position: 'relative', width: 'min(86%, 390px)', aspectRatio: '10 / 13', containerType: 'inline-size', filter: 'drop-shadow(0 10px 22px rgba(0,0,0,0.28))' }}>
        <canvas
          ref={canvasRef}
          onPointerDown={start}
          onPointerMove={scratch}
          onPointerUp={stop}
          onPointerCancel={stop}
          style={{ display: 'block', width: '100%', height: '100%', borderRadius: '50%', touchAction: 'none', cursor: 'grab', pointerEvents: cleared ? 'none' : 'auto' }}
        />
        <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 20%', textAlign: 'center', color: palette.ink, fontFamily: 'var(--font-heading), serif', fontSize: '9cqw', lineHeight: 1.25, opacity: touched ? 0 : 1, transition: 'opacity 0.3s', pointerEvents: 'none' }}>{LABELS[language] || LABELS.en}</span>
      </div>
      {/* For keyboards, and anyone who would rather not scratch. */}
      <button type="button" onClick={(event) => { event.stopPropagation(); reveal(); }} style={{ marginTop: '0.8rem', padding: '0.6rem 1.3rem', border: 0, borderRadius: '999px', background: 'rgba(30,20,12,0.55)', color: '#fff', font: 'inherit', fontSize: '0.85rem', cursor: 'pointer', pointerEvents: cleared ? 'none' : 'auto' }}>{buttonLabel}</button>
    </div>
  );
}
