'use client';
import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { textOpacity } from '@/lib/envelope-text.mjs';

const EnvelopeInitials = dynamic(() => import('./EnvelopeInitials'), { ssr: false });

/**
 * The sentence of an envelope, in the reader's language. It sits on the same
 * frame as the film (object-fit: cover) and fades with it, second for second.
 * Envelopes that carry initials show the couple's own instead.
 */
export default function EnvelopeText({ text, initials, videoRef, fit = 'cover' }) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    const video = videoRef?.current;
    if (!node || !text) return;
    const draw = () => { node.style.opacity = video ? textOpacity(text, video.currentTime) : 1; };
    let frame = 0;
    const follow = () => { draw(); frame = video.paused || video.ended ? 0 : requestAnimationFrame(follow); };
    const start = () => { if (!frame) follow(); };
    draw();
    if (!video) return;
    video.addEventListener('play', start);
    video.addEventListener('seeked', draw);
    if (!video.paused) start();
    return () => {
      cancelAnimationFrame(frame);
      video.removeEventListener('play', start);
      video.removeEventListener('seeked', draw);
    };
  }, [text?.mask, text?.picture, videoRef]); // eslint-disable-line react-hooks/exhaustive-deps

  if (initials) return <EnvelopeInitials initials={initials} videoRef={videoRef} fit={fit} />;
  if (!text) return null;
  const size = fit === 'contain' ? 'min' : 'max';
  const frame = {
    position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
    width: `${size}(100cqw, calc(100cqh * ${text.ratio}))`, height: `${size}(100cqh, calc(100cqw / ${text.ratio}))`,
  };
  return (
    <div data-envelope-text aria-hidden="true" style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', pointerEvents: 'none' }}>
      <div ref={ref} style={frame}>
        {text.picture ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={text.picture} alt="" style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', display: 'block' }} />
        ) : (
          // 550 of the 800 units of the drawing are above the writing line.
          <span style={{
            position: 'absolute', left: `${text.x * 100}%`, top: `${text.y * 100}%`, width: `${text.width * 100}%`,
            aspectRatio: String(text.shape), transform: 'translate(-50%, -68.75%)', backgroundColor: text.color,
            WebkitMask: `url("${text.mask}") center / 100% 100% no-repeat`, mask: `url("${text.mask}") center / 100% 100% no-repeat`,
          }} />
        )}
      </div>
    </div>
  );
}
