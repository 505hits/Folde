// Every public design: the collections page, the design pages (/collections/<id>)
// and the sitemap all read this list. The invitations themselves live in
// src/components/templates and are not described here.
import { SIGNATURE_TEMPLATES } from './signature-catalog.mjs';

const classicDesigns = [
  { id: 'champagne', name: 'Luxe Gold', tag: 'ROMANTIC', desc: 'Opulent and golden.', video: '/videos/hero/palm-zoom.mp4', envelope: '/videos/golden-palace.mp4', partner1: 'Gabriel', partner2: 'Mathilde', date: 'MAY 27, 2026', popular: false },
  { id: 'ivory', name: 'Pearl', tag: 'MINIMAL', desc: 'Luminous and serene.', video: '/videos/hero/sea-view.mp4', envelope: '/videos/ivory-veil.mp4', partner1: 'Arthur', partner2: 'Chloé', date: 'MAY 27, 2026', popular: false },
  { id: 'bordeaux', name: 'Velvet Noir', tag: 'ELEGANT', desc: 'Bold and timeless.', video: '/videos/hero/kissing-couple.mp4', envelope: '/videos/bordeaux.mp4', partner1: 'Alexandre', partner2: 'Éléonore', date: 'MAY 27, 2026', popular: true },
  { id: 'sage', name: 'Olive Grove', tag: 'NATURAL', desc: 'Botanical and fresh.', video: '/videos/hero/sea-animation.mp4', envelope: 'https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-1777312876430.mp4', partner1: 'Lucas', partner2: 'Margaux', date: 'MAY 27, 2026', popular: false },
  { id: 'terracotta', name: 'Amber', tag: 'WARM', desc: 'Earthy and radiant.', video: '/videos/hero/just-married-car.mp4', envelope: 'https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-1777287974328.mp4', partner1: 'Hugo', partner2: 'Inès', date: 'MAY 27, 2026', popular: true },
  { id: 'chocolate', name: 'Mocha', tag: 'WARM', desc: 'Rich and soulful.', video: '/videos/hero/seaview-balcony.mp4', envelope: 'https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-1777314873141.mp4', partner1: 'Louis', partner2: 'Camille', date: 'MAY 27, 2026', popular: true },
  { id: 'royalbordeaux', name: 'Crimson Royal', tag: 'DRAMATIC', desc: 'Regal and distinguished.', video: '/videos/hero/castle.mp4', envelope: '/videos/horizon-bordeaux.mp4', partner1: 'Antoine', partner2: 'Victoire', date: 'MAY 27, 2026', popular: false },
  { id: 'royalblue', name: 'Sapphire', tag: 'ELEGANT', desc: 'Oceanic and refined.', video: '/videos/hero/royal-heritage.mp4', envelope: '/videos/celestial-veil.mp4', partner1: 'Maxime', partner2: 'Charlotte', date: 'MAY 27, 2026', popular: false },
  { id: 'rosebow', name: 'Blush Ribbon', tag: 'ROMANTIC', desc: 'Romantic ribbon reveal.', video: 'https://maldives-demo.thedigitalyes.com/__l5e/assets-v1/ca66d869-63f5-40cc-8421-1b0df31922c2/rs-bow-v2.mp4', envelope: 'https://maldives-demo.thedigitalyes.com/__l5e/assets-v1/ca66d869-63f5-40cc-8421-1b0df31922c2/rs-bow-v2.mp4', partner1: 'Paul', partner2: 'Juliette', date: 'MAY 27, 2026', popular: true },
  { id: 'majestic', name: 'Grand Heritage', tag: 'ELEGANT', desc: 'A grand ceremonial debut.', video: '/videos/hero/royal-heritage.mp4', envelope: 'https://majestic-template.thedigitalyes.com/assets/intro-video-Dhn3t98e.mp4', partner1: 'Charles', partner2: 'Valentine', date: 'MAY 27, 2026', popular: false },
  { id: 'thelaceedit', name: 'The Lace Edit', tag: 'ELEGANT', desc: 'Delicate lace and timeless romance.', video: 'https://savethedate-thelaceedit.thedigitalyes.com/assets/hero-scratch-cover-CwPyg4DV.png', isImage: true, envelope: 'https://savethedate-thelaceedit.thedigitalyes.com/video/envelope-open.mp4', partner1: 'Emma', partner2: 'Liam', date: 'MAY 27, 2026', popular: true },
  { id: 'lejardin', name: 'Le Jardin', tag: 'NATURAL', desc: 'A lush garden romance.', video: 'https://savethedate-lejardin.thedigitalyes.com/__l5e/assets-v1/0d44b575-21a3-498b-856a-eaf9614d23c6/hero-video-compressed.mp4', isImage: false, envelope: 'https://savethedate-lejardin.thedigitalyes.com/video/envelope-open.mp4', partner1: 'Sophie', partner2: 'Lucas', date: 'MAY 27, 2026', popular: true },
  { id: 'lacephotoscratch', name: 'Lace Photo Scratch', tag: 'ELEGANT', desc: 'Interactive elegant scratch reveal.', video: 'https://savethedate-lacephotoscratch.thedigitalyes.com/assets/hero-scratch-cover-reference-CIK32eF4.png', isImage: true, envelope: 'https://savethedate-lacephotoscratch.thedigitalyes.com/video/envelope-open.mp4', partner1: 'Chloe', partner2: 'Noah', date: 'MAY 27, 2026', popular: false },
  { id: 'oasisroyale', name: 'Oasis Royale', tag: 'ELEGANT', desc: 'A grand desert oasis celebration.', video: 'https://savethedate-oasisroyale.thedigitalyes.com/__l5e/assets-v1/775de535-0300-4a62-ae3b-dceee4b22ab7/hero-video-compressed.mp4', isImage: false, envelope: 'https://savethedate-oasisroyale.thedigitalyes.com/video/envelope-open.mp4', partner1: 'Mia', partner2: 'Leo', date: 'MAY 27, 2026', popular: false },
  { id: 'tropical', name: 'Tropical', tag: 'NATURAL', desc: 'Vibrant tropical paradise.', video: 'https://savethedate-tropical.thedigitalyes.com/__l5e/assets-v1/4689b4cd-298d-4b59-b560-7d443345b459/hero-bg.mp4', isImage: false, envelope: 'https://savethedate-tropical.thedigitalyes.com/__l5e/assets-v1/276cb847-0eab-41c6-9ad6-30c90ab5ec34/envelope-open.mp4', partner1: 'Ava', partner2: 'Oliver', date: 'MAY 27, 2026', popular: true },
  { id: 'photoscratch', name: 'Photo Scratch', tag: 'ROMANTIC', desc: 'Reveal your memory.', video: '/videos/hero/sea-view.mp4', isImage: false, scratchCover: 'https://savethedate-photo-scratch.thedigitalyes.com/assets/hero-scratch-cover-BPeuVyTP.png', envelope: 'https://savethedate-photo-scratch.thedigitalyes.com/video/envelope-open.mp4', partner1: 'Elena', partner2: 'Mark', date: 'AUG 12, 2026' },
  { id: 'softscratch', name: 'Soft Scratch', tag: 'MINIMAL', desc: 'A soft reveal.', video: '/videos/hero/palm-zoom.mp4', isImage: false, scratchCover: 'https://soft-scratch.thedigitalyes.com/assets/hero-scratch-cover-CIK32eF4.png', envelope: 'https://soft-scratch.thedigitalyes.com/video/envelope-open.mp4', partner1: 'Anna', partner2: 'Tom', date: 'SEP 05, 2026' },
  { id: 'cisnes', name: 'Cisnes', tag: 'ELEGANT', desc: 'Elegant swans romance.', video: '/videos/hero/kissing-couple.mp4', isImage: false, scratchCover: 'https://savethedate-cisnes.thedigitalyes.com/assets/hero-scratch-cover-BPeuVyTP.png', envelope: 'https://savethedate-cisnes.thedigitalyes.com/video/envelope-open.mp4', partner1: 'Clara', partner2: 'Hugo', date: 'OCT 18, 2026' },
  { id: 'bloom', name: 'Bloom', tag: 'NATURAL', desc: 'Blossoming love.', video: 'https://savethedate-bloom.thedigitalyes.com/__l5e/assets-v1/1bdda2ef-38b6-474c-a5cf-b37eaabdb36f/hero-video.mp4', isImage: false, scratchCover: 'https://savethedate-bloom.thedigitalyes.com/assets/hero-scratch-cover-CwPyg4DV.png', envelope: 'https://savethedate-bloom.thedigitalyes.com/video/envelope-open.mp4', partner1: 'Lily', partner2: 'James', date: 'JUN 21, 2026' },
  { id: 'floral', name: 'Floral', tag: 'NATURAL', desc: 'A bed of flowers.', video: '/videos/hero/sea-animation.mp4', isImage: false, scratchCover: 'https://savethedate-floral.thedigitalyes.com/assets/hero-scratch-cover-CwPyg4DV.png', envelope: 'https://savethedate-floral.thedigitalyes.com/video/envelope-open.mp4', partner1: 'Rose', partner2: 'Jack', date: 'MAY 15, 2026' },
  { id: 'romanticgarden', name: 'Romantic Garden', tag: 'ROMANTIC', desc: 'Enchanted floral garden romance.', video: 'https://savethedate-bloom.thedigitalyes.com/__l5e/assets-v1/1bdda2ef-38b6-474c-a5cf-b37eaabdb36f/hero-video.mp4', isImage: false, envelope: 'https://eftesa.com/assets/themes/romantic-garden/Floral-garden-intro-video.mp4', partner1: 'Julien', partner2: 'Camille', date: 'JUN 18, 2026', popular: true },
  { id: 'dolcevita', name: 'Dolce Vita', tag: 'ROMANTIC', desc: 'Italian coast & sun-drenched romance.', video: 'https://static.tildacdn.net/tild3733-3133-4232-b033-623736623262/romantic-moments-bea.png', isImage: true, envelope: 'https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-1777312876430.mp4', partner1: 'Matteo', partner2: 'Chiara', date: 'AUG 20, 2026', popular: true },
  { id: 'webgencytemplate5', name: 'Velvet Garden', tag: 'ELEGANT', desc: 'Sleek modern luxury with botanical details.', video: 'https://static.tildacdn.net/tild3338-6332-4463-b639-623665353237/300592484d1f31590325.png', isImage: true, envelope: 'https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-1777314873141.mp4', partner1: 'Enzo', partner2: 'Manon', date: 'SEP 14, 2026', popular: false },
  { id: 'tildatemplate2', name: 'Noir Gold', tag: 'MINIMAL', desc: 'Minimalist dark luxury with gold accents.', video: '/videos/hero/royal-heritage.mp4', isImage: false, envelope: 'https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-1777287974328.mp4', partner1: 'Lucas', partner2: 'Inès', date: 'OCT 02, 2026', popular: false },
  { id: 'pressedlovecomo', name: 'Como', tag: 'ELEGANT', desc: 'Lake Como villa elegance.', video: 'https://pressedlove.com/demo-media/como/hero-video.mp4', isImage: false, envelope: 'https://pressedlove.com/demo-media/shared/wax-seal-blue-e30ba1e0.mp4', partner1: 'Lorenzo', partner2: 'Sophia', date: 'JUN 05, 2026', popular: true },
  { id: 'pressedloveteatro', name: 'Teatro', tag: 'DRAMATIC', desc: 'Theatrical curtain reveal and opulent gold.', video: 'https://pressedlove.com/demo-media/template-teatro/curtain-video-BAKLj3Y5.mp4', isImage: false, envelope: 'https://pressedlove.com/demo-media/shared/pressed-love-envelope-52d49bf5.mp4', partner1: 'Dante', partner2: 'Beatrice', date: 'JUL 18, 2026', popular: true },
  { id: 'pressedlovethevenue', name: 'The Venue', tag: 'WARM', desc: 'Destination villa & estate celebration.', video: 'https://pressedlove.com/demo-media/boda-mar-jaume/intro-video-BSNlV4m4.webm', isImage: false, envelope: 'https://pressedlove.com/demo-media/shared/pressed-love-envelope-52d49bf5.mp4', partner1: 'Jaume', partner2: 'Mar', date: 'AUG 28, 2026', popular: false },
  { id: 'pressedlovesweetlove', name: 'Sweet Love', tag: 'ROMANTIC', desc: 'Warm peach, cream & tender romance.', video: 'https://pressedlove.com/demo-media/boda-laura-javier/hero-video-new-G6oopIOA.mp4', isImage: false, envelope: 'https://pressedlove.com/demo-media/shared/pressed-love-envelope-52d49bf5.mp4', partner1: 'Javier', partner2: 'Laura', date: 'SEP 10, 2026', popular: true },
  { id: 'pressedlovefloral', name: 'Botanical Floral', tag: 'NATURAL', desc: 'Soft floral petals and garden blooming.', video: 'https://pressedlove.com/demo-media/boda-maria-carlos/hero-video-1230-C27srnl9.mp4', isImage: false, envelope: 'https://pressedlove.com/demo-media/shared/pressed-love-envelope-52d49bf5.mp4', partner1: 'Carlos', partner2: 'María', date: 'OCT 15, 2026', popular: false },
  { id: 'pressedlovebigentrance', name: 'Big Entrance', tag: 'DRAMATIC', desc: 'Cinematic debut and regal golden seal.', video: 'https://pressedlove.com/demo-media/theme-previews/theme-big-entrance.mp4', isImage: false, envelope: 'https://pressedlove.com/demo-media/shared/wax-seal-yellow-dc798fa1.mp4', partner1: 'Raphaël', partner2: 'Victoria', date: 'NOV 08, 2026', popular: true },
  { id: 'rosas', name: 'Rosas', tag: 'ROMANTIC', desc: 'Velvet roses and deep burgundy romance.', video: '/videos/hero/kissing-couple.mp4', envelope: '/videos/bordeaux.mp4', partner1: 'Aylin', partner2: 'Berkan', date: 'SEP 19, 2026', popular: true, isNew: true },
  { id: 'atelierindigo', name: 'Atelier Indigo', tag: 'ELEGANT', desc: 'Editorial ivory with refined indigo details.', video: '/images/hero-posters/royal-heritage.webp', isImage: true, envelope: '/videos/ivory.mp4', partner1: 'Selin', partner2: 'Kaan', date: 'OCT 03, 2026', popular: true, isNew: true },
  { id: 'orange', name: 'Orange', tag: 'WARM', desc: 'Sun-washed terracotta with Mediterranean warmth.', video: '/videos/hero/sea-view.mp4', envelope: '/videos/terracotta.mp4', partner1: 'Esin', partner2: 'Cemal', date: 'OCT 17, 2026', popular: true, isNew: true },
  { id: 'editorial', name: 'Editorial', tag: 'MINIMAL', desc: 'Modern typography and understated ivory paper.', video: '/images/hero-posters/kissing-couple.webp', isImage: true, envelope: '/images/envelope-posters/ivory.webp', partner1: 'Elena', partner2: 'Nicolas', date: 'NOV 07, 2026', popular: false, isNew: true },
  { id: 'excellence', name: 'Excellence', tag: 'ELEGANT', desc: 'Architectural florals with champagne refinement.', video: '/videos/sage.mp4', envelope: '/videos/sage.mp4', partner1: 'Cristina', partner2: 'Josh', date: 'NOV 21, 2026', popular: true, isNew: true },
];

