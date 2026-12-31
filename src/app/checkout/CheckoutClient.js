"use client";

import { useState, useEffect, useMemo, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from '@/lib/supabase';
import { useDatabase } from "@/context/DatabaseContext";
import BordeauxTemplate from "@/components/templates/BordeauxTemplate";
import { getFirstFramePoster } from "@/components/TemplateHeroPreview";
import EnvelopeText from "@/components/EnvelopeText";
import { localizedEnvelope } from "@/lib/envelope-text.mjs";
import LocalizedSurface, { interfaceText } from "@/components/LocalizedSurface";
import { authenticatedFetch, weddingRequest } from '@/lib/wedding-client';
import CheckoutAuth, { GoogleMark, passwordCopy, passwordMessage, isEmail, MIN_PASSWORD_LENGTH } from '@/components/CheckoutAuth';
import { hasPaidAccess } from '@/lib/purchase-access.mjs';
import InvitationDetails from '@/components/InvitationDetails';
import { CONSENT_EVENT } from '@/lib/meta-tracking.mjs';
import MobileInvitationFunnel from "./MobileInvitationFunnel";
import { track } from "@/lib/analytics";
import { InstagramIcon, TikTokIcon } from "@/components/SocialVideos";
import InvitationReveal, { revealDuration } from "./InvitationReveal";
import { SIGNATURE_TEMPLATES, INTROLESS_IDS } from "@/lib/signature-catalog.mjs";


const FUNNEL_RESUME_KEY = 'folde-checkout-google-resume';
const AUTH_COPY = {
  en: { google: 'Continue with Google', or: 'or with your email', link: 'EMAIL ME A SIGN-IN LINK', sent: 'Check your inbox: we sent a sign-in link to', sentHint: 'Open it to continue. Your choices are saved in the link.', resuming: 'Signing you in…', googleError: 'Google sign-in could not start. Please use your email instead.' },
  fr: { google: 'Continuer avec Google', or: 'ou avec votre e-mail', link: 'RECEVOIR MON LIEN DE CONNEXION', sent: 'Vérifiez votre boîte mail : nous avons envoyé un lien de connexion à', sentHint: 'Ouvrez-le pour continuer. Vos choix sont enregistrés dans le lien.', resuming: 'Connexion en cours…', googleError: 'La connexion Google n’a pas pu démarrer. Utilisez votre e-mail.' },
  es: { google: 'Continuar con Google', or: 'o con vuestro correo', link: 'RECIBIR MI ENLACE DE ACCESO', sent: 'Revisad vuestro correo: hemos enviado un enlace de acceso a', sentHint: 'Abridlo para continuar. Vuestras elecciones van guardadas en el enlace.', resuming: 'Iniciando sesión…', googleError: 'No se pudo iniciar sesión con Google. Usad vuestro correo.' },
};

const themes = [
  { id: 'bordeaux', name: 'Bordeaux' },
  ...SIGNATURE_TEMPLATES.map((tpl) => ({ id: tpl.id, name: tpl.name })),
  { id: 'champagne', name: 'Champagne' },
  { id: 'ivory', name: 'Ivory' },
  { id: 'sage', name: 'Sage' },
  { id: 'terracotta', name: 'Terracotta' },
  { id: 'royalbordeaux', name: 'Royal Bordeaux' },
  { id: 'royalblue', name: 'Royal Blue' },
  { id: 'chocolate', name: 'Chocolate' },
  { id: 'rosebow', name: 'Blush Ribbon' },
  { id: 'majestic', name: 'Grand Heritage' },
  { id: 'thelaceedit', name: 'The Lace Edit' },
  { id: 'lejardin', name: 'Le Jardin' },
  { id: 'lacephotoscratch', name: 'Lace Photo Scratch' },
  { id: 'oasisroyale', name: 'Oasis Royale' },
  { id: 'tropical', name: 'Tropical' },
  { id: 'photoscratch', name: 'Photo Scratch' },
  { id: 'softscratch', name: 'Soft Scratch' },
  { id: 'cisnes', name: 'Cisnes' },
  { id: 'bloom', name: 'Bloom' },
  { id: 'floral', name: 'Floral' },
  { id: 'romanticgarden', name: 'Romantic Garden' },
  { id: 'blossomoud', name: 'Blossom Oud' },
  { id: 'dolcevita', name: 'Dolce Vita' },
  { id: 'webgencytemplate5', name: 'Velvet Garden' },
  { id: 'tildatemplate2', name: 'Noir Gold' },
  { id: 'pressedlovecomo', name: 'Como' },
  { id: 'pressedloveteatro', name: 'Teatro' },
  { id: 'pressedlovethevenue', name: 'The Venue' },
  { id: 'pressedlovesweetlove', name: 'Sweet Love' },
  { id: 'pressedlovefloral', name: 'Botanical Floral' },
  { id: 'pressedlovebigentrance', name: 'Big Entrance' },
  { id: 'rosas', name: 'Rosas' },
  { id: 'atelierindigo', name: 'Atelier Indigo' },
  { id: 'orange', name: 'Orange' },
  { id: 'editorial', name: 'Editorial' },
  { id: 'excellence', name: 'Excellence' },
];

const packages = [
  {
    id: 'essential',
    name: 'Standard',
    price: 29.90,
    originalPrice: 49.90,
    desc: 'Choose from our +15 exclusive templates and receive a personalized digital wedding invitation with your texts, photos and colours.',
    features: [
      'Choose 1 template from over 15 options',
      'Your colors and info applied',
      'RSVP + private dashboard',
      'Guest directory & table planner',
      'No AI credits included',
      'All languages supported',
      'Unlimited guests included'
    ]
  },
  {
    id: 'premium',
    name: 'Premium',
    price: 49.90,
    originalPrice: 83.20,
    desc: 'Personalize your invitation yourself with priority support, custom sections, and AI creation tools included.',
    features: [
      'Everything in Standard included',
      'Create up to 5 images with AI',
      'Create up to 5 music tracks with AI',
      'Express 24h Dedicated Support',
      'Self-service dashboard + priority support',
      'Custom sections (boarding pass, RSVP options)',
      'Unlimited revisions'
    ]
  },
  {
    id: 'Custom',
    name: 'Expert',
    price: 99.90,
    originalPrice: 166.50,
    desc: 'A bespoke hand-crafted experience with a dedicated creative brief, team review, and studio validation.',
    features: [
      '100% bespoke questionnaire onboarding',
      'Hand-crafted art direction',
      'Custom Envelope, Hero video, Menu & Photos',
      'Direct review & validation by our team',
      'Studio crafts and publishes your invitation after approval',
      'Concierge priority support',
      'Create up to 5 images with AI',
      'Create up to 5 music tracks with AI',
      'Everything in Premium'
    ]
  }
];

const ENVELOPE_OPTIONS = [
  { id: 'env_bordeaux', name: 'Bordeaux Envelope', url: '/videos/bordeaux.mp4', color: '#4a1523' },
  { id: 'env_seaview', name: 'Sea View Envelope', url: 'https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-1777314873141.mp4', color: '#d4c5b9' },
  { id: 'env_floral', name: 'Floral Envelope', url: 'https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-1777312876430.mp4', color: '#f5e3d7' },
  { id: 'env_luxury', name: 'Luxury Envelope', url: 'https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-1777314873141.mp4', color: '#d4c5b9' },
  { id: 'env_royal', name: 'Royal Envelope', url: 'https://kdcyugwruypwrmtllswt.supabase.co/storage/v1/object/public/invitation-assets/98032531-8029-42fd-8ba2-3f50d3ab7f3a/opening-animation-1777287974328.mp4', color: '#33403a' },
  { id: 'env_horizon_bordeaux', name: 'Bordeaux Horizon', url: '/videos/horizon-bordeaux.mp4', color: '#5C3A1E' },
  { id: 'env_royal_doves', name: 'Royal Doves', url: '/videos/royal-doves.mp4', color: '#e5dcd3' },
  { id: 'env_imperial_light', name: 'Imperial Light', url: '/videos/imperial-light.mp4', color: '#f3e5d8' },
  { id: 'env_golden_palace', name: 'Golden Palace', url: '/videos/golden-palace.mp4', color: '#d4af37' },
  { id: 'env_oriental_palace', name: 'Oriental Palace', url: '/videos/oriental-palace.mp4', color: '#c7b299' },
  { id: 'env_celestial_veil', name: 'Celestial Veil', url: '/videos/celestial-veil.mp4', color: '#e0e5ec' },
  { id: 'env_ivory_veil', name: 'Ivory Veil', url: '/videos/ivory-veil.mp4', color: '#f8f5f0' },
  { id: 'env_rose_veil', name: 'Rosé Veil', url: '/videos/rose-veil.mp4', color: '#f4e1e1' },
  { id: 'env_rose_bow', name: 'Rose Bow', url: 'https://maldives-demo.thedigitalyes.com/__l5e/assets-v1/ca66d869-63f5-40cc-8421-1b0df31922c2/rs-bow-v2.mp4', color: '#f3d9d7' },
  { id: 'env_majestic', name: 'Majestic', url: 'https://majestic-template.thedigitalyes.com/assets/intro-video-Dhn3t98e.mp4', color: '#7a5e42' },
  { id: 'env_thelaceedit', name: 'The Lace Edit', url: 'https://savethedate-thelaceedit.thedigitalyes.com/video/envelope-open.mp4', color: '#f3e5d8' },
  { id: 'env_lejardin', name: 'Le Jardin', url: 'https://savethedate-lejardin.thedigitalyes.com/video/envelope-open.mp4', color: '#f3e5d8' },
  { id: 'env_lejardin_image', name: 'Le Jardin Still', url: 'https://savethedate-lejardin.thedigitalyes.com/__l5e/assets-v1/08254d3d-25f6-40e6-a54a-6bc01219ec3e/envelope-v2.jpg', color: '#f3e5d8' },
  { id: 'env_lacephotoscratch', name: 'Lace Photo Scratch', url: 'https://savethedate-lacephotoscratch.thedigitalyes.com/video/envelope-open.mp4', color: '#f3e5d8' },
  { id: 'env_oasisroyale', name: 'Oasis Royale', url: 'https://savethedate-oasisroyale.thedigitalyes.com/video/envelope-open.mp4', color: '#f3e5d8' },
  { id: 'env_tropical', name: 'Tropical', url: 'https://savethedate-tropical.thedigitalyes.com/__l5e/assets-v1/276cb847-0eab-41c6-9ad6-30c90ab5ec34/envelope-open.mp4', color: '#f3e5d8' },
  { id: 'env_photoscratch', name: 'Photo Scratch', url: 'https://savethedate-photo-scratch.thedigitalyes.com/video/envelope-open.mp4', color: '#f3e5d8' },
  { id: 'env_softscratch', name: 'Soft Scratch', url: 'https://soft-scratch.thedigitalyes.com/video/envelope-open.mp4', color: '#f3e5d8' },
  { id: 'env_cisnes', name: 'Cisnes', url: 'https://savethedate-cisnes.thedigitalyes.com/video/envelope-open.mp4', color: '#f3e5d8' },
  { id: 'env_bloom', name: 'Bloom', url: 'https://savethedate-bloom.thedigitalyes.com/video/envelope-open.mp4', color: '#f3e5d8' },
  { id: 'env_save_date_floral', name: 'Floral', url: 'https://savethedate-floral.thedigitalyes.com/video/envelope-open.mp4', color: '#f3e5d8' },
  { id: 'env_romanticgarden', name: 'Romantic Garden', url: 'https://eftesa.com/assets/themes/romantic-garden/Floral-garden-intro-video.mp4', color: '#e8f0e8' },
  { id: 'env_pressedlovecomo', name: 'Como Blue Seal', url: 'https://pressedlove.com/demo-media/shared/wax-seal-blue-e30ba1e0.mp4', color: '#0c2340' },
  { id: 'env_pressedloveenvelope', name: 'Pressed Love Envelope', url: 'https://pressedlove.com/demo-media/shared/pressed-love-envelope-52d49bf5.mp4', color: '#221810' },
  { id: 'env_pressedlovegold', name: 'Big Entrance Gold Seal', url: 'https://pressedlove.com/demo-media/shared/wax-seal-yellow-dc798fa1.mp4', color: '#1a2744' },
  { id: 'env_rosas', name: 'Rosas Velvet', url: '/videos/bordeaux.mp4', color: '#3d0103' },
  { id: 'env_atelierindigo', name: 'Atelier Indigo', url: '/videos/ivory.mp4', color: '#f7f2ea' },
  { id: 'env_orange', name: 'Orange Terracotta', url: '/videos/terracotta.mp4', color: '#8a3f13' },
  { id: 'env_editorial', name: 'Editorial Paper', url: '/images/envelope-posters/ivory.webp', color: '#f2efe9' },
  { id: 'env_excellence', name: 'Excellence Floral', url: '/videos/sage.mp4', color: '#3a5542' },
  { id: 'env_custom', name: "I'll provide my own", color: '#888' },
];

const FEATURED_ENVELOPE_IDS = ['env_cisnes', 'env_bloom', 'env_romanticgarden', 'env_pressedlovecomo', 'env_tropical', 'env_softscratch'];
const prioritizedEnvelopes = (items) => [...items].sort((a, b) => {
  const aIndex = FEATURED_ENVELOPE_IDS.indexOf(a.id);
  const bIndex = FEATURED_ENVELOPE_IDS.indexOf(b.id);
  return (aIndex === -1 ? FEATURED_ENVELOPE_IDS.length : aIndex) - (bIndex === -1 ? FEATURED_ENVELOPE_IDS.length : bIndex);
});
const ORDERED_ENVELOPE_OPTIONS = prioritizedEnvelopes(ENVELOPE_OPTIONS);

const HERO_VIDEO_OPTIONS = [
  { id: 'hero_couple', name: 'Kissing Couple', url: '/videos/hero/kissing-couple.mp4' },
  { id: 'hero_seaview', name: 'Sea View', url: '/videos/hero/sea-view.mp4' },
  { id: 'hero_palm', name: 'Palm Zoom', url: '/videos/hero/palm-zoom.mp4' },
  { id: 'hero_car', name: 'Just Married Car', url: '/videos/hero/just-married-car.mp4' },
  { id: 'hero_castle', name: 'Castle', url: '/videos/hero/castle.mp4' },
  { id: 'hero_royal', name: 'Royal Heritage', url: '/videos/hero/royal-heritage.mp4' },
  { id: 'hero_sea_anim', name: 'Sea Animation', url: '/videos/hero/sea-animation.mp4' },
  { id: 'hero_sea_balcony', name: 'Seaview Balcony', url: '/videos/hero/seaview-balcony.mp4' },
  { id: 'hero_rose_bow', name: 'Blush Ribbon', url: 'https://maldives-demo.thedigitalyes.com/__l5e/assets-v1/ca66d869-63f5-40cc-8421-1b0df31922c2/rs-bow-v2.mp4' },
  { id: 'hero_thelaceedit', name: 'The Lace Edit', url: 'https://savethedate-thelaceedit.thedigitalyes.com/assets/hero-scratch-cover-CwPyg4DV.png' },
  { id: 'hero_lejardin', name: 'Le Jardin', url: 'https://savethedate-lejardin.thedigitalyes.com/__l5e/assets-v1/0d44b575-21a3-498b-856a-eaf9614d23c6/hero-video-compressed.mp4' },
  { id: 'hero_lacephotoscratch', name: 'Lace Photo Scratch', url: 'https://savethedate-lacephotoscratch.thedigitalyes.com/assets/hero-scratch-cover-reference-CIK32eF4.png' },
  { id: 'hero_oasisroyale', name: 'Oasis Royale', url: 'https://savethedate-oasisroyale.thedigitalyes.com/__l5e/assets-v1/775de535-0300-4a62-ae3b-dceee4b22ab7/hero-video-compressed.mp4' },
  { id: 'hero_tropical', name: 'Tropical', url: 'https://savethedate-tropical.thedigitalyes.com/__l5e/assets-v1/4689b4cd-298d-4b59-b560-7d443345b459/hero-bg.mp4' },
  { id: 'hero_bloom', name: 'Bloom', url: 'https://savethedate-bloom.thedigitalyes.com/__l5e/assets-v1/1bdda2ef-38b6-474c-a5cf-b37eaabdb36f/hero-video.mp4' },
  { id: 'hero_blossomoud', name: 'Blossom Oud', url: 'https://static.tildacdn.net/tild3332-3762-4233-a636-636233333133/Vector.png' },
  { id: 'hero_dolcevita', name: 'Dolce Vita', url: 'https://static.tildacdn.net/tild3733-3133-4232-b033-623736623262/romantic-moments-bea.png' },
  { id: 'hero_webgencytemplate5', name: 'Velvet Garden', url: 'https://static.tildacdn.net/tild3338-6332-4463-b639-623665353237/300592484d1f31590325.png' },
  { id: 'hero_pressedlovecomo', name: 'Como Villa', url: 'https://pressedlove.com/demo-media/como/hero-video.mp4' },
  { id: 'hero_pressedloveteatro', name: 'Teatro Curtain', url: 'https://pressedlove.com/demo-media/template-teatro/curtain-video-BAKLj3Y5.mp4' },
  { id: 'hero_pressedlovethevenue', name: 'The Venue Estate', url: 'https://pressedlove.com/demo-media/boda-mar-jaume/intro-video-BSNlV4m4.webm' },
  { id: 'hero_pressedlovesweetlove', name: 'Sweet Love', url: 'https://pressedlove.com/demo-media/boda-laura-javier/hero-video-new-G6oopIOA.mp4' },
  { id: 'hero_pressedlovefloral', name: 'Botanical Floral', url: 'https://pressedlove.com/demo-media/boda-maria-carlos/hero-video-1230-C27srnl9.mp4' },
  { id: 'hero_pressedlovebigentrance', name: 'Big Entrance', url: 'https://pressedlove.com/demo-media/theme-previews/theme-big-entrance.mp4' },
  { id: 'hero_rosas', name: 'Rosas', url: '/videos/hero/kissing-couple.mp4' },
  { id: 'hero_atelierindigo', name: 'Atelier Indigo', url: '/images/hero-posters/royal-heritage.webp' },
  { id: 'hero_orange', name: 'Orange', url: '/videos/hero/sea-view.mp4' },
  { id: 'hero_editorial', name: 'Editorial', url: '/images/hero-posters/kissing-couple.webp' },
  { id: 'hero_excellence', name: 'Excellence', url: '/videos/sage.mp4' },
  { id: 'hero_custom', name: "I'll provide my own" },
];

const SECTION_OPTIONS = [
  { key: 'intro', label: 'Introduction' },
  { key: 'venue', label: 'Venue' },
  { key: 'schedule', label: 'Schedule' },
  { key: 'dressCode', label: 'Dress Code' },
  { key: 'rsvp', label: 'RSVP' },
  { key: 'gallery', label: 'Photo Gallery' },
  { key: 'gifts', label: 'Gift Registry' },
];

const TEMPLATE_PRESETS = {
  ...Object.fromEntries(SIGNATURE_TEMPLATES.map((tpl) => [tpl.id, { envelope: tpl.envelopeId, hero: tpl.heroId }])),
  bordeaux: { envelope: 'env_bordeaux', hero: 'hero_couple' },
  champagne: { envelope: 'env_golden_palace', hero: 'hero_palm' },
  ivory: { envelope: 'env_ivory_veil', hero: 'hero_seaview' },
  sage: { envelope: 'env_floral', hero: 'hero_sea_anim' },
  terracotta: { envelope: 'env_royal', hero: 'hero_car' },
  royalbordeaux: { envelope: 'env_horizon_bordeaux', hero: 'hero_castle' },
  royalblue: { envelope: 'env_celestial_veil', hero: 'hero_royal' },
  chocolate: { envelope: 'env_luxury', hero: 'hero_sea_balcony' },
  rosebow: { envelope: 'env_rose_bow', hero: 'hero_rose_bow' },
  majestic: { envelope: 'env_majestic', hero: 'hero_royal' },
  thelaceedit: { envelope: 'env_thelaceedit', hero: 'hero_oasisroyale' },
  lejardin: { envelope: 'env_lejardin_image', hero: 'hero_lejardin' },
  lacephotoscratch: { envelope: 'env_lacephotoscratch', hero: 'hero_tropical' },
  oasisroyale: { envelope: 'env_oasisroyale', hero: 'hero_oasisroyale' },
  tropical: { envelope: 'env_tropical', hero: 'hero_tropical' },
  photoscratch: { envelope: 'env_photoscratch', hero: 'hero_seaview' },
  softscratch: { envelope: 'env_softscratch', hero: 'hero_palm' },
  cisnes: { envelope: 'env_cisnes', hero: 'hero_couple' },
  bloom: { envelope: 'env_bloom', hero: 'hero_bloom' },
  floral: { envelope: 'env_save_date_floral', hero: 'hero_sea_anim' },
  romanticgarden: { envelope: 'env_romanticgarden', hero: 'hero_bloom' },
  blossomoud: { envelope: 'env_luxury', hero: 'hero_blossomoud' },
  dolcevita: { envelope: 'env_floral', hero: 'hero_dolcevita' },
  webgencytemplate5: { envelope: 'env_luxury', hero: 'hero_webgencytemplate5' },
  tildatemplate2: { envelope: 'env_royal', hero: 'hero_royal' },
  pressedlovecomo: { envelope: 'env_pressedlovecomo', hero: 'hero_pressedlovecomo' },
  pressedloveteatro: { envelope: 'env_pressedloveenvelope', hero: 'hero_pressedloveteatro' },
  pressedlovethevenue: { envelope: 'env_pressedloveenvelope', hero: 'hero_pressedlovethevenue' },
  pressedlovesweetlove: { envelope: 'env_pressedloveenvelope', hero: 'hero_pressedlovesweetlove' },
  pressedlovefloral: { envelope: 'env_pressedloveenvelope', hero: 'hero_pressedlovefloral' },
  pressedlovebigentrance: { envelope: 'env_pressedlovegold', hero: 'hero_pressedlovebigentrance' },
  rosas: { envelope: 'env_rosas', hero: 'hero_rosas' },
  atelierindigo: { envelope: 'env_atelierindigo', hero: 'hero_atelierindigo' },
  orange: { envelope: 'env_orange', hero: 'hero_orange' },
  editorial: { envelope: 'env_editorial', hero: 'hero_editorial' },
  excellence: { envelope: 'env_excellence', hero: 'hero_excellence' },
};

const inputStyle = {
  width: '100%',
  padding: '1rem',
  borderRadius: '12px',
  border: '1px solid #e0dcd7',
  backgroundColor: '#faf8f5',
  fontSize: 'max(16px, 0.95rem)',
  outline: 'none',
  fontFamily: 'inherit',
  boxSizing: 'border-box',
};

const selectStyle = {
  ...inputStyle,
  appearance: 'none',
  backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'12\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23888\' stroke-width=\'2\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'/%3E%3C/svg%3E")',
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 1rem center',
  paddingRight: '2.5rem',
};

const LazyThumbnail = ({ src: storedSrc, language, couple, isEnvelope = false, active = false, interactive = false }) => {
  const { src, poster, text, initials } = localizedEnvelope(storedSrc, language, isEnvelope ? couple : undefined);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const ref = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        observer.disconnect();
      }
    }, { rootMargin: '160px' });

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  // Hero videos do not have local poster images. Playing only the selected or
  // hovered item leaves every other visible card on its neutral placeholder.
  // Limit loading to cards near the viewport, but play those cards so their
  // actual first frames are always visible in the horizontal selector.
  const shouldPlay = interactive && (inView || active || hovered);
  const shouldLoad = inView || active || hovered;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (shouldPlay) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [shouldPlay, shouldLoad]);

  return (
    <div
      ref={ref}
      onPointerEnter={(event) => interactive && event.pointerType === 'mouse' && setHovered(true)}
      onPointerLeave={(event) => interactive && event.pointerType === 'mouse' && setHovered(false)}
      style={{ width: '100%', height: '100%', position: 'relative', background: 'linear-gradient(145deg, #e8e0d8, #8b7564)' }}
    >
      {shouldLoad ? (
        <>
        <video
          ref={videoRef}
          src={src.includes('#t=') ? src : `${src}#t=0.001`}
          poster={poster || getFirstFramePoster(src, isEnvelope)}
          preload={shouldPlay ? "auto" : "metadata"}
          autoPlay={shouldPlay}
          loop={shouldPlay}
          muted
          playsInline
          style={{ width: '100%', height: '100%', objectFit: 'cover', pointerEvents: 'none' }}
        />
        {isEnvelope && <EnvelopeText text={text} initials={initials} />}
        </>
      ) : (
        <div style={{ width: '100%', height: '100%', backgroundColor: '#222' }} />
      )}
    </div>
  );
};

