"use client";

import Image from "next/image";
import Link from "next/link";
import TemplateHeroPreview from "../../components/TemplateHeroPreview";
import BordeauxTemplate from "../../components/templates/BordeauxTemplate";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { SIGNATURE_TEMPLATES } from "@/lib/signature-catalog.mjs";

const classicTemplates = [
  { id: 'champagne', name: 'Luxe Gold', tag: 'ROMANTIC', desc: 'Opulent and golden.', video: '/videos/hero/palm-zoom.mp4', envelope: '/videos/golden-palace.mp4', partner1: 'Gabriel', partner2: 'Mathilde', date: 'MAY 27, 2026', popular: false },
  { id: 'ivory', name: 'Pearl', tag: 'MINIMAL', desc: 'Luminous and serene.', video: '/videos/hero/sea-view.mp4', envelope: '/videos/ivory-veil.mp4', partner1: 'Arthur', partner2: 'Chloé', date: 'MAY 27, 2026', popular: false },
  { id: 'bordeaux', name: 'Velvet Noir', tag: 'ELEGANT', desc: 'Bold and timeless.', video: '/videos/hero/kissing-couple.mp4', envelope: '/videos/bordeaux.mp4', partner1: 'Alexandre', partner2: 'Éléonore', date: 'MAY 27, 2026', popular: true, link: '/kissing-couple-wedding-invitation' },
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

// Lead with customizable designs and keep Signature available in its own filter.
const templates = [
  ...SIGNATURE_TEMPLATES.map((tpl) => ({ ...tpl, desc: tpl.desc.en, video: tpl.hero, isImage: /\.(png|jpe?g|webp)$/i.test(tpl.hero) })),
  ...classicTemplates,
];

const FEATURED_TEMPLATE_IDS = ['rosas', 'atelierindigo', 'orange', 'editorial', 'excellence', 'cisnes', 'bloom', 'romanticgarden', 'pressedlovecomo', 'tropical', 'softscratch'];
const orderedTemplates = [...templates].sort((a, b) => {
  if (Boolean(a.signature) !== Boolean(b.signature)) return a.signature ? 1 : -1;
  const aIndex = FEATURED_TEMPLATE_IDS.indexOf(a.id);
  const bIndex = FEATURED_TEMPLATE_IDS.indexOf(b.id);
  return (aIndex === -1 ? FEATURED_TEMPLATE_IDS.length : aIndex) - (bIndex === -1 ? FEATURED_TEMPLATE_IDS.length : bIndex);
});

const spanishDescriptions = {
  ...Object.fromEntries(SIGNATURE_TEMPLATES.map((tpl) => [tpl.id, tpl.desc.es])),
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

const spanishTagLabels = { Signature: 'Signature', All: 'Todas', Popular: 'Populares', Elegant: 'Elegantes', Romantic: 'Románticas', Warm: 'Cálidas', New: 'Nuevas' };
const frenchTagLabels = { Signature: 'Signature', All: 'Toutes', Popular: 'Populaires', Elegant: 'Élégantes', Romantic: 'Romantiques', Warm: 'Chaleureuses', New: 'Nouveautés' };
const frenchDescriptions = {
  ...Object.fromEntries(SIGNATURE_TEMPLATES.map((tpl) => [tpl.id, tpl.desc.fr])),
  cisnes: 'Une romance élégante entre cygnes.', bloom: 'L’amour en pleine floraison.', romanticgarden: 'Un jardin floral enchanté.', pressedlovecomo: 'L’élégance du lac de Côme.', tropical: 'Un paradis tropical vibrant.', softscratch: 'Une révélation tout en douceur.', floral: 'Un écrin de fleurs délicates.', dolcevita: 'La côte italienne baignée de soleil.', webgencytemplate5: 'Un luxe contemporain aux détails botaniques.', tildatemplate2: 'Un minimalisme sombre aux accents dorés.', pressedloveteatro: 'Un lever de rideau théâtral et opulent.', pressedlovethevenue: 'Une célébration dans une villa de destination.', pressedlovesweetlove: 'Pêche, crème et tendresse romantique.', pressedlovefloral: 'Des pétales délicats et un jardin en fleurs.', pressedlovebigentrance: 'Une entrée cinématographique au sceau doré.',
  rosas: 'Des roses veloutées dans un bordeaux profond.', atelierindigo: 'Un ivoire éditorial aux détails indigo raffinés.', orange: 'Une terracotta solaire à la chaleur méditerranéenne.', editorial: 'Une typographie moderne sur un papier ivoire épuré.', excellence: 'Des fleurs architecturales à l’élégance champagne.'
};

export default function Templates({ locale = 'en' }) {
  const isSpanish = locale === 'es';
  const isFrench = locale === 'fr';
  const t = (english, spanish, french) => isFrench ? french : isSpanish ? spanish : english;
  const router = useRouter();
  const localizedRoute = (path) => locale === 'en' ? path : `/${locale}${path}`;
  const [filter, setFilter] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [playingTemplate, setPlayingTemplate] = useState(null);

  const PreviewIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: '-2px' }}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>;
  const SelectIcon = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginTop: '-2px' }}><polyline points="20 6 9 17 4 12"></polyline></svg>;
  const CloseIcon = () => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;

  const tags = ['All', 'Signature', 'Popular', 'Elegant', 'Romantic', 'Warm', 'New'];

  const filtered = filter === 'All' ? orderedTemplates
    : filter === 'Popular' ? orderedTemplates.filter(t => t.popular)
      : filter === 'New' ? orderedTemplates.filter(t => t.isNew)
      : filter === 'Signature' ? orderedTemplates.filter(t => t.signature)
      : orderedTemplates.filter(t => t.tag.toLowerCase() === filter.toLowerCase());

  const handleSelectAndContinue = (id) => {
    localStorage.setItem('selectedTemplate', id);
    router.push(localizedRoute(`/checkout?template=${encodeURIComponent(id)}`));
  };

  const openPreview = (e, t) => {
    e.stopPropagation();
    router.push(`/collections/${t.id}`);
  };

  return (
    <div style={{ backgroundColor: '#FAF9F6', minHeight: '100vh', fontFamily: 'var(--font-body)', color: '#3D2B1F' }}>
      <link href="https://fonts.googleapis.com/css2?family=Pinyon+Script&display=swap" rel="stylesheet" />
      <style>{`
        .tpl-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; }
        .tpl-card { border-radius: 16px; overflow: hidden; background: #fff; border: 1px solid rgba(0,0,0,0.05); box-shadow: 0 2px 12px rgba(0,0,0,0.03); transition: transform 0.25s, box-shadow 0.25s; cursor: pointer; }
        .tpl-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.08); }
        .tpl-img-wrap { position: relative; aspect-ratio: 3/4; overflow: hidden; background: #f0ede9; }
        .tpl-phone { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 55%; height: 75%; border-radius: 20px; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.15); border: 3px solid #222; }
        .tpl-info { padding: 1.25rem 1.5rem; }
        .tpl-actions { display: flex; gap: 0; border-top: 1px solid #f0ede9; }
        .tpl-actions button { flex: 1; padding: 0.75rem; border: none; background: none; cursor: pointer; font-size: 0.85rem; font-weight: 500; font-family: inherit; color: #555; display: flex; align-items: center; justify-content: center; gap: 0.4rem; transition: background 0.15s; }
        .tpl-actions button:hover { background: #faf8f5; }
        .tpl-actions button:first-child { border-right: 1px solid #f0ede9; }
        .tpl-badge { display: inline-block; font-size: 0.65rem; font-weight: 700; letter-spacing: 0.5px; padding: 0.15rem 0.5rem; border-radius: 4px; background: rgba(176,137,104,0.12); color: #b08968; margin-left: 0.5rem; vertical-align: middle; }
        .tpl-poster { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; background: radial-gradient(120% 80% at 50% 20%, #fbf7f1, color-mix(in srgb, var(--tpl-color) 22%, #efe7dc)); overflow: hidden; }
        .tpl-poster img { display: block; transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1); }
        .tpl-poster-contain { width: 82%; max-height: 64%; object-fit: contain; filter: drop-shadow(0 10px 14px rgba(40,25,15,0.25)); }
        .tpl-poster-photo { position: absolute; left: 50%; top: 18%; width: 24%; height: 44%; transform: translateX(-50%); object-fit: cover; filter: grayscale(1); }
        .tpl-poster-cover { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
        .tpl-card:hover .tpl-poster img { transform: scale(1.06) rotate(-1.5deg); }
        .tpl-poster-names { position: relative; margin-top: 8%; padding: 0.3rem 0.8rem; font-family: 'Pinyon Script', 'Snell Roundhand', cursive; font-size: 1.35rem; line-height: 1.1; color: var(--tpl-color); background: rgba(255,253,248,0.82); border-radius: 999px; }
        .tpl-poster-cover + .tpl-poster-names { position: absolute; bottom: 9%; margin: 0; }
        .tpl-poster-names em { font-style: normal; margin: 0 0.25em; font-size: 0.85em; }
        .tpl-popular.tpl-signature { left: 12px; right: auto; background: linear-gradient(105deg, #3d2b1f, #8a6a3f 50%, #3d2b1f); background-size: 200% 100%; animation: tplShine 4s linear infinite; }
        @keyframes tplShine { to { background-position: -200% 0; } }
        .tpl-popular { position: absolute; top: 12px; right: 12px; background: #b08968; color: #fff; font-size: 0.65rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: 6px; z-index: 2; letter-spacing: 0.5px; }
        .tpl-preview-btn { position: absolute; top: 12px; right: 12px; width: 32px; height: 32px; border-radius: 50%; background: rgba(255,255,255,0.85); backdrop-filter: blur(4px); border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.9rem; z-index: 2; }
        @media (max-width: 900px) { .tpl-grid { grid-template-columns: repeat(2, 1fr); gap: 1.25rem; } }
        @media (max-width: 550px) { .tpl-grid { grid-template-columns: 1fr; gap: 1rem; } }
        .back-btn { position: absolute; top: 1.5rem; left: 1.5rem; display: flex; align-items: center; gap: 0.5rem; color: #5C3A1E; text-decoration: none; font-weight: 600; font-size: 0.95rem; background: #fff; padding: 0.6rem 1.25rem; border-radius: 30px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); transition: all 0.2s ease; z-index: 10; border: 1px solid rgba(0,0,0,0.03); }
        .back-btn:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
      `}</style>

      {/* Navigation / Back Button */}
      <Link href={locale === 'en' ? "/" : `/${locale}`} className="back-btn">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="12" x2="5" y2="12"></line>
          <polyline points="12 19 5 12 12 5"></polyline>
        </svg>
        {t('Back', 'Volver', 'Retour')}
      </Link>

      {/* Header */}
      <div style={{ textAlign: 'center', padding: '4rem 2rem 2rem' }}>
        <h1 style={{ fontSize: '2.5rem', fontFamily: 'var(--font-heading)', fontWeight: 400, marginBottom: '0.75rem' }}>
          {t('Explore Our Design Collections', 'Explora nuestras colecciones de diseño', 'Explorez nos collections')}
        </h1>
        <p style={{ color: '#888', fontSize: '1rem', maxWidth: '500px', margin: '0 auto' }}>
          {t('Find the universe that matches your story. Every collection can be fully personalized.', 'Encontrad el universo que mejor encaje con vuestra historia. Todas las colecciones se pueden personalizar por completo.', 'Trouvez l’univers qui correspond à votre histoire. Chaque collection est entièrement personnalisable.')}
        </p>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', padding: '0 2rem 2.5rem', flexWrap: 'wrap' }}>
        {tags.map(tag => (
          <button key={tag} onClick={() => setFilter(tag)}
            style={{
              padding: '0.5rem 1.25rem', borderRadius: '30px', border: 'none',
              backgroundColor: filter === tag ? '#5C3A1E' : '#eee',
              color: filter === tag ? '#fff' : '#555',
              cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500, fontFamily: 'inherit',
              transition: 'all 0.15s'
            }}>
            {isSpanish ? spanishTagLabels[tag] : isFrench ? frenchTagLabels[tag] : tag}
          </button>
        ))}
      </div>

      {/* Template Grid */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 2rem 6rem' }}>
        <div className="tpl-grid">
          {filtered.map(t => (
            <div key={t.id} className="tpl-card" onClick={() => handleSelectAndContinue(t.id)} style={{
              borderColor: 'rgba(0,0,0,0.05)',
              borderWidth: '1px'
            }}>
              <div className="tpl-img-wrap">
                {t.signature ? <div className="tpl-popular tpl-signature">✦ {isSpanish ? 'NUEVA · SIGNATURE' : isFrench ? 'NOUVEAU · SIGNATURE' : 'NEW · SIGNATURE'}</div> : t.popular && <div className="tpl-popular">⭐ {isSpanish ? 'DESTACADA' : isFrench ? 'POPULAIRE' : 'POPULAR'}</div>}
                <button aria-label={isSpanish ? `Ver una vista previa de ${t.name}` : isFrench ? `Voir un aperçu de ${t.name}` : `Preview ${t.name}`} className="tpl-preview-btn" onClick={(e) => openPreview(e, t)}><PreviewIcon /></button>
                <div
                  className="tpl-phone"
                  onMouseEnter={() => setPlayingTemplate(t.id)}
                  onMouseLeave={() => setPlayingTemplate(null)}
                  onClick={(e) => { e.stopPropagation(); setPlayingTemplate(t.id); }}
                >
                  <div className="tpl-notch"></div>
                  <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', borderRadius: '16px', overflow: 'hidden', WebkitMaskImage: '-webkit-radial-gradient(white, black)', maskImage: 'radial-gradient(white, black)', WebkitBackfaceVisibility: 'hidden', backfaceVisibility: 'hidden', transform: 'translateZ(0)' }}>
                    {t.signature ? (
                      <div className="tpl-poster" style={{ '--tpl-color': t.color }}>
                        {t.id === 'photobooth' && <img src="/images/couple_beach_sunset_1782995185709.png" alt="" className="tpl-poster-photo" />}
                        <img src={t.thumb} alt="" loading="lazy" className={t.thumbFit === 'cover' ? 'tpl-poster-cover' : 'tpl-poster-contain'} />
                        <span className="tpl-poster-names">{t.partner1}<em>&amp;</em>{t.partner2}</span>
                      </div>
                    ) : (
                    <TemplateHeroPreview
                      partner1={t.partner1}
                      partner2={t.partner2}
                      date={t.date}
                      videoSrc={t.video}
                      envelopeSrc={t.envelope}
                      showEnvelope={!!t.envelope}
                      isImage={t.isImage || false}
                      previewImage={t.image}
                       active={playingTemplate === t.id}
                       preloadEnvelopeFrame
                       language={locale}
                    />
                    )}
                  </div>
                </div>
              </div>
              <div className="tpl-info">
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '0.35rem' }}>
                  <span style={{ fontWeight: 600, fontSize: '1.05rem' }}>{t.name}</span>
                  <span className="tpl-badge">{isSpanish ? ({ ELEGANT: 'ELEGANTE', ROMANTIC: 'ROMÁNTICA', WARM: 'CÁLIDA', NATURAL: 'NATURAL', MINIMAL: 'MINIMALISTA', DRAMATIC: 'DRAMÁTICA', NEW: 'NUEVA' }[t.tag] || t.tag) : isFrench ? ({ ELEGANT: 'ÉLÉGANTE', ROMANTIC: 'ROMANTIQUE', WARM: 'CHALEUREUSE', NATURAL: 'NATURELLE', MINIMAL: 'MINIMALISTE', DRAMATIC: 'SPECTACULAIRE', NEW: 'NOUVEAUTÉ' }[t.tag] || t.tag) : t.tag}</span>
                </div>
                <p style={{ color: '#999', fontSize: '0.85rem', lineHeight: 1.5 }}>{isSpanish ? spanishDescriptions[t.id] : isFrench ? (frenchDescriptions[t.id] || t.desc) : t.desc}</p>
              </div>
              <div className="tpl-actions">
                <button onClick={(e) => { e.stopPropagation(); openPreview(e, t); }}>
                  <PreviewIcon /> {isSpanish ? 'Vista previa' : isFrench ? 'Aperçu' : 'Preview'}
                </button>
                <button onClick={(e) => { e.stopPropagation(); handleSelectAndContinue(t.id); }} style={{ color: '#555', fontWeight: 500 }}>
                  <SelectIcon /> {isSpanish ? 'Elegir' : isFrench ? 'Choisir' : 'Select'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>



    </div>
  );
}