// The full-screen demo plays richer media than the small card for these designs.
const DEMO = {
  rosebow: {
    bgMusic: "https://savethedate-lejardin.thedigitalyes.com/__l5e/assets-v1/cbc31a31-f746-4167-a1a1-800f6bfbe346/autumn-wind.mp3"
  },
  majestic: {
    bgMusic: "https://savethedate-lacephotoscratch.thedigitalyes.com/__l5e/assets-v1/7fabed49-0b68-47b7-b210-0dcc4eae3cb9/background-music.mp3"
  },
  thelaceedit: {
    video: "https://savethedate-oasisroyale.thedigitalyes.com/__l5e/assets-v1/775de535-0300-4a62-ae3b-dceee4b22ab7/hero-video-compressed.mp4",
    isImage: false,
    bgMusic: "https://savethedate-tropical.thedigitalyes.com/__l5e/assets-v1/3d842fb0-cf11-4a32-adb8-a961c95045ac/background-music.mp3"
  },
  lejardin: {
    video: "/videos/hero/sea-view.mp4",
    bgMusic: "https://savethedate-lejardin.thedigitalyes.com/__l5e/assets-v1/cbc31a31-f746-4167-a1a1-800f6bfbe346/autumn-wind.mp3"
  },
  lacephotoscratch: {
    video: "https://savethedate-tropical.thedigitalyes.com/__l5e/assets-v1/4689b4cd-298d-4b59-b560-7d443345b459/hero-bg.mp4",
    isImage: false,
    bgMusic: "https://savethedate-lacephotoscratch.thedigitalyes.com/__l5e/assets-v1/7fabed49-0b68-47b7-b210-0dcc4eae3cb9/background-music.mp3"
  },
  oasisroyale: {
    bgMusic: "https://savethedate-tropical.thedigitalyes.com/__l5e/assets-v1/3d842fb0-cf11-4a32-adb8-a961c95045ac/background-music.mp3"
  },
  tropical: {
    bgMusic: "https://savethedate-lejardin.thedigitalyes.com/__l5e/assets-v1/cbc31a31-f746-4167-a1a1-800f6bfbe346/autumn-wind.mp3"
  },
  bloom: {
    bgMusic: "https://savethedate-bloom.thedigitalyes.com/__l5e/assets-v1/cbc31a31-f746-4167-a1a1-800f6bfbe346/autumn-wind.mp3"
  }
};