const renderMediaStartingFrame = (language, url, name, defaultColor = '#5C3A1E', isEnvelope = false, active = false, interactive = false, couple = undefined) => {
  if (!url) {
    return <div style={{ width: '100%', height: '100%', backgroundColor: defaultColor }} />;
  }
  const isImg = url.match(/\.(jpeg|jpg|gif|png|webp|svg)(\?.*)?$/i) || url.includes('Vector.png') || url.includes('romantic-moments-bea.png') || url.includes('300592484d1f31590325.png') || url.includes('hero-scratch-cover');
  if (isImg) {
    const image = localizedEnvelope(url, language, isEnvelope ? couple : undefined);
    return (
      <div style={{ position: 'relative', width: '100%', height: '100%' }}>
        <img src={image.src} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        {isEnvelope && <EnvelopeText text={image.text} initials={image.initials} />}
      </div>
    );
  }
  if (url.includes('cloudflarestream')) {
    return <img src={url.replace('manifest/video.m3u8', 'thumbnails/thumbnail.jpg?time=0s')} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
  }
  return <LazyThumbnail src={url} language={language} couple={couple} isEnvelope={isEnvelope} active={active} interactive={interactive} />;
};

const labelStyle = {
  fontSize: '0.8rem',
  color: '#888',
  letterSpacing: '1px',
  textTransform: 'uppercase',
  marginBottom: '0.5rem',
  display: 'block',
};

export default function CheckoutClient({ locale = "en" }) {
  return (
    <LocalizedSurface locale={locale}>
      <CheckoutContent locale={locale} />
    </LocalizedSurface>
  );
}

