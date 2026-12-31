import { initialedEnvelope } from './envelope-initials.mjs';

// Envelopes whose film had a sentence filmed into it. Each one has a copy
// without the sentence (public/videos/clean); the sentence is laid over it in the
// language of the invitation, with the place, size, colour and fade of the original.
// Guests who read the language of the original film still get that film, untouched.
const ENVELOPES = {
  'bordeaux': { x: 0.4958, y: 0.8082, size: 0.94, color: '#611210', fade: [1, 0.97, 0.91, 0.76, 0.42, 0, 0] },
  'celestial-veil': { x: 0.5, y: 0.604, size: 1.02, color: '#fcfdfc', fade: [1, 0.96, 0.75, 0.49, 0.16, 0, 0] },
  'champagne': { x: 0.5111, y: 0.8076, size: 0.96, color: '#7c613b', fade: [1, 0.98, 0.88, 0.66, 0.33, 0.02, 0.01] },
  'chocolate': { x: 0.5069, y: 0.8094, size: 1, color: '#aa9782', fade: [1, 1, 0.93, 0.73, 0.38, 0, 0] },
  'golden-palace': { x: 0.5042, y: 0.8955, size: 0.9, color: '#fff6df', fade: [1, 1, 0.91, 0.63, 0.36, 0.07, 0.02], enter: true },
  'horizon-bordeaux': { x: 0.5, y: 0.8349, size: 0.84, color: '#ffeae0', fade: [1, 1, 0.95, 0.81, 0.58, 0, 0] },
  'imperial-light': { x: 0.5042, y: 0.8093, size: 0.86, color: '#f6f3ef', fade: [1, 1, 0.97, 0.81, 0.53, 0.24, 0, 0.01], enter: true },
  'ivory-veil': { x: 0.5, y: 0.6016, size: 1, color: '#fffaee', fade: [1, 0.95, 0.67, 0.35, 0.12, 0, 0] },
  'ivory': { x: 0.5069, y: 0.8094, size: 1, color: '#998771', fade: [1, 0.98, 0.76, 0.5, 0.24, 0.01, 0.01] },
  'oriental-palace': { x: 0.5, y: 0.8349, size: 0.84, color: '#fbe8da', fade: [1, 1, 1, 0.97, 0.77, 0.02, 0] },
  'rose-veil': { x: 0.5, y: 0.6038, size: 0.98, color: '#a24b11', fade: [1, 0.99, 0.89, 0.7, 0.29, 0, 0] },
  'royal-blue': { x: 0.5069, y: 0.8094, size: 1, color: '#a69885', fade: [1, 1, 0.93, 0.75, 0.39, 0, 0] },
  'royal-bordeaux': { x: 0.5069, y: 0.8094, size: 1, color: '#b69385', fade: [1, 1, 0.93, 0.73, 0.38, 0, 0] },
  'royal-doves': { x: 0.5042, y: 0.8236, size: 0.9, color: '#fff3e4', fade: [1, 1, 1, 0.84, 0.58, 0.3, 0.04, 0.01], enter: true },
  'sage': { x: 0.5, y: 0.8094, size: 1, color: '#fdfdef', fade: [1, 1, 1, 0.95, 0.7, 0, 0] },
  'terracotta': { x: 0.5, y: 0.8094, size: 1, color: '#e6896c', fade: [1, 0.99, 0.95, 0.77, 0.64, 0, 0] },
  royal: { language: 'en', picture: true, ratio: 960 / 2106, step: 0.417, fade: [1, 1, 1, 1, 1, 1, 1, 1, 0.85, 0.6, 0.4, 0.2, 0] },
};

// Widths of the drawn sentences, in the units of their drawings: 16 units are one
// pixel of an envelope 360 pixels wide, and every drawing is 800 units tall.
const WIDTHS = {'open-en': 2133, 'open-es': 3105, 'open-it': 3348, 'open-pt': 3287, 'open-de': 3385, 'open-nl': 3104, 'enter-en': 2233, 'enter-es': 3247, 'enter-it': 3490, 'enter-pt': 3429, 'enter-de': 3385, 'enter-nl': 3104, 'open-ru': 3949, 'enter-ru': 3589, 'open-ar': 936, 'enter-ar': 1179};
const LANGUAGES = ['en', 'fr', 'es', 'it', 'de', 'pt', 'nl', 'ar', 'ru'];
const SAME_AS_OPEN = ['de', 'nl'];

const envelopeName = (url) => {
  if (url.includes('opening-animation-1777287974328')) return 'royal';
  const local = url.match(/^(?:https?:\/\/(?:www\.)?folde-wedding\.com)?\/(?:videos|images\/envelope-posters)\/([a-z-]+)\.(?:mp4|webp)(?:[?#].*)?$/);
  return local && Object.hasOwn(ENVELOPES, local[1]) ? local[1] : null;
};

/** What to show for a stored envelope address: film, still picture, sentence or initials. */
export function localizedEnvelope(url, language, couple) {
  const initialed = typeof url === 'string' ? initialedEnvelope(url, language, couple) : null;
  if (initialed) return initialed;
  const name = typeof url === 'string' ? envelopeName(url) : null;
  const lang = LANGUAGES.includes(language) ? language : 'en';
  const envelope = name && ENVELOPES[name];
  if (!envelope || lang === (envelope.language || 'fr')) return { src: url, poster: null, text: null };
  const poster = `/images/envelope-posters/clean/${name}.webp`;
  const src = /\.webp(?:[?#].*)?$/.test(url) ? poster : `/videos/clean/${name}.mp4`;
  const base = { ratio: envelope.ratio || 9 / 16, fade: envelope.fade, step: envelope.step || 0.2 };
  if (envelope.picture) return { src, poster, text: { ...base, picture: `/images/envelope-text/royal-${lang}.svg` } };
  const file = `${envelope.enter && !SAME_AS_OPEN.includes(lang) ? 'enter' : 'open'}-${lang}`;
  return { src, poster, text: { ...base, mask: `/images/envelope-text/${file}.svg`, color: envelope.color, x: envelope.x, y: envelope.y, width: (WIDTHS[file] / 16 / 360) * envelope.size, shape: WIDTHS[file] / 800 } };
}

/** How visible the sentence is at a given second of the film. */
export function textOpacity(text, seconds) {
  const at = Math.max(0, seconds) / text.step;
  const from = Math.floor(at);
  if (from >= text.fade.length - 1) return text.fade.at(-1) < 0.05 ? 0 : text.fade.at(-1);
  return text.fade[from] + (text.fade[from + 1] - text.fade[from]) * (at - from);
}