const SPANISH = {
  champagne: 'Opulenta y dorada.', ivory: 'Luminosa y serena.', bordeaux: 'Audaz y atemporal.', sage: 'Botánica y fresca.',
  terracotta: 'Cálida y radiante.', chocolate: 'Intensa y llena de carácter.', royalbordeaux: 'Majestuosa y distinguida.',
  royalblue: 'Inspirada en el océano y refinada.', rosebow: 'Una romántica apertura con lazo.', majestic: 'Una entrada solemne y grandiosa.',
  thelaceedit: 'Encaje delicado y romanticismo atemporal.', lejardin: 'Un exuberante jardín romántico.', lacephotoscratch: 'Una elegante revelación interactiva.',
  oasisroyale: 'Una gran celebración en un oasis del desierto.', tropical: 'Un paraíso tropical lleno de color.', photoscratch: 'Descubrid vuestro recuerdo.',
  softscratch: 'Una revelación delicada.', cisnes: 'Un romántico encuentro entre cisnes.', bloom: 'El amor en plena floración.', floral: 'Un lecho de flores.',
  romanticgarden: 'Un jardín floral encantado y romántico.', dolcevita: 'La costa italiana y un romance bañado por el sol.',
  webgencytemplate5: 'Lujo contemporáneo con detalles botánicos.', tildatemplate2: 'Lujo oscuro y minimalista con detalles dorados.',
  pressedlovecomo: 'La elegancia de una villa en el lago de Como.', pressedloveteatro: 'Una apertura teatral con cortinas y oro.',
  pressedlovethevenue: 'Una celebración en una villa de destino.', pressedlovesweetlove: 'Tonos melocotón, crema y un romanticismo delicado.',
  pressedlovefloral: 'Pétalos suaves y un jardín en flor.', pressedlovebigentrance: 'Una entrada cinematográfica con un sello dorado majestuoso.',
  rosas: 'Rosas aterciopeladas y un romanticismo burdeos profundo.', atelierindigo: 'Marfil editorial con refinados detalles índigo.',
  orange: 'Terracota bañada por el sol y calidez mediterránea.', editorial: 'Tipografía moderna sobre un papel marfil minimalista.',
  excellence: 'Flores arquitectónicas con una elegancia color champán.',
};
const FRENCH = {
  champagne: 'Opulent et doré.', ivory: 'Lumineux et serein.', bordeaux: 'Audacieux et intemporel.', sage: 'Botanique et frais.',
  terracotta: 'Chaleureux et radieux.', chocolate: 'Intense et plein de caractère.', royalbordeaux: 'Royal et distingué.',
  royalblue: 'Un bleu océan raffiné.', rosebow: 'Une ouverture romantique au ruban.', majestic: 'Une entrée solennelle et grandiose.',
  thelaceedit: 'Dentelle délicate et romance intemporelle.', lejardin: 'Une romance dans un jardin luxuriant.', lacephotoscratch: 'Dentelle élégante et souvenirs en photos.',
  oasisroyale: 'Une grande célébration dans une oasis.', photoscratch: 'Vos souvenirs à l’honneur.',
  cisnes: 'Une romance élégante entre cygnes.', bloom: 'L’amour en pleine floraison.', romanticgarden: 'Un jardin floral enchanté.', pressedlovecomo: 'L’élégance du lac de Côme.', tropical: 'Un paradis tropical vibrant.', softscratch: 'Une révélation tout en douceur.', floral: 'Un écrin de fleurs délicates.', dolcevita: 'La côte italienne baignée de soleil.', webgencytemplate5: 'Un luxe contemporain aux détails botaniques.', tildatemplate2: 'Un minimalisme sombre aux accents dorés.', pressedloveteatro: 'Un lever de rideau théâtral et opulent.', pressedlovethevenue: 'Une célébration dans une villa de destination.', pressedlovesweetlove: 'Pêche, crème et tendresse romantique.', pressedlovefloral: 'Des pétales délicats et un jardin en fleurs.', pressedlovebigentrance: 'Une entrée cinématographique au sceau doré.',
  rosas: 'Des roses veloutées dans un bordeaux profond.', atelierindigo: 'Un ivoire éditorial aux détails indigo raffinés.', orange: 'Une terracotta solaire à la chaleur méditerranéenne.', editorial: 'Une typographie moderne sur un papier ivoire épuré.', excellence: 'Des fleurs architecturales à l’élégance champagne.'
};

