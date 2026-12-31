// Envelopes carrying initials. Each one has a copy of its film without them
// (public/videos/clean); the couple's own initials are drawn back in the same
// place and material, and follow the seal frame by frame (public/envelope-motion).
// `frame` is the square of the letters on the first picture: centre and half
// width / 1.1, in shares of the picture. `style` is read by envelope-initials-draw.
const MARKS = {
  'bloom': { frame: {ratio: 1080 / 1920, x: 0.51, y: 0.48, reach: 0.23},  style: {x: 236, y: 204, size: 158, amp: 0.86, ampDy: 6, gap: 1, width: 335, height: 148, thick: 3.6, looks: [{fill: '#d9ab52', light: '#fff6cf', dark: '#80520f', strength: 1.2, round: 1.6, inside: true, cast: '#23260a', castStrength: 0.8, castShift: 1.6, castSize: 1.8}]} },
  'lejardin-still': { frame: {ratio: 1080 / 1920, x: 0.51528, y: 0.4875, reach: 0.26944},  style: {x: 240, y: 241, size: 160, amp: 0.76, ampDy: 0, gap: 6, width: 335, height: 148, thick: 3.2, looks: [{fill: '#8b9d74', light: '#c9d6b0', dark: '#3d4c2e', strength: 0.95, round: 1.8, inside: true, cast: '#6d6038', castStrength: 0.6, castShift: -1.4, castSize: 1.8}]} },
  'tropical': { frame: {ratio: 1080 / 1920, x: 0.51, y: 0.53, reach: 0.24},  style: {serif: true, apart: [166, 308], room: 92, y: 370, size: 130, thick: 4, looks: [{light: '#fffaf5', dark: '#8a6249', strength: 1.8, round: 2.2}]} },
  'luxury': { frame: {ratio: 1080 / 1920, x: 0.51, y: 0.515, reach: 0.27},  style: {x: 242, y: 246, size: 176, amp: 0.72, ampDy: 34, second: 44, gap: 1, width: 246, height: 196, thick: 3.4, looks: [{light: '#f7d49a', dark: '#55330d', strength: 1.5, round: 1.8, darker: 1.1}, {fill: '#fffdf0', halo: '#fff0a8', haloStrength: 1.5, haloSize: 4, thick: 6}, {light: '#ffffff', dark: '#d9ae22', strength: 1.1, round: 1.7}]} },
  'majestic': { frame: {ratio: 1080 / 1920, x: 0.51, y: 0.53, reach: 0.18},  style: {x: 248, y: 256, size: 184, amp: 0.8, ampDy: 30, second: 50, gap: 4, width: 304, height: 232, thick: 5, looks: [{light: '#ffffff', dark: '#857862', strength: 1.75, round: 2.4}]} },
  'photoscratch': { frame: {ratio: 1080 / 1920, x: 0.51, y: 0.46, reach: 0.21},  style: {x: 246, y: 226, size: 162, amp: 0.84, ampDy: 10, gap: 5, width: 325, height: 150, thick: 3.6, looks: [{light: '#fffefa', dark: '#857a62', strength: 1.15, round: 1.9}]} },
  'thelaceedit': { frame: {ratio: 768 / 1376, x: 0.51, y: 0.5158, reach: 0.2},  style: {x: 224, y: 238, size: 160, amp: 0.8, ampDy: 40, second: 78, gap: 1, width: 272, height: 225, thick: 4.6, looks: [{light: '#ffffff', dark: '#8d735e', strength: 1.75, round: 2.3}]} },
  'floral': { frame: {ratio: 960 / 2100, x: 0.51, y: 0.53034, reach: 0.21},  style: {x: 244, y: 212, size: 172, amp: 0.72, ampDy: 0, gap: 4, width: 325, height: 168, thick: 2, looks: [{light: '#8f2636', dark: '#35000a', strength: 0.9, round: 2.4}, {fill: '#ffe2a6', halo: '#ff7a2e', haloStrength: 1.7, haloSize: 10, thick: 3}]} },
  'softscratch': { frame: {ratio: 1080 / 1920, x: 0.505, y: 0.52, reach: 0.205},  style: {x: 236, y: 236, size: 112, leading: 86, width: 268, thick: 3.2, looks: [{light: '#ffffff', dark: '#8f7452', strength: 1.6, round: 2.1}]} },
};

const SITES = [
  [/savethedate-(?:bloom|lejardin|oasisroyale|floral)\.thedigitalyes\.com\/video\/envelope-open\.mp4/, 'bloom'],
  [/(?:soft-scratch|savethedate-lacephotoscratch)\.thedigitalyes\.com\/video\/envelope-open\.mp4/, 'softscratch'],
  [/savethedate-photo-scratch\.thedigitalyes\.com\/video\/envelope-open\.mp4/, 'photoscratch'],
  [/savethedate-thelaceedit\.thedigitalyes\.com\/video\/envelope-open\.mp4/, 'thelaceedit'],
  [/savethedate-tropical\.thedigitalyes\.com\/.*\/envelope-open\.mp4/, 'tropical'],
  [/majestic-template\.thedigitalyes\.com\/assets\/intro-video[^/]*\.mp4/, 'majestic'],
  [/savethedate-lejardin\.thedigitalyes\.com\/.*\/envelope-v2\.jpg/, 'lejardin-still'],
  [/opening-animation-1777314873141\.mp4/, 'luxury'],
  [/opening-animation-1777312876430\.mp4/, 'floral'],
];

const SAVE_THE_DATE = {
  fr: ['Réservez', 'la date'], es: ['Reserva', 'la fecha'], it: ['Salva', 'la data'], pt: ['Reserve', 'a data'],
  de: ['Merkt euch', 'den Tag'], nl: ['Bewaar', 'de datum'], ru: ['Сохраните', 'дату'], ar: ['احفظوا', 'الموعد'],
};
const SCRIPT_FONT = { ru: 'Marck Script', ar: 'Aref Ruqaa' };

/** The letter that stands for a first name: "Élodie" gives E, "жанна" gives Ж. */
export function initialOf(name) {
  if (/^partner\s*#?\s*\d$/i.test(String(name || '').trim())) return '';
  const letter = String(name || '').normalize('NFC').match(/\p{L}/u)?.[0];
  if (!letter) return '';
  const capital = letter.toLocaleUpperCase('en')[0];
  const plain = capital.normalize('NFD')[0];
  return /[A-Z]/.test(plain) ? plain : capital;
}

/** Film, still picture and lettering of an envelope with initials, or null. */
export function initialedEnvelope(url, language, couple) {
  const name = SITES.find(([address]) => address.test(url))?.[1];
  if (!name) return null;
  let content;
  if (name === 'softscratch') {
    const lines = SAVE_THE_DATE[language];
    content = lines && { lines, font: SCRIPT_FONT[language] || 'Great Vibes' };
  } else {
    const [first, second] = [initialOf(couple?.partner1), couple?.showPartner2 === false ? '' : initialOf(couple?.partner2)];
    // Before any name is typed the envelope keeps the letters it was filmed with.
    content = (first || second) && { first: first || second, second: first ? second : '' };
  }
  if (!content) return null;
  const still = name === 'lejardin-still';
  const poster = `/images/envelope-posters/clean/${name}.webp`;
  return { src: still ? poster : `/videos/clean/${name}.mp4`, poster, text: null, initials: { name, ...MARKS[name], content, motion: still ? null : `/envelope-motion/${name}.json` } };
}