function CheckoutContent({ locale = "en" }) {
  const router = useRouter();
  const { currentUser, register, login, loginWithGoogle, signInOrCreate, createOrder, saveOrderDetails } = useDatabase();

  // Flow: 1=Package, 2=Preview+Personalize, 3=Email+Pay → /success
  // Premium/Custom: 1=Package, 2=Preview, 3=Email+Pay → 4=Wedding form → send email → done
  const [step, setStep] = useState(1);
  const [resumeFunnel,setResumeFunnel] = useState(false);
  const [resuming,setResuming] = useState(false);
  const [savingPreview, setSavingPreview] = useState(false);
  const [navigating, startNavigation] = useTransition();
  const googleReturn = useRef(false);
  const initialQuery = useRef(null);
  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(()=>{let active=true; const check=async()=>{const {data:{session}}=await supabase.auth.getSession();if(session && await hasPaidAccess(session) && active)router.replace(locale==='en'?'/dashboard':`/${locale}/dashboard`);};check().catch(()=>{});const {data:{subscription}}=supabase.auth.onAuthStateChange(()=>{setTimeout(()=>check().catch(()=>{}),0);});return()=>{active=false;subscription.unsubscribe();};},[locale,router]);
  const [isMobileViewport, setIsMobileViewport] = useState(null);
  const [desktopPreviewStage, setDesktopPreviewStage] = useState('editing');
  const [desktopSaving, setDesktopSaving] = useState(false);
  // Email first, then the password (sign in, or account created on the spot).
  const [desktopPassword, setDesktopPassword] = useState('');
  const [desktopPasswordStep, setDesktopPasswordStep] = useState(false);

  const [selectedPackage, setSelectedPackage] = useState(packages[0]);
  const [selectedTheme, setSelectedTheme] = useState(themes[0].id);

  // Account details (shared by all)
  const [account, setAccount] = useState({ name: '', partnerName: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');

  // Premium/Custom wedding form (shown AFTER payment)
  const [premiumForm, setPremiumForm] = useState({
    phone: '',
    weddingDate: '',
    weddingVenue: '',
    weddingCity: '',
    guestCount: '',
    envelopeChoice: '',
    heroVideoChoice: '',
    languages: '',
    colorPreferences: '',
    specialRequests: '',
    inspirationLinks: '',
    designStory: '',
    creativeDirection: '',
    sectionsWanted: ['intro', 'venue', 'schedule', 'rsvp', 'gallery'],
    menuDetails: '',
    menuFile: null,        // { name, content (base64) }
    galleryPhotos: [],     // Array of { name, content (base64) }
    customHeroVideo: null, // { name, content (base64) }
  });

  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState('');
  const [emailDeliveryWarning, setEmailDeliveryWarning] = useState('');
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [createdOrderSlug, setCreatedOrderSlug] = useState('');

  // Preview step state
  const [previewDate, setPreviewDate] = useState('');
  const [previewVenue, setPreviewVenue] = useState('');
  const [invitationDetails, setInvitationDetails] = useState({time:'', rsvpDeadline:''});
  const [previewStoryTitle, setPreviewStoryTitle] = useState('');
  const [previewStoryText, setPreviewStoryText] = useState('');
  const [selectedEnvelope, setSelectedEnvelope] = useState(ORDERED_ENVELOPE_OPTIONS[0].id);
  const [selectedHeroVideo, setSelectedHeroVideo] = useState(HERO_VIDEO_OPTIONS[0].id);
  const [envelopeKey, setEnvelopeKey] = useState(0);
  const previewPhoneScreenRef = useRef(null);

  const handleFileChange = (e, field) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    if (field === 'galleryPhotos') {
      const promises = files.map(file => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            resolve({
              name: file.name,
              size: file.size,
              type: file.type,
              content: reader.result.split(',')[1] // Strip prefix
            });
          };
          reader.readAsDataURL(file);
        });
      });

      Promise.all(promises).then(newPhotos => {
        setPremiumForm(prev => ({
          ...prev,
          galleryPhotos: [...prev.galleryPhotos, ...newPhotos]
        }));
      });
    } else if (field === 'customHeroVideo' || field === 'menuFile') {
      const file = files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setPremiumForm(prev => ({
          ...prev,
          [field]: {
            name: file.name,
            size: file.size,
            type: file.type,
            content: reader.result.split(',')[1] // Strip prefix
          }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const isCustomOnly = selectedPackage.id === 'Custom' || selectedPackage.id === 'custom';

  // Note: checkout fields intentionally start empty — the client enters their own details.

  useEffect(() => {
    const query = window.matchMedia('(max-width: 768px)');
    const updateViewport = () => setIsMobileViewport(query.matches);
    updateViewport();
    query.addEventListener?.('change', updateViewport);
    return () => query.removeEventListener?.('change', updateViewport);
  }, []);

  useEffect(() => {
    const scrollToPageTop = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    scrollToPageTop();
    const frameId = window.requestAnimationFrame(scrollToPageTop);
    const timerId = window.setTimeout(scrollToPageTop, 100);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    const saved = typeof window !== 'undefined' && localStorage.getItem('selectedTemplate');
    // Keep the initial query across effect replays after the OAuth URL is cleaned.
    initialQuery.current ??= window.location.search;
    const params = new URLSearchParams(initialQuery.current);
    const requestedTemplate = params.get('template');
    // A previous Signature visit must not remove customization from a fresh start.
    const explicit = themes.some(t => t.id === requestedTemplate) ? requestedTemplate : null;
    const savedClassic = themes.some(t => t.id === saved) && !INTROLESS_IDS.has(saved);
    const initialTemplate = explicit || (savedClassic ? saved : 'bordeaux');
    let restoreDesign = false;
    if (requestedTemplate) track('select_item', { item_list_id: 'collections', item_list_name: 'Collections', items: [{ item_id: requestedTemplate, item_name: requestedTemplate, item_category: 'design' }] });
    if (typeof window !== 'undefined') {
      let resumed = null;
      const resumeToken = explicit ? null : params.get('resume');
      if (resumeToken) {
        try {
          const normalized = resumeToken.replace(/-/g, '+').replace(/_/g, '/');
          const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
          const bytes = Uint8Array.from(atob(padded), char => char.charCodeAt(0));
          resumed = JSON.parse(new TextDecoder().decode(bytes));
        } catch (error) {
          console.warn('Unable to restore the emailed preview.', error);
        }
      }
      const savedPreviewDraft = sessionStorage.getItem('checkoutPreviewDraft') || localStorage.getItem('checkoutPreviewDraft');
      if (savedPreviewDraft || resumed) {
        try {
          const draft = { ...JSON.parse(savedPreviewDraft || '{}'), ...resumed };
          setAccount(prev => ({
            ...prev,
            name: draft.name || prev.name,
            partnerName: draft.partnerName || prev.partnerName,
            email: draft.email || prev.email,
          }));
          restoreDesign = draft.selectedTheme === initialTemplate || (!explicit && (resumed || params.has('continue')));
          if (restoreDesign && themes.some(t => t.id === draft.selectedTheme)) setSelectedTheme(draft.selectedTheme);
          if (ORDERED_ENVELOPE_OPTIONS.some(option => option.id === draft.selectedEnvelope)) setSelectedEnvelope(draft.selectedEnvelope);
          if (HERO_VIDEO_OPTIONS.some(option => option.id === draft.selectedHeroVideo)) setSelectedHeroVideo(draft.selectedHeroVideo);
          if (draft.previewDate) setPreviewDate(draft.previewDate);
          if (draft.previewVenue) setPreviewVenue(draft.previewVenue);
          if (draft.invitationDetails) setInvitationDetails(draft.invitationDetails);
          if (draft.previewStoryTitle) setPreviewStoryTitle(draft.previewStoryTitle);
          if (draft.previewStoryText) setPreviewStoryText(draft.previewStoryText);
        } catch (error) {
          console.warn('Unable to restore the live preview draft.', error);
        }
      }
      const landingPartner1 = params.get('partner1')?.trim();
      const landingPartner2 = params.get('partner2')?.trim();
      if (landingPartner1 || landingPartner2) {
        setAccount(prev => ({
          ...prev,
          name: landingPartner1 || prev.name,
          partnerName: landingPartner2 || prev.partnerName,
        }));
        // Names must not stay in the address: measurement tools read it, and stay
        // off while it holds personal details. The tab's draft keeps them on reload.
        try {
          const kept = JSON.parse(savedPreviewDraft || '{}');
          sessionStorage.setItem('checkoutPreviewDraft', JSON.stringify({ ...kept, name: landingPartner1 || kept.name, partnerName: landingPartner2 || kept.partnerName }));
          const clean = new URL(window.location.href);
          clean.searchParams.delete('partner1');
          clean.searchParams.delete('partner2');
          window.history.replaceState(window.history.state, '', clean);
          window.dispatchEvent(new Event(CONSENT_EVENT));
        } catch {}
      }
      // A design explicitly chosen from the landing page always wins over an
      // older preview draft, while the couple's previously entered details stay intact.
      if (!restoreDesign && themes.some(theme => theme.id === initialTemplate)) {
        setSelectedTheme(initialTemplate);
        localStorage.setItem('selectedTemplate', initialTemplate);
        const preset = TEMPLATE_PRESETS[initialTemplate];
        if (preset) {
          setSelectedEnvelope(preset.envelope);
          setSelectedHeroVideo(preset.hero);
          setEnvelopeKey(key => key + 1);
        }
      }
      const plan = params.get('plan');
      let foundPlan = null;
      if (plan) {
        foundPlan = packages.find(p => p.id.toLowerCase() === plan.toLowerCase());
        if (foundPlan) setSelectedPackage(foundPlan);
      }
      if (params.get('step') === '3' && foundPlan) {
        router.replace(locale === 'en' ? '/packages' : `/${locale}/packages`);
      } else if (params.get('step') === '4') {
        setStep(4);
        const slugParam = params.get('slug');
        if (slugParam) setCreatedOrderSlug(slugParam);
      }
    }
  }, []);

  const restartInvitationPreview = () => {
    if (previewPhoneScreenRef.current) previewPhoneScreenRef.current.scrollTop = 0;
    setEnvelopeKey(k => k + 1);
  };

  // Debounced preview state to prevent video re-initialization memory leaks while typing
  const [debouncedAccount, setDebouncedAccount] = useState(account);
  const [debouncedPreviewDate, setDebouncedPreviewDate] = useState(previewDate);
  const [debouncedPreviewVenue, setDebouncedPreviewVenue] = useState(previewVenue);
  const [debouncedPreviewStoryTitle, setDebouncedPreviewStoryTitle] = useState(previewStoryTitle);
  const [debouncedPreviewStoryText, setDebouncedPreviewStoryText] = useState(previewStoryText);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedAccount(account), 300);
    return () => clearTimeout(timer);
  }, [account.name, account.partnerName]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedPreviewDate(previewDate), 300);
    return () => clearTimeout(timer);
  }, [previewDate]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedPreviewVenue(previewVenue), 300);
    return () => clearTimeout(timer);
  }, [previewVenue]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedPreviewStoryTitle(previewStoryTitle), 300);
    return () => clearTimeout(timer);
  }, [previewStoryTitle]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedPreviewStoryText(previewStoryText), 300);
    return () => clearTimeout(timer);
  }, [previewStoryText]);

  const total = selectedPackage.price;
  const originalTotal = selectedPackage.originalPrice;
  const themeName = themes.find(t => t.id === selectedTheme)?.name || 'Editorial';

  const localizedRoute = (path) => locale === 'en' ? path : `/${locale}${path}`;
  const formatPreviewDate = (dateStr) => {
    if (dateStr === 'TBD') return locale === 'fr' ? 'DATE À CONFIRMER' : locale === 'es' ? 'FECHA POR CONFIRMAR' : 'DATE TO BE CONFIRMED';
    if (!dateStr) return locale === 'fr' ? '27 MAI 2026' : locale === 'es' ? '27 MAY 2026' : 'MAY 27, 2026';
    const d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d.getTime())) return locale === 'fr' ? '27 MAI 2026' : locale === 'es' ? '27 MAY 2026' : 'MAY 27, 2026';
    return d.toLocaleDateString(locale === 'fr' ? 'fr-FR' : locale === 'es' ? 'es-ES' : 'en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
  };

  const envObj = ORDERED_ENVELOPE_OPTIONS.find(e => e.id === selectedEnvelope);
  const heroObj = HERO_VIDEO_OPTIONS.find(h => h.id === selectedHeroVideo);

  // The names as typed, without the placeholders of the preview: the envelopes
  // show the couple's initials only once there is a name.
  const typedCouple = useMemo(() => ({ partner1: debouncedAccount.name, partner2: debouncedAccount.partnerName }), [debouncedAccount.name, debouncedAccount.partnerName]);

  const previewData = useMemo(() => ({
    language: locale,
    partner1: debouncedAccount.name || interfaceText(locale, 'Your Name'),
    partner2: debouncedAccount.partnerName || interfaceText(locale, "Partner's Name"),
    date: formatPreviewDate(debouncedPreviewDate),
    time: invitationDetails.time || '16:00',
    rsvpDeadline: invitationDetails.rsvpDeadline,
    ceremonyVenue: debouncedPreviewVenue || 'Your Dream Venue',
    receptionVenue: debouncedPreviewVenue || '',
    storyTitle: debouncedPreviewStoryTitle,
    storyText: debouncedPreviewStoryText,
    themeId: selectedTheme,
    videos: {
      envelope: envObj?.url || '',
      hero: heroObj?.url || '',
    },
    timeline: [
      { time: "15:00", title: "Ceremony" },
      { time: "16:30", title: "Cocktail" },
      { time: "19:00", title: "Dinner" },
      { time: "22:00", title: "Party" },
    ],
    accommodations: [],
    menu: [
      { course: "Starter", dish: "..." },
      { course: "Main", dish: "..." },
      { course: "Dessert", dish: "..." },
    ],
    sections: {
      showIntro: true,
      showVenue: true,
      showSchedule: true,
      showBoardingPass: false,
      showRSVP: true,
      showGallery: true,
      showDressCode: true,
      showGuestGallery: true,
      showGifts: true,
    },
    gallery: [
      "/images/couple_beach_sunset_1782995185709.png",
      "/images/couple_elegant_dinner_1782995195329.png",
      "/images/couple_forest_walk_1782995203954.png",
      "/images/couple_cafe_smile_1782995212728.png",
    ],
    guestGallery: [
      "/images/couple_cafe_smile_1782995212728.png",
      "/images/couple_beach_sunset_1782995185709.png",
    ],
    images: {},
  }), [locale, debouncedAccount.name, debouncedAccount.partnerName, debouncedPreviewDate, debouncedPreviewVenue, debouncedPreviewStoryTitle, debouncedPreviewStoryText, invitationDetails, selectedTheme, selectedEnvelope, selectedHeroVideo]);

  useEffect(() => {
    if (desktopPreviewStage !== 'building') return;
    const timer = window.setTimeout(() => setDesktopPreviewStage('venue'), revealDuration());
    return () => window.clearTimeout(timer);
  }, [desktopPreviewStage]);

  const stopDesktop = (reason, message) => {
    track('funnel_error', { funnel: 'create_invitation', device: 'desktop', step_name: desktopPreviewStage === 'email' ? 'account' : 'design', reason });
    setAuthError(message);
  };
  const handleNextStep = async () => {
    setAuthError('');
    if (step === 1) {
      if (!INTROLESS_IDS.has(selectedTheme) && !selectedEnvelope) {
        stopDesktop('envelope_missing', interfaceText(locale, 'Please select an envelope animation to continue.'));
        return;
      }
      if (!INTROLESS_IDS.has(selectedTheme) && !selectedHeroVideo) {
        stopDesktop('cover_missing', interfaceText(locale, 'Please select a hero theme video to continue.'));
        return;
      }
      if (!account.name.trim() || !account.partnerName.trim()) {
        stopDesktop('names_missing', locale === 'fr' ? 'Indiquez vos deux prénoms pour continuer.' : locale === 'es' ? 'Indicad vuestros dos nombres para continuar.' : 'Please enter both names to continue.');
        // The name fields sit below the design choices: bring the empty one into view.
        const missing = document.querySelectorAll('.checkout-grid input[type=text]')[account.name.trim() ? 1 : 0];
        missing?.scrollIntoView({ block: 'center' });
        missing?.focus({ preventScroll: true });
        return;
      }
      document.activeElement?.blur?.();
      track('start_customization');
      if (currentUser) {
        setDesktopSaving(true);
        try { await completeMobileFunnel(currentUser.email); }
        catch (error) { setAuthError(error.message); }
        finally { setDesktopSaving(false); }
        return;
      }
      if (INTROLESS_IDS.has(selectedTheme)) {
        setDesktopPreviewStage('venue');
        return;
      }
      setDesktopPreviewStage('building');

      return;
    }
    if (step === 2) {
      saveFunnelDraft();
      setStep(3);
      window.scrollTo(0, 0);
      return;
    }
    if (step === 3) {
      if (!account.email) {
        setAuthError('Please enter your email address.');
        return;
      }
      if (!currentUser) {
        setAuthError('Please sign in from the packages page before paying.');
        router.push(localizedRoute('/packages'));
        return;
      }
      await handlePayment();
      return;
    }
  };

  const handleBack = () => {
    if (step === 3) {
      router.push(locale === 'en' ? '/packages' : `/${locale}/packages`);
    } else if (step === 2) {
      setStep(1);
    } else {
      router.push(localizedRoute('/collections'));
    }
    window.scrollTo(0, 0);
  };

  const handlePayment = async () => {
    setPaymentProcessing(true);

    // Save pending order info to localStorage (needed after Stripe redirect)
    if (typeof window !== 'undefined') {
      localStorage.setItem('pendingOrder', JSON.stringify({
        name: account.name,
        partnerName: account.partnerName,
        email: account.email,
        theme: selectedTheme,
        previewData: {
          ...previewData,
          partner1: account.name,
          partner2: account.partnerName,
          date: formatPreviewDate(previewDate),
          ceremonyVenue: previewVenue || 'Your Dream Venue',
          receptionVenue: previewVenue || '',
          storyTitle: previewStoryTitle,
          storyText: previewStoryText,
        },
        plan: selectedPackage.name,
        planId: selectedPackage.id,
        price: total,
      }));
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Please sign in before paying.');
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({
          plan: selectedPackage.id,
          name: account.name,
          partnerName: account.partnerName,
          email: account.email,
          theme: selectedTheme,
          locale,
        }),
      });

      const data = await response.json();

      if (data.url) {
        track('begin_checkout', { currency: 'USD', value: total, event_id: `checkout_${data.sessionId}` });
        // Redirect to Stripe Checkout
        window.location.href = data.url;
      } else {
        console.error('No checkout URL returned:', data.error);
        setPaymentProcessing(false);
        alert(interfaceText(locale, 'Payment error:') + ' ' + (data.error || interfaceText(locale, 'Please try again.')));
      }
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentProcessing(false);
      alert(interfaceText(locale, 'An error occurred. Please try again.'));
    }
  };

  const handleSendOrder = async () => {
    setSending(true);
    setSendError('');
    setEmailDeliveryWarning('');
    try {
      const envObj = ORDERED_ENVELOPE_OPTIONS.find(e => e.id === premiumForm.envelopeChoice);
      const heroObj = HERO_VIDEO_OPTIONS.find(h => h.id === premiumForm.heroVideoChoice);
      const envName = envObj?.name || premiumForm.envelopeChoice || 'Not specified';
      const heroName = heroObj?.name || premiumForm.heroVideoChoice || 'Not specified';

      const attachments = [];
      if (premiumForm.menuFile) {
        attachments.push({
          filename: premiumForm.menuFile.name,
          content: premiumForm.menuFile.content,
        });
      }
      if (premiumForm.customHeroVideo) {
        attachments.push({
          filename: premiumForm.customHeroVideo.name,
          content: premiumForm.customHeroVideo.content,
        });
      }
      if (premiumForm.galleryPhotos && premiumForm.galleryPhotos.length > 0) {
        premiumForm.galleryPhotos.forEach(p => {
          attachments.push({
            filename: p.name,
            content: p.content,
          });
        });
      }

      // ── 1. Auto-create the Expert site with questionnaire data ──
      const slug = createdOrderSlug;
      if (!slug || !saveOrderDetails) {
        throw new Error('We could not identify your order. Please sign in again and retry.');
      }

      {
        // Format the wedding date for display
        let formattedDate = '';
        if (premiumForm.weddingDate) {
          const d = new Date(premiumForm.weddingDate + 'T00:00:00');
          if (!isNaN(d.getTime())) {
            formattedDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase();
          }
        }

        // Map section keys to section flags
        const sectionsMap = {};
        SECTION_OPTIONS.forEach(s => {
          const key = 'show' + s.key.charAt(0).toUpperCase() + s.key.slice(1);
          sectionsMap[key] = premiumForm.sectionsWanted.includes(s.key);
        });

        const siteDetails = {
          partner1: account.name || currentUser?.name || '',
          partner2: account.partnerName || currentUser?.partnerName || '',
          date: formattedDate || 'TBD',
          time: invitationDetails.time || '16:00',
    rsvpDeadline: invitationDetails.rsvpDeadline,
          ceremonyVenue: premiumForm.weddingVenue || '',
          receptionVenue: premiumForm.weddingCity || '',
          themeId: selectedTheme,
          storyTitle: previewStoryTitle || '',
          storyText: previewStoryText || '',
          videos: {
            envelope: envObj?.url || '',
            hero: heroObj?.url || '',
          },
          sections: {
            showIntro: sectionsMap.showIntro !== false,
            showVenue: sectionsMap.showVenue !== false,
            showSchedule: sectionsMap.showSchedule !== false,
            showRSVP: sectionsMap.showRsvp !== false,
            showGallery: sectionsMap.showGallery || false,
            showDressCode: sectionsMap.showDressCode || false,
            showMenu: true,
            showGifts: true,
            showBoardingPass: false,
          },
          timeline: [
            { time: '15:00', title: 'Ceremony' },
            { time: '16:30', title: 'Cocktail' },
            { time: '19:00', title: 'Dinner' },
            { time: '22:00', title: 'Party' },
          ],
          menu: premiumForm.menuDetails ? [
            { course: 'Details', dish: premiumForm.menuDetails }
          ] : [
            { course: 'Starter', dish: '...' },
            { course: 'Main', dish: '...' },
            { course: 'Dessert', dish: '...' },
          ],
          accommodations: [],
          images: {},
          colorPreferences: premiumForm.colorPreferences || '',
          languages: premiumForm.languages || '',
          phone: premiumForm.phone || '',
          guestCount: premiumForm.guestCount || '',
          envelopeChoice: envName,
          heroVideoChoice: heroName,
          specialRequests: premiumForm.specialRequests || '',
          inspirationLinks: premiumForm.inspirationLinks || '',
          designStory: premiumForm.designStory || '',
          creativeDirection: premiumForm.creativeDirection || '',
          submittedAssets: attachments.map(({ filename }) => filename),
        };

        const wasSaved = await saveOrderDetails(slug, siteDetails);
        if (!wasSaved) {
          throw new Error('We could not save your invitation details. Please try again.');
        }
        console.log('Expert site auto-created for slug:', slug);
      }

      // ── 2. Notify the Foldè studio. A mail issue must never lose the brief. ──
      let deliveryWarning = '';
      try {
        const emailRes = await authenticatedFetch('/api/send-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug,
            packageName: selectedPackage.name,
            price: total,
            name: account.name || currentUser?.name || 'Client',
            partnerName: account.partnerName || currentUser?.partnerName || 'Partner',
            email: account.email || currentUser?.email,
            phone: premiumForm.phone,
            weddingDate: premiumForm.weddingDate,
            weddingVenue: premiumForm.weddingVenue,
            weddingCity: premiumForm.weddingCity,
            guestCount: premiumForm.guestCount,
            selectedTheme: themeName,
            envelopeChoice: envName,
            heroVideoChoice: heroName,
            languages: premiumForm.languages,
            colorPreferences: premiumForm.colorPreferences,
            specialRequests: premiumForm.specialRequests,
            inspirationLinks: premiumForm.inspirationLinks,
            designStory: premiumForm.designStory,
            creativeDirection: premiumForm.creativeDirection,
            sectionsWanted: premiumForm.sectionsWanted.map(
              k => SECTION_OPTIONS.find(s => s.key === k)?.label || k
            ),
            menuDetails: premiumForm.menuDetails,
            attachments,
          }),
        });
        const emailData = await emailRes.json().catch(() => ({}));
        if (!emailRes.ok || !emailData.success || emailData.method !== 'resend') {
          deliveryWarning = emailData.error || 'The studio notification could not be sent automatically.';
        }
      } catch (emailErr) {
        console.error('Expert studio notification error:', emailErr);
        deliveryWarning = 'The studio notification could not be sent automatically.';
      }

      setEmailDeliveryWarning(deliveryWarning);
      setSent(true);
    } catch (err) {
      console.error('handleSendOrder error:', err);
      setSendError(err?.message || 'We could not save your details. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const toggleSection = (key) => {
    setPremiumForm(prev => ({
      ...prev,
      sectionsWanted: prev.sectionsWanted.includes(key)
        ? prev.sectionsWanted.filter(k => k !== key)
        : [...prev.sectionsWanted, key]
    }));
  };

  // Google sign-in returns to the saved funnel. Email uses a password. OAuth
  // come back to /checkout?resume=…&continue=1, which restores the couple's
  // choices (even in a new tab or on another device) and resumes the funnel.
  const funnelReturnPath = (email = '') => {
    const bytes = new TextEncoder().encode(JSON.stringify({
      name: account.name, partnerName: account.partnerName, email,
      selectedTheme, selectedEnvelope, selectedHeroVideo, previewDate, previewVenue, invitationDetails,
    }));
    let binary = '';
    bytes.forEach(byte => { binary += String.fromCharCode(byte); });
    const token = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
    return `${localizedRoute('/checkout')}?resume=${token}&continue=1`;
  };
  const saveFunnelDraft = () => {
    const localDraft = {
      name: account.name, partnerName: account.partnerName, email: '',
      selectedTheme, selectedEnvelope, selectedHeroVideo,
      previewDate, previewVenue, invitationDetails, previewStoryTitle, previewStoryText,
      previewData: { ...previewData, partner1: account.name, partner2: account.partnerName, ceremonyVenue: previewVenue, time: invitationDetails.time || previewData.time, rsvpDeadline: invitationDetails.rsvpDeadline },
    };
    sessionStorage.setItem('checkoutPreviewDraft', JSON.stringify(localDraft));
    localStorage.setItem('checkoutPreviewDraft', JSON.stringify(localDraft));
  };
  const continueWithGoogle = async () => {
    setAuthError('');
    saveFunnelDraft();
    try { sessionStorage.setItem(FUNNEL_RESUME_KEY, '1'); } catch {}
    const result = await loginWithGoogle(funnelReturnPath());
    if (!result.success) throw new Error('Google sign-in could not start.');
  };
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    let resume = googleReturn.current || params.get('continue') === '1';
    try {
      if (sessionStorage.getItem(FUNNEL_RESUME_KEY) === '1') resume = true;
      sessionStorage.removeItem(FUNNEL_RESUME_KEY);
    } catch {}
    if (!resume) return;
    googleReturn.current = true;
    setResuming(true);
    if (params.has('continue')) {
      params.delete('continue');
      params.delete('resume');
      const query = params.toString();
      window.history.replaceState(null, '', window.location.pathname + (query ? `?${query}` : '') + window.location.hash);
    }
    // Keep the form off screen until the OAuth session check has settled.
    let active = true;
    const fallback = window.setTimeout(() => {
      active = false;
      setResuming(false);
    }, 15000);
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      window.clearTimeout(fallback);
      if (session) setResumeFunnel(true);
      else setResuming(false);
    }).catch(() => {
      window.clearTimeout(fallback);
      if (active) setResuming(false);
    });
    return () => { active = false; window.clearTimeout(fallback); };
  }, []);
  const completeMobileFunnel = async (email, password) => {
    // Auth publishes the user before the draft has been saved. Do not let
    // the signed-in step list redirect the login screen to the date form.
    setSaveFailed(false);
    setSavingPreview(true);
    try {
      await saveAndContinue(email, password);
    } catch (error) {
      setSaveFailed(true);
      throw error;
    } finally {
      setSavingPreview(false);
      setResuming(false);
    }
  };
  const saveAndContinue = async (email, password) => {
    let {data:{session}}=await supabase.auth.getSession();
    if(!session){
      if (!password) throw new Error(locale === 'fr' ? 'Session expirée. Reconnectez-vous.' : locale === 'es' ? 'Sesión caducada. Vuelve a iniciar sesión.' : 'Session expired. Please sign in again.');
      saveFunnelDraft();
      const result = await signInOrCreate(email, password, { name: account.name || '', partner_name: account.partnerName || '' });
      if(!result.success) throw new Error(passwordMessage(result, locale));
      ({data:{session}} = await supabase.auth.getSession());
      if(!session) throw new Error(passwordMessage({ code: 'confirm-email' }, locale));
    }
    if(await hasPaidAccess(session)){startNavigation(() => router.replace(localizedRoute('/dashboard')));return;}
    email=session.user.email;
    const finalAccount = { ...account, name: account.name.trim(), partnerName: account.partnerName.trim(), email };
    const draft = {
      name: finalAccount.name,
      partnerName: finalAccount.partnerName,
      email,
      selectedTheme,
      selectedEnvelope,
      selectedHeroVideo,
      previewDate,
      previewVenue,
      invitationDetails,
      previewStoryTitle,
      previewStoryText,
      previewData: {
        ...previewData,
        themeId: selectedTheme,
        selectedEnvelope,
        selectedHeroVideo,
        partner1: finalAccount.name,
        partner2: finalAccount.partnerName,
        date: formatPreviewDate(previewDate),
        ceremonyVenue: previewVenue || 'Your Dream Venue',
        receptionVenue: previewVenue || '',
        storyTitle: previewStoryTitle,
        storyText: previewStoryText,
      },
    };
    setAccount(finalAccount);
    sessionStorage.setItem('checkoutPreviewDraft', JSON.stringify(draft));
    localStorage.setItem('checkoutPreviewDraft', JSON.stringify(draft));
    localStorage.setItem('selectedTemplate', selectedTheme);

    const bytes = new TextEncoder().encode(JSON.stringify({
      name: draft.name,
      partnerName: draft.partnerName,
      email: draft.email,
      selectedTheme,
      selectedEnvelope,
      selectedHeroVideo,
      previewDate,
    }));
    let binary = '';
    bytes.forEach(byte => { binary += String.fromCharCode(byte); });
    const resumeToken = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');

    try {
      const result = await weddingRequest('/api/send-preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, locale, name: draft.name, partnerName: draft.partnerName, resumeToken, draft }),
      });
      if (!result.saved) throw new Error(result.error || 'Unable to save preview.');
    } catch (error) {
      console.warn('Preview could not be saved.', error);
      throw error;
    }
    // Back from pricing should restore this design, including after Google OAuth.
    const backUrl = new URL(window.location.href);
    for (const key of ['partner1', 'partner2', 'continue', 'resume']) backUrl.searchParams.delete(key);
    backUrl.searchParams.set('template', selectedTheme);
    window.history.replaceState(window.history.state, '', backUrl);
    track('generate_lead', { lead_source: 'invitation_preview', design: selectedTheme || '', device: isMobileViewport ? 'mobile' : 'desktop' });

    startNavigation(() => router.push(locale === 'en' ? '/packages' : `/${locale}/packages`));
  };
  // GA4: desktop progress through the creation funnel (mobile is tracked in MobileInvitationFunnel).
  useEffect(() => {
    // Read the viewport directly: the state starts as "desktop" before detection.
    if (isMobileViewport || window.matchMedia('(max-width: 768px)').matches) return;
    const stepName = step === 1 ? (desktopPreviewStage === 'email' ? 'account' : desktopPreviewStage === 'venue' ? 'details' : desktopPreviewStage === 'building' ? null : 'design') : `step_${step}`;
    if (stepName) track('funnel_step', { funnel: 'create_invitation', device: 'desktop', step_name: stepName });
  }, [isMobileViewport, step, desktopPreviewStage]);
  const resumedFunnel = useRef(false);
  useEffect(() => {
    if (!resumeFunnel || resumedFunnel.current) return;
    if (!account.name || !account.partnerName) {
      setResumeFunnel(false);
      setResuming(false);
      return;
    }
    resumedFunnel.current = true;
    completeMobileFunnel('').catch(() => {
      setResuming(false);
      setAuthError('We could not securely save your preview. Please try again.');
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resumeFunnel, account.name, account.partnerName]);

  if (saveFailed && currentUser) {
    return <main style={{ minHeight: '100svh', display: 'grid', placeContent: 'center', padding: 24, textAlign: 'center' }}>
      <p role="alert">{locale === 'fr' ? 'Impossible d’enregistrer votre invitation pour le moment.' : locale === 'es' ? 'No se ha podido guardar la invitación.' : 'Could not save your invitation.'}</p>
      <button className="btn-primary" onClick={() => completeMobileFunnel(currentUser.email).catch(() => {})}>
        {locale === 'fr' ? 'Réessayer' : locale === 'es' ? 'Reintentar' : 'Try again'}
      </button>
    </main>;
  }

  if (resuming || navigating || (savingPreview && currentUser)) {
    return (
      <main role="status" aria-live="polite" style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', padding: '2rem', color: '#3d2b1f', background: '#faf7f1', textAlign: 'center' }}>
        <div>
          <div style={{ width: 52, height: 52, margin: '0 auto 1.4rem', borderRadius: '50%', border: '3px solid #eadfd2', borderTopColor: '#5C3A1E', animation: 'folde-spin 1s linear infinite' }} />
          <style>{`@keyframes folde-spin { to { transform: rotate(360deg); } }`}</style>
          <h1 style={{ margin: '0 0 .5rem', fontFamily: 'var(--font-heading)', fontWeight: 400, fontSize: '1.9rem' }}>{AUTH_COPY[locale]?.resuming || AUTH_COPY.en.resuming}</h1>
          <p style={{ margin: 0, color: '#8b796b' }}>{account.name && account.partnerName ? `${account.name} & ${account.partnerName}` : ''}</p>
        </div>
      </main>
    );
  }

  // ─── STEP 4: Payment processing overlay ───
  if (paymentProcessing) {
    return (
      <div style={{ backgroundColor: '#faf8f5', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-body)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: '3px solid #f0ede9', borderTopColor: '#5C3A1E', margin: '0 auto 2rem', animation: 'spin 1s linear infinite' }}></div>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          <h1 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-heading)', color: '#1a1a1a', marginBottom: '0.5rem' }}>Processing Payment</h1>
          <p style={{ color: '#888', fontSize: '0.95rem' }}>Please wait while we secure your order...</p>
        </div>
      </div>
    );
  }

  // Avoid flashing the desktop form before the mobile viewport is known.
  if (isMobileViewport === null && step === 1) {
    return <div aria-busy="true" style={{ minHeight: '100svh', background: '#faf7f1' }} />;
  }

  if (isMobileViewport && step === 1) {
    return (
      <MobileInvitationFunnel
        locale={locale}
        account={account}
        setAccount={setAccount}
        previewDate={previewDate}
        setPreviewDate={setPreviewDate}
        previewVenue={previewVenue}
        setPreviewVenue={setPreviewVenue}
        invitationDetails={invitationDetails}
        setInvitationDetails={setInvitationDetails}
        selectedEnvelope={selectedEnvelope}
        setSelectedEnvelope={setSelectedEnvelope}
        selectedHeroVideo={selectedHeroVideo}
        setSelectedHeroVideo={setSelectedHeroVideo}
        envelopeOptions={ORDERED_ENVELOPE_OPTIONS}
        heroOptions={HERO_VIDEO_OPTIONS}
        onComplete={completeMobileFunnel}
        onGoogle={continueWithGoogle}
        signedIn={Boolean(currentUser)}
        skipDesign={INTROLESS_IDS.has(selectedTheme)}
      />
    );
  }

  if (!isMobileViewport && step === 1 && (!currentUser || desktopSaving) && desktopPreviewStage !== 'editing') {
    const emailCopy = locale === 'fr'
      ? { title: 'Votre aperçu est prêt', text: 'Indiquez votre e-mail pour enregistrer vos choix et retrouver votre invitation à tout moment.', button: 'ENREGISTRER ET VOIR LES FORMULES' }
      : locale === 'es'
        ? { title: 'Vuestra vista previa está lista', text: 'Introducid vuestro e-mail para guardar las opciones y recuperar la invitación cuando queráis.', button: 'GUARDAR Y VER LOS PLANES' }
        : { title: 'Your preview is ready', text: 'Enter your email to save your choices and find your invitation anytime.', button: 'SAVE PREVIEW & SEE PACKAGES' };
    const submitDesktopPreview = async (event) => {
      event.preventDefault();
      setAuthError('');
      if (!isEmail(account.email)) return stopDesktop('email_invalid', passwordCopy(locale).invalidEmail);
      if (!currentUser && !desktopPasswordStep) { setDesktopPasswordStep(true); return; }
      if (!currentUser && desktopPassword.length < MIN_PASSWORD_LENGTH) return stopDesktop('password_short', passwordCopy(locale).short);
      setDesktopSaving(true);
      try { await completeMobileFunnel(account.email.trim(), desktopPassword); }
      catch (error) { setAuthError(error?.message || passwordCopy(locale).short); }
      setDesktopSaving(false);
    };
    const authCopy = AUTH_COPY[locale] || AUTH_COPY.en;
    const desktopGoogle = async () => {
      setDesktopSaving(true);
      try { await continueWithGoogle(); } catch { setAuthError(authCopy.googleError); setDesktopSaving(false); }
    };
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '2rem', color: '#3d2b1f', background: 'radial-gradient(circle at 80% 10%, rgba(176,137,104,.18), transparent 32%), #faf7f1' }}>
        {desktopPreviewStage === 'building' ? (
          <InvitationReveal account={account} locale={locale} date={previewDate} />
        ) : desktopPreviewStage === 'venue' ? (
          <form onSubmit={(event) => { event.preventDefault(); setAuthError(''); setDesktopPreviewStage('email'); window.scrollTo(0, 0); }} style={{ width: 'min(100%, 600px)' }}>
            <InvitationDetails locale={locale} venue={previewVenue} setVenue={setPreviewVenue} details={invitationDetails} setDetails={setInvitationDetails} weddingDate={previewDate} />
            <button type="submit" style={{ width: '100%', minHeight: 58, marginTop: '1.2rem', border: 0, borderRadius: 999, color: '#fffaf3', background: 'linear-gradient(110deg,#3c2519,#704626)', fontWeight: 800, cursor: 'pointer' }}>{passwordCopy(locale).continue.toUpperCase()} →</button>
          </form>
        ) : (
          <form onSubmit={submitDesktopPreview} style={{ width: 'min(100%, 540px)', padding: 'clamp(2rem,5vw,3.5rem)', border: '1px solid rgba(61,43,31,.12)', borderRadius: 30, background: '#fffdf9', boxShadow: '0 28px 80px rgba(61,43,31,.13)', textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, display: 'grid', placeItems: 'center', margin: '0 auto 1.5rem', borderRadius: '50%', color: '#fff', background: '#6e7b56', boxShadow: '0 0 0 12px #eef1e9', fontSize: '1.6rem' }}>✓</div>
            <h1 style={{ margin: '0 0 .75rem', fontFamily: 'var(--font-heading)', fontSize: 'clamp(2.2rem,5vw,3.4rem)', fontWeight: 400 }}>{emailCopy.title}</h1>
            <p style={{ margin: '0 auto 1.7rem', maxWidth: 430, color: '#806f62', lineHeight: 1.6 }}>{emailCopy.text}</p>
            <>
            {!currentUser && <>
              <button type="button" onClick={desktopGoogle} disabled={desktopSaving} style={{ width: '100%', minHeight: 58, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, border: '1px solid #d9cbbb', borderRadius: 999, color: '#1a1a1a', background: '#fff', fontWeight: 700, fontSize: '1rem', cursor: 'pointer' }}><GoogleMark />{authCopy.google}</button>
              <p aria-hidden="true" style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '1.1rem 0', color: '#8a7867', fontSize: '.8rem' }}><span style={{ flex: 1, height: 1, background: '#e3d6c8' }} />{authCopy.or}<span style={{ flex: 1, height: 1, background: '#e3d6c8' }} /></p>
            </>}
            <input type="email" autoComplete="email" disabled={desktopSaving} value={account.email || ''} onChange={(event) => { setAccount((value) => ({ ...value, email: event.target.value })); setAuthError(''); }} placeholder="you@example.com" style={{ ...inputStyle, height: 62, marginBottom: '1rem' }} />
            {desktopPasswordStep && !currentUser && <div style={{ textAlign: 'left', marginBottom: '1rem' }}>
              <input type="password" autoComplete="current-password" value={desktopPassword} onChange={(event) => setDesktopPassword(event.target.value)} placeholder={passwordCopy(locale).password} aria-label={passwordCopy(locale).password} style={{ ...inputStyle, height: 62 }} />
              <small style={{ display: 'block', marginTop: '.5rem', color: '#806f62', lineHeight: 1.5 }}>{passwordCopy(locale).hint}</small>
            </div>}
            {authError && <p role="alert" style={{ color: '#a33b32', margin: '0 0 .75rem', fontSize: '.84rem' }}>{authError}</p>}
            <button type="submit" disabled={desktopSaving} style={{ width: '100%', minHeight: 58, border: 0, borderRadius: 999, color: '#fffaf3', background: 'linear-gradient(110deg,#3c2519,#704626)', fontWeight: 800, cursor: 'pointer' }}>{desktopSaving ? '…' : currentUser || desktopPasswordStep ? emailCopy.button : passwordCopy(locale).continue.toUpperCase()} →</button>
            </>
            <small style={{ display: 'block', marginTop: '.9rem', color: '#8b796b' }}>{locale === 'fr' ? 'Privé, sécurisé et modifiable à tout moment.' : locale === 'es' ? 'Privado, seguro y editable en cualquier momento.' : 'Private, secure and editable at any time.'}</small>
            <button type="button" disabled={desktopSaving} onClick={() => { setAuthError(''); setDesktopPasswordStep(false); setDesktopPreviewStage('venue'); }} style={{ marginTop: '1rem', padding: '.5rem 1rem', border: 0, background: 'none', color: '#806f62', font: 'inherit', fontSize: '.88rem', textDecoration: 'underline', cursor: 'pointer' }}>← {locale === 'fr' ? 'Retour au lieu' : locale === 'es' ? 'Volver al lugar' : 'Back to the venue'}</button>
          </form>
        )}
      </main>
    );
  }

  return (
    <div style={{ backgroundColor: '#faf8f5', minHeight: '100vh', fontFamily: 'var(--font-body)', color: '#1a1a1a', position: 'relative' }}>
      <style>{`
        .checkout-bottom-bar-inner {
          background-color: rgba(250, 248, 245, 0.95);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border-top: 1px solid rgba(0, 0, 0, 0.06);
          padding: 0.75rem 1.5rem 1rem;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .checkout-back-btn {
          width: 56px;
          height: 56px;
          border-radius: 14px;
          border: 1px solid #e0dcd7;
          background-color: #faf8f5;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.1rem;
          color: #555;
          flex-shrink: 0;
          transition: all 0.2s ease;
        }

        .checkout-back-btn:hover {
          border-color: #5C3A1E;
          color: #5C3A1E;
        }

        .checkout-main-btn {
          flex: 1;
          height: 56px;
          border-radius: 14px;
          border: none;
          background-color: #5C3A1E;
          color: #fff;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          font-family: inherit;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 1.25rem;
          transition: all 0.2s ease;
          letter-spacing: 0.5px;
          min-width: 0;
        }

        .checkout-main-btn:hover:not(:disabled) {
          background-color: #4A2E18;
          transform: translateY(-1px);
        }

        .checkout-btn-text {
          font-size: 0.95rem;
          font-weight: 600;
          letter-spacing: 0.5px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .checkout-btn-price {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          white-space: nowrap;
          flex-shrink: 0;
        }

        .checkout-old-price {
          text-decoration: line-through;
          opacity: 0.65;
          font-size: 0.85rem;
          font-weight: 400;
        }

        .checkout-final-price {
          font-size: 0.95rem;
          font-weight: 700;
        }

        .checkout-pay-badge {
          display: flex;
          align-items: center;
          gap: 0.4rem;
          margin-top: 0.4rem;
          font-size: 0.72rem;
          color: #888;
        }

        .pay-chip {
          padding: 1px 5px;
          border-radius: 4px;
          font-weight: 700;
          font-size: 0.58rem;
          letter-spacing: 0.2px;
        }

        .pay-chip-apple {
          background: #000;
          color: #fff;
        }

        .pay-chip-google {
          background: #fff;
          color: #555;
          border: 1px solid #ddd;
        }

        /* ─── Preview Step Layout ─── */
        .preview-step-wrapper {
          display: flex;
          flex-direction: row-reverse;
          min-height: calc(100vh - 60px);
        }
        .preview-form-side {
          flex: 1;
          padding: 3rem 2.5rem 160px;
          overflow-y: auto;
          max-height: calc(100vh - 60px);
        }
        .preview-phone-side {
          width: 440px;
          background: linear-gradient(180deg, #f5f1ea 0%, #ede7dc 100%);
          border-right: 1px solid rgba(0,0,0,0.06);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          position: sticky;
          top: 60px;
          height: calc(100vh - 60px);
          flex-shrink: 0;
        }
        .preview-phone-frame {
          width: 280px;
          height: 580px;
          background: linear-gradient(145deg, #1a1a1a 0%, #0a0a0a 100%);
          border-radius: 44px;
          padding: 10px;
          box-shadow: 0 30px 70px rgba(0,0,0,0.22), 0 0 0 1px rgba(255,255,255,0.08) inset, 0 2px 4px rgba(255,255,255,0.05) inset;
          position: relative;
          animation: phoneSlideIn 0.7s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .preview-phone-frame::before {
          content: '';
          position: absolute;
          top: 14px;
          left: 50%;
          transform: translateX(-50%);
          width: 90px;
          height: 22px;
          background: #0a0a0a;
          border-radius: 0 0 14px 14px;
          z-index: 2;
        }
        .preview-phone-screen {
          width: 100%;
          height: 100%;
          background-color: #fff;
          border-radius: 34px;
          overflow: hidden;
          position: relative;
          overflow-y: auto;
          overflow-x: hidden;
          overscroll-behavior: contain;
          -ms-overflow-style: none;
          scrollbar-width: none;
          display: flex;
          flex-direction: column;
          align-items: center;
          -webkit-mask-image: -webkit-radial-gradient(white, black);
          mask-image: radial-gradient(white, black);
          -webkit-backface-visibility: hidden;
          -moz-backface-visibility: hidden;
          backface-visibility: hidden;
          transform: translateZ(0);
        }
        .preview-phone-screen::-webkit-scrollbar {
          display: none;
        }
        .preview-phone-template-inner {
          width: 450px;
          min-height: 100%;
          height: auto;
          display: flex;
          flex-direction: column;
          flex-shrink: 0;
          zoom: 0.5777;
          margin: 0 auto;
        }
        @keyframes phoneSlideIn {
          from { opacity: 0; transform: translateY(40px) scale(0.92); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes formFadeIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .preview-form-card {
          animation: formFadeIn 0.5s ease-out;
        }
        .preview-input-active {
          border-color: #5C3A1E !important;
          box-shadow: 0 0 0 3px rgba(92,58,30,0.08) !important;
        }
        @media (max-width: 1024px) {
          .preview-step-wrapper {
            flex-direction: column;
            max-width: 600px;
            margin: 0 auto;
            padding: 2rem 1.5rem 160px;
          }
          .preview-form-side {
            padding: 0;
            overflow-y: visible;
            max-height: none;
          }
          .preview-phone-side {
            width: 100%;
            position: relative;
            top: auto;
            height: auto;
            border-right: none;
            border-radius: 24px;
            padding: 2.5rem 1rem;
            margin-top: 2rem;
          }
          .preview-phone-frame {
            width: 260px;
            height: 540px;
          }
          .preview-phone-template-inner {
            zoom: 0.5333;
          }
        }
        @media (max-width: 600px) {
          .preview-step-wrapper {
            padding: 1.5rem 1rem 140px;
          }
          .preview-phone-side {
            padding: 2rem 0.5rem;
            margin-top: 1.5rem;
          }
          .preview-phone-frame {
            width: 250px;
            height: 520px;
            border-radius: 38px;
          }
          .preview-phone-template-inner {
            zoom: 0.5111;
          }
        }

        @media (max-width: 600px) {
          .mobile-hide { display: none !important; }
          .checkout-bottom-bar-inner {
            padding: 0.65rem 1rem 0.85rem !important;
          }
          .checkout-back-btn {
            width: 52px !important;
            height: 54px !important;
            border-radius: 14px !important;
            font-size: 1.1rem !important;
          }
          .checkout-main-btn {
            height: 54px !important;
            border-radius: 14px !important;
            padding: 0 1.1rem !important;
            box-shadow: 0 6px 20px rgba(92,58,30,0.28) !important;
          }
          .checkout-btn-text {
            font-size: 0.92rem !important;
            font-weight: 700 !important;
            letter-spacing: 0.4px !important;
          }
          .checkout-btn-price {
            gap: 0.4rem !important;
          }
          .checkout-old-price {
            font-size: 0.78rem !important;
          }
          .checkout-final-price {
            font-size: 0.95rem !important;
            font-weight: 700 !important;
          }
          .checkout-pay-badge {
            margin-top: 0.35rem !important;
            font-size: 0.72rem !important;
          }
          .checkout-box { padding: 1.5rem 1rem !important; }
          .checkout-grid { grid-template-columns: 1fr !important; }
          .checkout-container:not(.preview-active) { padding-bottom: 80px !important; }
          .checkout-container.preview-active { padding: 0 !important; max-width: none !important; }
          input, select, textarea { width: 100% !important; box-sizing: border-box; }
        }
      `}</style>

      {/* ─── Top Header ─── */}
      {step <= 4 && !sent && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 2rem', borderBottom: '1px solid rgba(0,0,0,0.06)', position: 'sticky', top: 0, backgroundColor: 'rgba(250,248,245,0.95)', backdropFilter: 'blur(12px)', zIndex: 10 }}>
          <button onClick={handleBack} style={{ background: '#fff', border: '1px solid #e0dcd7', padding: '0.45rem 1rem', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#555', fontSize: '0.85rem', fontFamily: 'inherit' }}>
            ← {step === 1 ? 'Templates' : 'Back'}
          </button>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontWeight: 600, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#2c2c2c' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#b08968' }}></span>
              {locale === 'fr' ? `Formule ${interfaceText(locale, selectedPackage.name)}` : locale === 'es' ? `Plan ${interfaceText(locale, selectedPackage.name)}` : `${selectedPackage.name} Package`}
            </div>
            {step > 1 && step <= 3 && (
              <div style={{ display: 'flex', gap: '4px', marginTop: '6px' }}>
                {[1, 2, 3].map(s => (
                  <div key={s} style={{ width: '32px', height: '3px', borderRadius: '2px', backgroundColor: step >= s ? '#5C3A1E' : '#e0dcd7' }}></div>
                ))}
              </div>
            )}
          </div>
          {step === 1 ? <div style={{ width: '64px' }} aria-hidden="true" /> : (
            <div style={{ fontSize: '1rem' }}>
              <span style={{ textDecoration: 'line-through', opacity: 0.4, marginRight: '0.4rem', fontSize: '0.85rem' }}>{originalTotal}$</span>
              <span style={{ fontWeight: 700 }}>{total}$</span>
            </div>
          )}
        </div>
      )}

      <div className={`checkout-container ${step === 1 ? 'preview-active' : ''}`} style={{ maxWidth: step === 1 ? 'none' : '600px', margin: '0 auto', padding: step === 4 ? '0' : step === 1 ? '0' : '3rem 1.5rem 120px' }}>

        {/* ═══ STEP 1: PERSONALIZE + PREVIEW ═══ */}
        {step === 1 && (
          <div className="preview-step-wrapper">
            {/* ── Form Panel ── */}
            <div className="preview-form-side">
              <div style={{ maxWidth: '520px', margin: '0 auto' }}>
                {/* Header with Social Proof */}
                <div className="preview-form-card" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>

                  {/* Social Proof Pill Badge */}
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    backgroundColor: '#ffffff',
                    padding: '0.45rem 1.1rem 0.45rem 0.6rem',
                    borderRadius: '30px',
                    border: '1px solid rgba(176, 137, 104, 0.25)',
                    boxShadow: '0 4px 18px rgba(0,0,0,0.04)',
                    marginBottom: '1rem'
                  }}>
                    {/* As seen on TikTok & Instagram */}
                    <div style={{ display: 'flex', alignItems: 'center' }} aria-hidden="true">
                      <span style={{ display: 'grid', placeItems: 'center', width: '28px', height: '28px', borderRadius: '50%', border: '2px solid #fff', background: '#2c1b10', color: '#f3e2c7' }}><TikTokIcon /></span>
                      <span style={{ marginLeft: '-8px', display: 'flex' }}><span style={{ display: 'grid', placeItems: 'center', width: '28px', height: '28px', borderRadius: '50%', border: '2px solid #fff', background: 'linear-gradient(135deg,#b98a4c,#7a4a26)', color: '#f3e2c7' }}><InstagramIcon /></span></span>
                    </div>
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '.04em', color: '#4a3324' }}>As seen on TikTok &amp; Instagram</span>
                  </div>

                  <h1 style={{ fontSize: '2rem', fontWeight: 400, fontFamily: 'var(--font-heading)', color: '#1a1a1a', marginBottom: '0.4rem' }}>Live Personalization Preview</h1>
                  <p style={{ color: '#888', fontSize: '0.95rem', lineHeight: 1.5, marginBottom: '0.75rem' }}>Select your preferred envelope animation, background video, and details to preview your invitation live.</p>

                  {/* Customer Review Quote Pill */}
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.45rem 1rem',
                    backgroundColor: '#FAF5F0',
                    borderRadius: '20px',
                    border: '1px solid rgba(176, 137, 104, 0.18)'
                  }}>
                    <span style={{ fontSize: '0.8rem' }}>💬</span>
                    <p style={{ fontSize: '0.78rem', color: '#5C3A1E', fontStyle: 'italic', margin: 0, fontWeight: 500 }}>
                      &ldquo;Our guests were captivated from the moment they opened it!&rdquo; <span style={{ fontStyle: 'normal', opacity: 0.75, fontWeight: 600 }}>&mdash; Camille &amp; Antoine</span>
                    </p>
                  </div>
                </div>

                {/* Envelope Selection Card */}
                <div className="preview-form-card" style={{ ...(INTROLESS_IDS.has(selectedTheme) ? { display: 'none' } : {}), backgroundColor: '#fff', borderRadius: '20px', padding: '1.5rem', border: '1px solid rgba(0,0,0,0.06)', marginBottom: '1rem', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: '0.68rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', marginBottom: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
                      Envelope Animation
                    </div>
                    <span style={{ fontSize: '0.65rem', color: '#aaa', textTransform: 'none', letterSpacing: 0 }}>Scroll horizontally →</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.6rem', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'thin' }}>
                    {ORDERED_ENVELOPE_OPTIONS.map(env => {
                      const isSelected = selectedEnvelope === env.id;
                      return (
                        <div
                          key={env.id}
                          onClick={() => {
                            setSelectedEnvelope(env.id);
                            setEnvelopeKey(k => k + 1);
                          }}
                          style={{
                            flex: '0 0 105px',
                            border: isSelected ? '2.5px solid #5C3A1E' : '1px solid #e0dcd7',
                            borderRadius: '14px', padding: '0.35rem', cursor: 'pointer',
                            backgroundColor: isSelected ? '#faf5f6' : '#fff',
                            transition: 'all 0.2s', textAlign: 'center'
                          }}
                        >
                          <div style={{ width: '100%', height: '160px', borderRadius: '10px', overflow: 'hidden', backgroundColor: env.color || '#ccc', position: 'relative' }}>
                            {renderMediaStartingFrame(locale, env.url, env.name, env.color || '#4a1523', true, false, false, typedCouple)}
                          </div>
                          <div style={{ fontSize: '0.7rem', fontWeight: isSelected ? 700 : 500, marginTop: '0.4rem', color: isSelected ? '#5C3A1E' : '#444', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                            {env.name.replace(' Envelope', '')}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Hero Video Selection Card */}
                <div className="preview-form-card" style={{ ...(INTROLESS_IDS.has(selectedTheme) ? { display: 'none' } : {}), backgroundColor: '#fff', borderRadius: '20px', padding: '1.5rem', border: '1px solid rgba(0,0,0,0.06)', marginBottom: '1rem', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: '0.68rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', marginBottom: '1rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18" /><line x1="7" y1="2" x2="7" y2="22" /><line x1="17" y1="2" x2="17" y2="22" /><line x1="2" y1="12" x2="22" y2="12" /><line x1="2" y1="7" x2="7" y2="7" /><line x1="2" y1="17" x2="7" y2="17" /><line x1="17" y1="17" x2="22" y2="17" /><line x1="17" y1="7" x2="22" y2="7" /></svg>
                      Hero Theme Video
                    </div>
                    <span style={{ fontSize: '0.65rem', color: '#aaa', textTransform: 'none', letterSpacing: 0 }}>Scroll horizontally →</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', overflowX: 'auto', paddingBottom: '0.6rem', WebkitOverflowScrolling: 'touch', scrollbarWidth: 'thin' }}>
                    {HERO_VIDEO_OPTIONS.map(hero => {
                      const isSelected = selectedHeroVideo === hero.id;
                      return (
                        <div
                          key={hero.id}
                          onClick={() => setSelectedHeroVideo(hero.id)}
                          style={{
                            flex: '0 0 105px',
                            border: isSelected ? '2.5px solid #5C3A1E' : '1px solid #e0dcd7',
                            borderRadius: '14px', padding: '0.35rem', cursor: 'pointer',
                            backgroundColor: isSelected ? '#faf5f6' : '#fff',
                            transition: 'all 0.2s', textAlign: 'center'
                          }}
                        >
                          <div style={{ width: '100%', height: '160px', borderRadius: '10px', overflow: 'hidden', backgroundColor: '#eaeaea', position: 'relative' }}>
                            {renderMediaStartingFrame(locale, hero.url, hero.name, '#33403a', false, isSelected, true)}
                          </div>
                          <div style={{ fontSize: '0.7rem', fontWeight: isSelected ? 700 : 500, marginTop: '0.4rem', color: isSelected ? '#5C3A1E' : '#444', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                            {hero.name}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Couple Names Card */}
                <div className="preview-form-card" style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '1.75rem', border: '1px solid rgba(0,0,0,0.06)', marginBottom: '1rem', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: '0.68rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', marginBottom: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                    The Couple
                  </div>
                  <div className="checkout-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                    <div>
                      <label style={{ ...labelStyle, marginBottom: '0.4rem' }}>First name</label>
                      <input
                        type="text"
                        placeholder="e.g. Sophie"
                        value={account.name || ''}
                        onChange={e => setAccount({ ...account, name: e.target.value })}
                        onFocus={e => e.target.classList.add('preview-input-active')}
                        onBlur={e => e.target.classList.remove('preview-input-active')}
                        style={{ ...inputStyle, transition: 'border-color 0.3s, box-shadow 0.3s' }}
                      />
                    </div>
                    <div>
                      <label style={{ ...labelStyle, marginBottom: '0.4rem' }}>Partner's name</label>
                      <input
                        type="text"
                        placeholder="e.g. Lucas"
                        value={account.partnerName || ''}
                        onChange={e => setAccount({ ...account, partnerName: e.target.value })}
                        onFocus={e => e.target.classList.add('preview-input-active')}
                        onBlur={e => e.target.classList.remove('preview-input-active')}
                        style={{ ...inputStyle, transition: 'border-color 0.3s, box-shadow 0.3s' }}
                      />
                    </div>
                  </div>
                  {/* Live indicator */}
                  {(account.name || account.partnerName) && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.85rem', fontSize: '0.75rem', color: '#b08968' }}>
                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#b08968', animation: 'pulse 2s infinite' }}></span>
                      Updating preview…
                    </div>
                  )}
                </div>

                {/* Date & Venue Card */}
                <div className="preview-form-card" style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '1.75rem', border: '1px solid rgba(0,0,0,0.06)', marginBottom: '1rem', boxShadow: '0 4px 20px rgba(0,0,0,0.02)' }}>
                  <div style={{ fontSize: '0.68rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', marginBottom: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                    Wedding Details
                  </div>
                  <div style={{ marginBottom: '0.85rem' }}>
                    <label style={{ ...labelStyle, marginBottom: '0.4rem' }}>Wedding date <span style={{ fontWeight: 400, opacity: 0.5, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
                    <input
                      type="date"
                      value={previewDate === 'TBD' ? '' : previewDate}
                      onChange={e => setPreviewDate(e.target.value)}
                      onFocus={e => e.target.classList.add('preview-input-active')}
                      onBlur={e => e.target.classList.remove('preview-input-active')}
                      style={{ ...inputStyle, transition: 'border-color 0.3s, box-shadow 0.3s' }}
                    />
                  </div>
                  {!INTROLESS_IDS.has(selectedTheme) && <>
                  <div>
                    <label style={{ ...labelStyle, marginBottom: '0.4rem' }}>Venue <span style={{ fontWeight: 400, opacity: 0.5, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
                    <input
                      type="text"
                      placeholder="e.g. Château de Versailles"
                      value={previewVenue}
                      onChange={e => setPreviewVenue(e.target.value)}
                      onFocus={e => e.target.classList.add('preview-input-active')}
                      onBlur={e => e.target.classList.remove('preview-input-active')}
                      style={{ ...inputStyle, transition: 'border-color 0.3s, box-shadow 0.3s' }}
                    />
                  </div>
                  <div style={{ marginTop: '1.15rem', paddingTop: '1.15rem', borderTop: '1px solid #EEE7E0' }}>
                    <label style={{ ...labelStyle, marginBottom: '0.4rem' }}>Story heading <span style={{ fontWeight: 400, opacity: 0.5, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
                    <input
                      type="text"
                      placeholder="Leave empty to use the design’s wording"
                      value={previewStoryTitle}
                      onChange={e => setPreviewStoryTitle(e.target.value)}
                      onFocus={e => e.target.classList.add('preview-input-active')}
                      onBlur={e => e.target.classList.remove('preview-input-active')}
                      style={{ ...inputStyle, transition: 'border-color 0.3s, box-shadow 0.3s', marginBottom: '0.85rem' }}
                    />
                    <label style={{ ...labelStyle, marginBottom: '0.4rem' }}>A few words for your guests <span style={{ fontWeight: 400, opacity: 0.5, textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
                    <textarea
                      placeholder="Tell guests a little about your celebration…"
                      value={previewStoryText}
                      onChange={e => setPreviewStoryText(e.target.value)}
                      onFocus={e => e.target.classList.add('preview-input-active')}
                      onBlur={e => e.target.classList.remove('preview-input-active')}
                      rows={3}
                      style={{ ...inputStyle, transition: 'border-color 0.3s, box-shadow 0.3s', resize: 'vertical' }}
                    />
                  </div>
                  </>}
                </div>

                {/* Important Notice Banner (Moved to the end of input fields) */}
                <div className="preview-form-card" style={{ backgroundColor: '#FAF5F0', border: '1px solid #E8DDD4', borderRadius: '16px', padding: '1rem 1.25rem', marginBottom: '1rem', display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                  <div style={{ color: '#5C3A1E', marginTop: '2px', flexShrink: 0 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="16" x2="12" y2="12" /><line x1="12" y1="8" x2="12.01" y2="8" /></svg>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#5C3A1E', textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '0.25rem' }}>Live Invitation Preview</div>
                    <div style={{ fontSize: '0.85rem', color: '#6A5647', lineHeight: 1.5 }}>
                      This interactive preview lets you see how your names and date look on your design. <strong>After completing payment, you will unlock full access to your private dashboard</strong> to customize photos, videos, music, envelope animations, RSVPs, and all event details.
                    </div>
                  </div>
                </div>

                {/* Trust indicators */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginTop: '1.5rem' }}>
                  {['Unlimited guests', 'RSVP included', 'Live in 24h'].map(t => (
                    <div key={t} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.75rem', color: '#888', padding: '0.35rem 0.75rem', backgroundColor: '#fff', borderRadius: '20px', border: '1px solid rgba(0,0,0,0.06)' }}>
                      <span style={{ color: '#b08968', fontSize: '0.7rem' }}>✓</span> {t}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── Phone Preview Panel ── */}
            <div className="preview-phone-side">
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ fontSize: '0.68rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: '#999', fontWeight: 600 }}>Live Preview</div>
                  <button type="button" onClick={restartInvitationPreview} style={{ border: '1px solid #d8cfc4', background: '#fff', color: '#5C3A1E', borderRadius: '999px', padding: '0.42rem 0.75rem', fontSize: '0.72rem', fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                    ↻ Replay opening
                  </button>
                </div>
                <div className="preview-phone-frame">
                  <div className="preview-phone-screen" ref={previewPhoneScreenRef}>
                    <div className="preview-phone-template-inner">
                      <BordeauxTemplate embedded key={`${selectedEnvelope}-${envelopeKey}-${selectedTheme}`} data={{ ...previewData, couple: typedCouple }} editMode={false} autoPlaySimulation={false} activateEnvelopeOnHover heroHeight="970px" />
                    </div>
                  </div>
                </div>
                <div style={{ fontSize: '0.72rem', color: '#aaa', textAlign: 'center', maxWidth: '220px', lineHeight: 1.4 }}>Scroll inside the phone to explore your invitation ↕</div>
              </div>
            </div>
          </div>
        )}

        {/* ═══ STEP 2: CHOOSE PACKAGE ═══ */}
        {step === 2 && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h1 style={{ fontSize: '2rem', fontWeight: 400, fontFamily: 'var(--font-heading)', color: '#1a1a1a' }}>Choose your package — full customization unlocks after payment</h1>
              <p style={{ color: '#888', fontSize: '0.95rem', marginTop: '0.75rem', lineHeight: 1.6 }}>It is completely normal that you have not entered every detail yet. After payment, your private dashboard lets you customize all photos, videos, music, wording, RSVP settings, and event information.</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {packages.map(p => (
                <div key={p.id} onClick={() => setSelectedPackage(p)}
                  style={{
                    backgroundColor: '#fff', padding: '2rem', borderRadius: '20px', cursor: 'pointer',
                    border: selectedPackage.id === p.id ? '2px solid #5C3A1E' : '1px solid rgba(0,0,0,0.06)',
                    boxShadow: selectedPackage.id === p.id ? '0 8px 24px rgba(107,54,62,0.08)' : 'none',
                    transition: 'all 0.2s ease', position: 'relative'
                  }}>
                  {selectedPackage.id === p.id && (
                    <div style={{ position: 'absolute', top: 20, right: 20, width: 24, height: 24, borderRadius: '50%', backgroundColor: '#5C3A1E', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>✓</div>
                  )}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{ fontSize: '0.75rem', color: '#888', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '0.5rem' }}>Your plan</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h3 style={{ fontSize: '1.8rem', fontWeight: 400, fontFamily: 'var(--font-heading)', color: '#1a1a1a' }}>{p.name}</h3>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.9rem', textDecoration: 'line-through', color: '#aaa' }}>{p.originalPrice}$</div>
                        <div style={{ fontSize: '1.6rem', fontWeight: 700, color: '#5C3A1E' }}>{p.price}$</div>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '0.75rem', lineHeight: 1.5 }}>{p.desc}</p>
                  </div>
                  <div style={{ borderTop: '1px solid #f0ede9', paddingTop: '1.5rem' }}>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {p.features.map((f, i) => (
                        <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.85rem', color: '#444' }}>
                          <span style={{ color: '#b08968', marginTop: '2px' }}>✓</span>
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  {(p.id === 'premium' || p.id === 'Custom') && selectedPackage.id === p.id && (
                    <div style={{ marginTop: '1rem', padding: '0.75rem 1rem', backgroundColor: '#faf5f0', borderRadius: '10px', border: '1px solid #e8ddd4', fontSize: '0.8rem', color: '#8b6e5a', display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8b6e5a" strokeWidth="2" style={{ flexShrink: 0, marginTop: '2px' }}><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
                      <span>{p.id === 'Custom'
                        ? 'We handle everything for you. After payment, share your wedding details and our design studio will craft, review, and publish your bespoke invitation.'
                        : 'After payment, complete your wedding details and personalize your invitation yourself in your private dashboard.'}
                      </span>
                    </div>
                  )}
                </div>
              ))}
              <div style={{ backgroundColor: '#faf8f5', borderRadius: '12px', padding: '1.5rem', display: 'flex', gap: '1rem', marginTop: '1rem', border: '1px solid rgba(0,0,0,0.04)' }}>
                <div style={{ color: '#5C3A1E', flexShrink: 0 }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, letterSpacing: '1px', color: '#555', marginBottom: '0.25rem' }}>YOU'LL-LOVE-IT PROMISE</div>
                  <div style={{ fontSize: '0.9rem', color: '#888', lineHeight: 1.5 }}>We work with you, revision after revision, until your invitation moves you. You won't share it with the world until every detail feels exactly the way you dreamed it.</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Every checkout entry uses the same passwordless account screen. */}
        {step === 3 && <CheckoutAuth locale={locale} initialEmail={account.email || ''} onClose={handleBack} onReady={() => completeMobileFunnel(account.email || '')} />}

        {/* ═══ STEP 4: WEDDING FORM (after payment, Premium/Custom only) ═══ */}
        {step === 4 && (
          <div style={{ padding: '2rem 1.5rem 3rem' }}>

            {sent ? (
              <div style={{ backgroundColor: '#fff', borderRadius: '24px', padding: '4rem 2.5rem', boxShadow: '0 8px 30px rgba(0,0,0,0.04)', border: '1px solid #fef3c7', textAlign: 'center', maxWidth: '540px', margin: '2rem auto', backgroundImage: 'linear-gradient(to bottom, #fffdfa, #fff)' }}>
                <div style={{ width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#fef3c7', color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', margin: '0 auto 2rem', boxShadow: '0 4px 16px rgba(217,119,6,0.15)' }}>✨</div>
                <h2 style={{ fontSize: '1.9rem', fontFamily: 'var(--font-heading)', color: '#5C3A1E', marginBottom: '1rem' }}>Your Bespoke Invitation is Being Crafted</h2>
                <p style={{ color: '#555', fontSize: '1.05rem', lineHeight: 1.6, marginBottom: '1.5rem' }}>
                  Our Paris design studio has received all your details and your invitation site has been generated with your selections.
                </p>
                {emailDeliveryWarning && (
                  <p style={{ color: '#92400e', backgroundColor: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '0.85rem 1rem', fontSize: '0.88rem', lineHeight: 1.45, marginBottom: '1.5rem' }}>
                    Your details are safely saved. {emailDeliveryWarning}
                  </p>
                )}
                <div style={{ display: 'inline-block', backgroundColor: '#faf5f0', border: '1px solid #e8ddd4', padding: '0.75rem 1.5rem', borderRadius: '14px', color: '#8b6e5a', fontSize: '0.95rem', fontWeight: 600, marginBottom: '1.5rem' }}>
                  ⏳ Estimated review & delivery: <strong>3 Business Days</strong>
                </div>
                <p style={{ color: '#888', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: '2.5rem' }}>
                  Our team will review, refine, and validate your custom invitation. You'll receive a notification email at <strong>{account.email || currentUser?.email}</strong> when it's ready. You can also check the status from your studio space.
                </p>
                <button onClick={() => router.push(localizedRoute('/dashboard'))} style={{ width: '100%', backgroundColor: '#5C3A1E', color: '#fff', border: 'none', padding: '1.1rem 2rem', borderRadius: '14px', fontSize: '1rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', letterSpacing: '1px', boxShadow: '0 4px 12px rgba(92,58,30,0.25)' }}>
                  VIEW MY STUDIO SPACE →
                </button>
              </div>
            ) : (
              <>
                {/* Success banner */}
                <div style={{ textAlign: 'center', marginBottom: '2.5rem', padding: '1rem 2rem' }}>
                  <div style={{ width: '70px', height: '70px', borderRadius: '50%', backgroundColor: '#5C3A1E', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', margin: '0 auto 1.5rem', boxShadow: '0 4px 12px rgba(107,54,62,0.2)' }}>✓</div>
                  <h1 style={{ fontSize: '2rem', fontFamily: 'var(--font-heading)', color: '#1a1a1a', marginBottom: '0.5rem' }}>Payment Confirmed!</h1>
                  <p style={{ color: '#888', fontSize: '0.95rem', lineHeight: 1.6 }}>
                    Now tell us about your wedding so we can start crafting your invitation.
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>

                  {/* Wedding Details */}
                  <div className="checkout-box" style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '2rem 2.5rem', boxShadow: '0 4px 24px rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.04)' }}>
                    <div style={{ fontSize: '0.75rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', marginBottom: '1.5rem', fontWeight: 600 }}>Wedding Details</div>
                    <div className="checkout-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                      <div>
                        <label style={labelStyle}>Wedding date</label>
                        <input type="date" value={premiumForm.weddingDate} onChange={e => setPremiumForm({ ...premiumForm, weddingDate: e.target.value })} style={inputStyle} />
                      </div>
                      <div>
                        <label style={labelStyle}>Guest count</label>
                        <input type="text" placeholder="e.g. 120" value={premiumForm.guestCount} onChange={e => setPremiumForm({ ...premiumForm, guestCount: e.target.value })} style={inputStyle} />
                      </div>
                    </div>
                    <div style={{ marginBottom: '1rem' }}>
                      <label style={labelStyle}>Venue name</label>
                      <input type="text" placeholder="e.g. Château de Versailles" value={premiumForm.weddingVenue} onChange={e => setPremiumForm({ ...premiumForm, weddingVenue: e.target.value })} style={inputStyle} />
                    </div>
                    <div className="checkout-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label style={labelStyle}>City / Country</label>
                        <input type="text" placeholder="e.g. Paris, France" value={premiumForm.weddingCity} onChange={e => setPremiumForm({ ...premiumForm, weddingCity: e.target.value })} style={inputStyle} />
                      </div>
                      <div>
                        <label style={labelStyle}>Languages</label>
                        <input type="text" placeholder="e.g. French, English" value={premiumForm.languages} onChange={e => setPremiumForm({ ...premiumForm, languages: e.target.value })} style={inputStyle} />
                      </div>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="checkout-box" style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '2rem 2.5rem', boxShadow: '0 4px 24px rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.04)' }}>
                    <div style={{ fontSize: '0.75rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', marginBottom: '1.5rem', fontWeight: 600 }}>Contact Details</div>
                    <label style={labelStyle}>Phone number (for WhatsApp or call)</label>
                    <input type="tel" placeholder="+33 6 12 34 56 78" value={premiumForm.phone} onChange={e => setPremiumForm({ ...premiumForm, phone: e.target.value })} style={inputStyle} />
                  </div>

                  {isCustomOnly && (
                    <div className="checkout-box" style={{ background: 'linear-gradient(135deg, #fffaf5, #f6ecdf)', borderRadius: '20px', padding: '2rem 2.5rem', boxShadow: '0 4px 24px rgba(92,58,30,0.06)', border: '1px solid rgba(176,137,104,0.25)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '0.55rem' }}>
                        <span style={{ fontSize: '1.3rem' }}>✦</span>
                        <div style={{ fontSize: '0.75rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', fontWeight: 700 }}>Expert Creative Brief</div>
                      </div>
                      <p style={{ margin: '0 0 1.5rem', color: '#765f4c', fontSize: '0.9rem', lineHeight: 1.55 }}>This exclusive brief is shared directly with our art direction team, so your invitation feels unmistakably yours.</p>
                      <div style={{ marginBottom: '1rem' }}>
                        <label style={labelStyle}>Your celebration story</label>
                        <textarea placeholder="Tell us about your story, your wedding atmosphere, and the feeling you want guests to experience..." value={premiumForm.designStory} onChange={e => setPremiumForm({ ...premiumForm, designStory: e.target.value })} rows={4} style={{ ...inputStyle, resize: 'vertical', backgroundColor: '#fffdfb' }} />
                      </div>
                      <div>
                        <label style={labelStyle}>Creative direction: must-haves and avoid</label>
                        <textarea placeholder="Examples: cinematic black-and-white photography, a wax seal, no pastel colours, editorial typography..." value={premiumForm.creativeDirection} onChange={e => setPremiumForm({ ...premiumForm, creativeDirection: e.target.value })} rows={4} style={{ ...inputStyle, resize: 'vertical', backgroundColor: '#fffdfb' }} />
                      </div>
                    </div>
                  )}

                  {/* Design Preferences (Visual selectors) */}
                  <div className="checkout-box" style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '2rem 2.5rem', boxShadow: '0 4px 24px rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.04)' }}>
                    <div style={{ fontSize: '0.75rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', marginBottom: '1.5rem', fontWeight: 600 }}>Envelope Choice</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '2rem' }}>
                      {ORDERED_ENVELOPE_OPTIONS.map(e => {
                        const isSelected = premiumForm.envelopeChoice === e.id;
                        return (
                          <div key={e.id} onClick={() => setPremiumForm({ ...premiumForm, envelopeChoice: e.id })}
                            style={{
                              border: isSelected ? '2.5px solid #5C3A1E' : '1px solid #e0dcd7',
                              borderRadius: '12px', padding: '0.5rem', cursor: 'pointer',
                              backgroundColor: isSelected ? '#faf5f6' : '#fff',
                              transition: 'all 0.2s', textAlign: 'center'
                            }}>
                            <div style={{ height: '160px', borderRadius: '8px', overflow: 'hidden', backgroundColor: e.color || '#ccc', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                              {e.id === 'env_custom' ? (
                                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#555' }}>Upload</span>
                              ) : (
                                renderMediaStartingFrame(locale, e.url, e.name, e.color || '#4a1523', true, false, false, typedCouple)
                              )}
                            </div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '0.5rem', color: isSelected ? '#5C3A1E' : '#333', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                              {e.name}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Custom Envelope File Upload */}
                    {premiumForm.envelopeChoice === 'env_custom' && (
                      <div style={{ marginBottom: '2rem', padding: '1rem', border: '2px dashed #e0dcd7', borderRadius: '12px', backgroundColor: '#faf8f5', textAlign: 'center' }}>
                        <label style={{ cursor: 'pointer', display: 'block' }}>
                          <span style={{ fontSize: '0.85rem', color: '#5C3A1E', fontWeight: 600 }}>Click to upload envelope video (.mp4)</span>
                          <input type="file" accept="video/mp4" onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                setPremiumForm(prev => ({
                                  ...prev,
                                  envelopeChoice: `Custom Uploaded: ${file.name}`
                                }));
                              };
                              reader.readAsDataURL(file);
                            }
                          }} style={{ display: 'none' }} />
                        </label>
                      </div>
                    )}

                    <div style={{ fontSize: '0.75rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', marginBottom: '1.5rem', fontWeight: 600 }}>Hero Video Choice</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '2rem' }}>
                      {HERO_VIDEO_OPTIONS.map(h => {
                        const isSelected = premiumForm.heroVideoChoice === h.id;
                        return (
                          <div key={h.id} onClick={() => setPremiumForm({ ...premiumForm, heroVideoChoice: h.id })}
                            style={{
                              border: isSelected ? '2.5px solid #5C3A1E' : '1px solid #e0dcd7',
                              borderRadius: '12px', padding: '0.5rem', cursor: 'pointer',
                              backgroundColor: isSelected ? '#faf5f6' : '#fff',
                              transition: 'all 0.2s', textAlign: 'center'
                            }}>
                            <div style={{ height: '160px', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#eaeaea', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                              {h.id === 'hero_custom' ? (
                                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#555' }}>Upload</span>
                              ) : (
                                renderMediaStartingFrame(locale, h.url, h.name, '#33403a', false, isSelected, true)
                              )}
                            </div>
                            <div style={{ fontSize: '0.75rem', fontWeight: 600, marginTop: '0.5rem', color: isSelected ? '#5C3A1E' : '#333', textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden' }}>
                              {h.name}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Custom Hero Video File Upload */}
                    {premiumForm.heroVideoChoice === 'hero_custom' && (
                      <div style={{ marginBottom: '2rem', padding: '1.2rem', border: '2px dashed #e0dcd7', borderRadius: '12px', backgroundColor: '#faf8f5', textAlign: 'center' }}>
                        <label style={{ cursor: 'pointer', display: 'block' }}>
                          <span style={{ fontSize: '0.85rem', color: '#5C3A1E', fontWeight: 600 }}>Click to upload custom hero video (.mp4)</span>
                          <input type="file" accept="video/mp4" onChange={(e) => handleFileChange(e, 'customHeroVideo')} style={{ display: 'none' }} />
                        </label>
                        {premiumForm.customHeroVideo && (
                          <div style={{ fontSize: '0.8rem', color: '#2d8a4e', marginTop: '0.5rem', fontWeight: 600 }}>
                            Selected: {premiumForm.customHeroVideo.name} ({(premiumForm.customHeroVideo.size / (1024 * 1024)).toFixed(2)} MB)
                          </div>
                        )}
                      </div>
                    )}

                    <div>
                      <label style={labelStyle}>Color preferences</label>
                      <input type="text" placeholder="e.g. Blush pink, gold, ivory" value={premiumForm.colorPreferences} onChange={e => setPremiumForm({ ...premiumForm, colorPreferences: e.target.value })} style={inputStyle} />
                    </div>
                  </div>

                  {/* Photo Gallery Upload */}
                  <div className="checkout-box" style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '2rem 2.5rem', boxShadow: '0 4px 24px rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.04)' }}>
                    <div style={{ fontSize: '0.75rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', marginBottom: '1.5rem', fontWeight: 600 }}>Photo Gallery</div>
                    <p style={{ fontSize: '0.85rem', color: '#888', marginBottom: '1rem' }}>Upload photos you want us to include in your gallery (Max 10 photos)</p>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem', marginBottom: '1rem' }}>
                      {premiumForm.galleryPhotos.map((photo, index) => (
                        <div key={index} style={{ position: 'relative', width: '100%', paddingBottom: '100%', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e0dcd7' }}>
                          <img src={`data:${photo.type};base64,${photo.content}`} alt="Gallery preview" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
                          <button onClick={() => {
                            setPremiumForm(prev => ({
                              ...prev,
                              galleryPhotos: prev.galleryPhotos.filter((_, i) => i !== index)
                            }));
                          }} style={{ position: 'absolute', top: '2px', right: '2px', backgroundColor: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', cursor: 'pointer' }}>
                            ✕
                          </button>
                        </div>
                      ))}
                      {premiumForm.galleryPhotos.length < 10 && (
                        <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '1px dashed #ccc', borderRadius: '8px', cursor: 'pointer', minHeight: '60px' }}>
                          <span style={{ fontSize: '1.2rem', color: '#888' }}>+</span>
                          <input type="file" multiple accept="image/*" onChange={(e) => handleFileChange(e, 'galleryPhotos')} style={{ display: 'none' }} />
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Menu Details & Upload */}
                  <div className="checkout-box" style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '2rem 2.5rem', boxShadow: '0 4px 24px rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.04)' }}>
                    <div style={{ fontSize: '0.75rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', marginBottom: '1.5rem', fontWeight: 600 }}>Menu & Reception details</div>
                    <div style={{ marginBottom: '1.5rem' }}>
                      <label style={labelStyle}>Write your menu courses / details</label>
                      <textarea placeholder="Appetizers, main courses, desserts, dietary options..." value={premiumForm.menuDetails} onChange={e => setPremiumForm({ ...premiumForm, menuDetails: e.target.value })} rows={4} style={{ ...inputStyle, resize: 'vertical' }} />
                    </div>
                    <div style={{ padding: '1rem', border: '2px dashed #e0dcd7', borderRadius: '12px', backgroundColor: '#faf8f5', textAlign: 'center' }}>
                      <label style={{ cursor: 'pointer', display: 'block' }}>
                        <span style={{ fontSize: '0.85rem', color: '#5C3A1E', fontWeight: 600 }}>Upload menu file (PDF, Image)</span>
                        <input type="file" accept="application/pdf,image/*" onChange={(e) => handleFileChange(e, 'menuFile')} style={{ display: 'none' }} />
                      </label>
                      {premiumForm.menuFile && (
                        <div style={{ fontSize: '0.8rem', color: '#2d8a4e', marginTop: '0.5rem', fontWeight: 600 }}>
                          Selected: {premiumForm.menuFile.name}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Sections */}
                  <div className="checkout-box" style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '2rem 2.5rem', boxShadow: '0 4px 24px rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.04)' }}>
                    <div style={{ fontSize: '0.75rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', marginBottom: '1.5rem', fontWeight: 600 }}>Invitation Sections</div>
                    <p style={{ fontSize: '0.85rem', color: '#888', marginBottom: '1rem' }}>Select the sections you want</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                      {SECTION_OPTIONS.map(s => (
                        <div key={s.key} onClick={() => toggleSection(s.key)}
                          style={{
                            padding: '0.85rem 1rem', borderRadius: '12px',
                            border: premiumForm.sectionsWanted.includes(s.key) ? '2px solid #5C3A1E' : '1px solid #e0dcd7',
                            backgroundColor: premiumForm.sectionsWanted.includes(s.key) ? '#fbf5f6' : '#faf8f5',
                            cursor: 'pointer', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem', transition: 'all 0.15s ease',
                          }}>
                          <span style={{ color: premiumForm.sectionsWanted.includes(s.key) ? '#5C3A1E' : '#ccc', fontSize: '0.9rem' }}>
                            {premiumForm.sectionsWanted.includes(s.key) ? '✓' : '○'}
                          </span>
                          {s.label}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Extra Notes */}
                  <div className="checkout-box" style={{ backgroundColor: '#fff', borderRadius: '20px', padding: '2rem 2.5rem', boxShadow: '0 4px 24px rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.04)' }}>
                    <div style={{ fontSize: '0.75rem', letterSpacing: '2px', color: '#5C3A1E', textTransform: 'uppercase', marginBottom: '1.5rem', fontWeight: 600 }}>Additional Details & Notes</div>
                    <div style={{ marginBottom: '1rem' }}>
                      <label style={labelStyle}>Inspiration links</label>
                      <textarea placeholder="Share any Pinterest boards, Instagram posts, or websites you love..." value={premiumForm.inspirationLinks} onChange={e => setPremiumForm({ ...premiumForm, inspirationLinks: e.target.value })} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
                    </div>
                    <div>
                      <label style={labelStyle}>Details / requests to add</label>
                      <textarea placeholder="Write down any text blocks, timeline events, or special layout requests you want us to add..." value={premiumForm.specialRequests} onChange={e => setPremiumForm({ ...premiumForm, specialRequests: e.target.value })} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
                    </div>
                  </div>

                  {/* Submit button */}
                  <button
                    onClick={handleSendOrder}
                    disabled={sending}
                    style={{
                      width: '100%', padding: '1.2rem', borderRadius: '16px', border: 'none',
                      backgroundColor: '#5C3A1E', color: '#fff', fontSize: '1.1rem', fontWeight: 600,
                      cursor: sending ? 'wait' : 'pointer', fontFamily: 'inherit', letterSpacing: '1px',
                      opacity: sending ? 0.7 : 1, transition: 'all 0.3s',
                    }}>
                    {sending ? 'SENDING...' : 'SEND MY DETAILS →'}
                  </button>
                  {sendError && (
                    <div style={{ backgroundColor: '#fef2f2', color: '#dc2626', padding: '0.75rem 1rem', borderRadius: '10px', fontSize: '0.85rem', fontWeight: 500, border: '1px solid #fecaca', marginTop: '0.5rem', textAlign: 'center' }}>
                      {sendError}
                    </div>
                  )}
                  <p style={{ textAlign: 'center', fontSize: '0.8rem', color: '#aaa' }}>
                    Our team will review and validate within 3 business days
                  </p>
                </div>
              </>
            )}
          </div>
        )}

        {/* Trust Badges */}
        {(step === 1 || step === 3) && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '2rem', paddingBottom: '6rem' }}>
            <div className="mobile-hide" style={{ display: 'flex', gap: '1rem', color: '#666', fontSize: '0.85rem', marginBottom: '1rem' }}>
              <span>✓ Secure payment</span><span>·</span><span>✓ Instant confirmation</span><span>·</span><span>✓ Designer-made</span>
            </div>
            {step === 3 && <div className="mobile-hide" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ height: '1px', width: '40px', backgroundColor: '#e0dcd7' }}></div>
              <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#5C3A1E', letterSpacing: '2px', textTransform: 'uppercase' }}>SPECIAL OFFER · You save ${Math.round(originalTotal - total)}</span>
              <div style={{ height: '1px', width: '40px', backgroundColor: '#e0dcd7' }}></div>
            </div>}
          </div>
        )}
      </div>

      {/* ─── Bottom Bar (steps 1-3) ─── */}
      {step <= 3 && (
        <div className="checkout-bottom-bar" style={{ position: 'fixed', bottom: 0, left: 0, width: '100%', zIndex: 100 }}>
          <div style={{ height: '20px', background: 'linear-gradient(to top, #faf8f5, transparent)', pointerEvents: 'none' }}></div>
          {authError && (
            <div style={{ position: 'absolute', bottom: 'calc(100% - 10px)', left: '50%', transform: 'translateX(-50%)', backgroundColor: '#dc2626', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '30px', fontSize: '0.85rem', fontWeight: 600, boxShadow: '0 4px 16px rgba(220, 38, 38, 0.4)', zIndex: 101, textAlign: 'center', maxWidth: '90vw', whiteSpace: 'nowrap' }}>
              {authError}
            </div>
          )}
          <div className="checkout-bottom-bar-inner">
            <div style={{ display: 'flex', gap: '0.5rem', width: '100%', maxWidth: '600px' }}>
              <button onClick={handleBack} className="checkout-back-btn" aria-label="Back">←</button>
              <button onClick={handleNextStep} className="checkout-main-btn" style={step === 1 ? { justifyContent: 'center' } : undefined} disabled={paymentProcessing || desktopSaving}>
                <span className="checkout-btn-text">{step === 1 ? (locale === 'fr' ? 'CONTINUER →' : locale === 'es' ? 'CONTINUAR →' : 'CONTINUE →') : step === 2 ? 'CONTINUE TO PAYMENT →' : (paymentProcessing ? 'PROCESSING...' : 'PAY & START')}</span>
                {step !== 1 && <div className="checkout-btn-price">
                  {originalTotal > total && (
                    <span className="checkout-old-price">{originalTotal}$</span>
                  )}
                  <span className="checkout-final-price">{total}$ →</span>
                </div>}
              </button>
            </div>
            {step !== 1 && <div className="checkout-pay-badge">
              <span>1 tap with</span>
              <div style={{ display: 'flex', gap: '4px' }}>
                <span className="pay-chip pay-chip-apple">Pay</span>
                <span className="pay-chip pay-chip-google">G Pay</span>
              </div>
            </div>}
          </div>
        </div>
      )}
    </div>
  );
}