const TAGS = {
  es: { ELEGANT: 'ELEGANTE', ROMANTIC: 'ROMÁNTICA', WARM: 'CÁLIDA', NATURAL: 'NATURAL', MINIMAL: 'MINIMALISTA', DRAMATIC: 'DRAMÁTICA', NEW: 'NUEVA' },
  fr: { ELEGANT: 'ÉLÉGANTE', ROMANTIC: 'ROMANTIQUE', WARM: 'CHALEUREUSE', NATURAL: 'NATURELLE', MINIMAL: 'MINIMALISTE', DRAMATIC: 'SPECTACULAIRE', NEW: 'NOUVEAUTÉ' },
};

const FEATURED = ['rosas', 'atelierindigo', 'orange', 'editorial', 'excellence', 'cisnes', 'bloom', 'romanticgarden', 'pressedlovecomo', 'tropical', 'softscratch'];
const rank = (id) => (FEATURED.includes(id) ? FEATURED.indexOf(id) : FEATURED.length);

const signatureDesigns = SIGNATURE_TEMPLATES.map((tpl) => ({
  ...tpl, desc: tpl.desc.en, descFr: tpl.desc.fr, descEs: tpl.desc.es, video: tpl.hero, isImage: /\.(png|jpe?g|webp)$/i.test(tpl.hero),
}));
const orderedClassics = classicDesigns
  .map((tpl) => ({ ...tpl, descFr: FRENCH[tpl.id], descEs: SPANISH[tpl.id] }))
  .sort((a, b) => rank(a.id) - rank(b.id));

// Mixes the two families through the page. The gap alternates between two and
// one classic design, so the illustrated ones do not line up in one column.
export function mixDesigns(classics, illustrated) {
  const mixed = [];
  let c = 0;
  illustrated.forEach((design, i) => {
    const gap = i % 2 ? 1 : 2;
    mixed.push(...classics.slice(c, c + gap), design);
    c += gap;
  });
  return [...mixed, ...classics.slice(c)];
}

export const DESIGNS = mixDesigns(orderedClassics, signatureDesigns);
export const designById = (id) => DESIGNS.find((design) => design.id === id) || null;
export const demoOf = (design) => ({ ...design, ...DEMO[design.id] });
export const designDescription = (design, locale = 'en') => (locale === 'fr' && design.descFr) || (locale === 'es' && design.descEs) || design.desc;
export const designTag = (design, locale = 'en') => TAGS[locale]?.[design.tag] || design.tag;

// Designs of the same mood first, then the neighbours in the collection.
export function relatedDesigns(design, count = 4) {
  const start = DESIGNS.indexOf(design) + 1;
  const others = [...DESIGNS.slice(start), ...DESIGNS.slice(0, start - 1)];
  return [...others.filter((d) => d.tag === design.tag), ...others.filter((d) => d.tag !== design.tag)].slice(0, count);
}

// Demo weddings always stay in the future: some designs show a live countdown.
export function upcomingDate(label, now = new Date()) {
  const date = new Date(label);
  if (Number.isNaN(date.getTime())) return label;
  while (date <= now) date.setFullYear(date.getFullYear() + 1);
  return label.replace(/\d{4}/, String(date.getFullYear()));
}

const PAGE = {
  en: {
    title: (d) => `${d.name}: Digital Wedding Invitation Template | FOLDÈ`,
    description: (d) => `${designDescription(d)} Preview the ${d.name} digital wedding invitation full screen, then add your names, photos, programme and online RSVP.`,
  },
  fr: {
    title: (d) => `${d.name} : modèle de faire-part de mariage numérique | FOLDÈ`,
    description: (d) => `${designDescription(d, 'fr')} Découvrez le faire-part ${d.name} en plein écran, puis ajoutez vos prénoms, vos photos, votre programme et le RSVP en ligne.`,
  },
  es: {
    title: (d) => `${d.name}: plantilla de invitación de boda digital | FOLDÈ`,
    description: (d) => `${designDescription(d, 'es')} Descubrid la invitación ${d.name} a pantalla completa y añadid vuestros nombres, fotos, programa y confirmación online.`,
  },
};
export const designMeta = (design, locale = 'en') => ({ title: PAGE[locale].title(design), description: PAGE[locale].description(design) });
