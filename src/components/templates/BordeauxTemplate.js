"use client";

import React, { useState, useEffect, useRef } from 'react';
import Hls from 'hls.js';
import { useDatabase } from '@/context/DatabaseContext';
import ScratchCanvas from '../ScratchCanvas';
import { SCRATCH_CARDS } from '@/lib/scratch-designs.mjs';
import ScratchReveal from '../ScratchReveal';
import { localizedSignature, weddingDateLabel, weddingCalendarDate, templateCopy, localizedStockLabel } from '@/lib/template-copy.mjs';
import FlipCountdown from '../FlipCountdown';
import ShakeConfetti from '../ShakeConfetti';
import { getTranslation } from '@/lib/translations';
import styles from './BordeauxTemplate.module.css';
import { resolveTemplateMedia } from '@/lib/template-media.mjs';
import { resolveSignatureDesign } from './signature';
import { SIGNATURE_THEME_COLORS, INTROLESS_IDS } from '@/lib/signature-catalog.mjs';
import FoldeCredit from '../FoldeCredit';
import EnvelopeText from '../EnvelopeText';
import { localizedEnvelope } from '@/lib/envelope-text.mjs';

// Hook for scroll animations
function useScrollAnimation() {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1 }
    );
    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, []);

  return [ref, isVisible];
}

const AnimatedSection = ({ children, className = '', type = 'fade', style = {} }) => {
  const [ref, isVisible] = useScrollAnimation();
  const animClass = type === 'zoom' ? styles.animateZoom : styles.animateText;
  return (
    <div ref={ref} className={`${animClass} ${isVisible ? styles.visible : ''} ${className}`} style={style}>
      {typeof children === 'function' ? children(isVisible) : children}
    </div>
  );
};

// 3D Coverflow Gallery Component
const GalleryCoverflow = ({ images }) => {
  const trackRef = useRef(null);
  const [stylesList, setStylesList] = useState([]);

  const handleScroll = () => {
    if (!trackRef.current) return;
    const track = trackRef.current;
    const trackCenter = track.scrollLeft + track.clientWidth / 2;

    const newStyles = Array.from(track.children).map(child => {
      const childCenter = child.offsetLeft + child.clientWidth / 2;
      const distance = Math.abs(trackCenter - childCenter);
      const maxDist = track.clientWidth / 1.5;
      const ratio = Math.max(0, 1 - distance / maxDist);

      const scale = 0.85 + (ratio * 0.15);
      const opacity = 0.4 + (ratio * 0.6);
      const rotateY = ((childCenter - trackCenter) / maxDist) * -30;
      const zIndex = Math.round(ratio * 100);

      return {
        transform: `perspective(1200px) scale(${scale}) rotateY(${rotateY}deg)`,
        opacity,
        zIndex,
        /* Removing transition for raw 60fps tracking */
      };
    });
    setStylesList(newStyles);
  };

  useEffect(() => {
    handleScroll();
    window.addEventListener('resize', handleScroll);
    return () => window.removeEventListener('resize', handleScroll);
  }, [images]);

  return (
    <div
      ref={trackRef}
      className={styles.galleryTrack}
      onScroll={handleScroll}
      style={{ perspective: '1200px' }}
    >
      {images.map((img, i) => (
        <div key={i} className={styles.galleryItem} style={stylesList[i] || {}}>
          <img src={img} alt={`Memory ${i}`} />
        </div>
      ))}
    </div>
  );
};

// Animated Venue Cover Image Component
const VenueImage = ({ src }) => {
  const [ref, isVisible] = useScrollAnimation();

  return (
    <div ref={ref} className={styles.photoRevealContainer}>
      <img
        src={src}
        alt="Venue"
        className={`${styles.revealImage} ${isVisible ? styles.active : ''}`}
      />
    </div>
  );
};

// Interactive Swatches & Custom Styled Dress Code Component
const DressCodeSection = ({ t, copy, accentColor }) => {
  return (
    <section className={styles.dressCode} style={{ padding: '5rem 2rem', backgroundColor: '#fff', borderTop: '1px solid rgba(0,0,0,0.03)' }}>
      <AnimatedSection type="fade">
        <h2 className={styles.venueTitle} style={{ marginBottom: '0.5rem' }}>{copy.dressCodeTitle}</h2>
      </AnimatedSection>
      <AnimatedSection type="fade">
        <p className={styles.dressSubtitle}>{copy.dressCodeInspiration}</p>
      </AnimatedSection>

      <AnimatedSection type="zoom">
        <div style={{ position: 'relative', width: '100%', maxWidth: '380px', margin: '0 auto', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 15px 35px rgba(0,0,0,0.1)' }}>
          <img src={t.dressCode?.image || "/images/dress_code_floral.png"} alt={copy.dressCodeInspiration} style={{ width: '100%', height: 'auto', display: 'block', transition: 'transform 0.5s ease' }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          />
          {t.dressCode?.text && (
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              padding: '3rem 1.5rem 1.5rem',
              background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 100%)',
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'center'
            }}>
              <p style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '2.2rem',
                color: '#ffffff',
                margin: 0,
                textShadow: '0 3px 10px rgba(0,0,0,0.4)',
                lineHeight: 1.1
              }}>
                {t.dressCode.text}
              </p>
            </div>
          )}
        </div>
      </AnimatedSection>
    </section>
  );
};

const themes = {
  bordeaux: {
    primary: '#5C3A1E',
    secondary: '#8c7365',
    accent: '#c5975b',
    fontHeading: "'Harmond', 'Zen Old Mincho', serif",
    bgColor: '#FAF9F6'
  },
  champagne: {
    primary: '#b89c72',
    secondary: '#8e795c',
    accent: '#d9cbb6',
    fontHeading: "'Cormorant Garamond', serif",
    bgColor: '#FCFAF5'
  },
  ivory: {
    primary: '#615347',
    secondary: '#8a7d72',
    accent: '#d5cdbe',
    fontHeading: "'EB Garamond', serif",
    bgColor: '#FAF9F6'
  },
  sage: {
    primary: '#556b2f',
    secondary: '#8fbc8f',
    accent: '#d9e2ec',
    fontHeading: "'Playfair Display', serif",
    bgColor: '#F4F7F4'
  },
  terracotta: {
    primary: '#c57056',
    secondary: '#8a6552',
    accent: '#d98b73',
    fontHeading: "'Playfair Display', serif",
    bgColor: '#FAF7F2'
  },
  royalbordeaux: {
    primary: '#5C3A1E',
    secondary: '#8c7365',
    accent: '#c5975b',
    fontHeading: "'Harmond', 'Zen Old Mincho', serif",
    bgColor: '#FAF9F6'
  },
  royalblue: {
    primary: '#1d3557',
    secondary: '#457b9d',
    accent: '#8fa89b',
    fontHeading: "'Cinzel', serif",
    bgColor: '#F1F5F9'
  },
  chocolate: {
    primary: '#4e3629',
    secondary: '#705345',
    accent: '#c5975b',
    fontHeading: "'EB Garamond', serif",
    bgColor: '#FAF7F2'
  },
  rosebow: {
    primary: '#b07d80',
    secondary: '#8a686a',
    accent: '#e6b8ba',
    fontHeading: "'Playfair Display', serif",
    bgColor: '#FFFBFB'
  },
  majestic: {
    primary: '#8a7355',
    secondary: '#a38f75',
    accent: '#c5975b',
    fontHeading: "'Cormorant Garamond', serif",
    bgColor: '#FCFAF7'
  },
  rosas: {
    primary: '#3D0103', secondary: '#875A56', accent: '#C99793',
    fontHeading: "'Cormorant Garamond', serif", bgColor: '#FFFAF6'
  },
  atelierindigo: {
    primary: '#122B45', secondary: '#465D75', accent: '#B79B8C',
    fontHeading: "'Cormorant Garamond', serif", bgColor: '#F7F2EA'
  },
  orange: {
    primary: '#8A3F13', secondary: '#5F321B', accent: '#CF8C52',
    fontHeading: "'Playfair Display', serif", bgColor: '#FBF5EC'
  },
  editorial: {
    primary: '#38332E', secondary: '#777067', accent: '#B9AFA2',
    fontHeading: "'EB Garamond', serif", bgColor: '#F2EFE9'
  },
  excellence: {
    primary: '#3A5542', secondary: '#778977', accent: '#C9B98F',
    fontHeading: "'Cormorant Garamond', serif", bgColor: '#F6F4EE'
  }
};

const signatureContent = {
  rosas: {
    ornament: '❦', eyebrow: 'A celebration in full bloom',
    storyTitle: 'Our story, written in roses',
    storyText: 'A romantic celebration shaped by deep florals, candlelight and the people who have made our story unforgettable.',
    introTitle: 'The countdown to forever', introText: 'We cannot wait to celebrate this beautiful chapter with you.',
    venueTitle: 'The place', scheduleTitle: 'Wedding timeline', menuTitle: 'At the table', galleryTitle: 'Photo album',
    giftTitle: 'Your presence is our gift', giftText: 'Celebrating together is what matters most. If you wish, you may also contribute to our next chapter.',
    mode: 'dark'
  },
  atelierindigo: {
    ornament: 'A · I', eyebrow: 'Atelier de mariage',
    storyTitle: 'A quiet story, beautifully composed',
    storyText: 'A considered gathering where timeless paper, indigo details and personal words come together with effortless elegance.',
    introTitle: 'Our story begins here', introText: 'Join us for a day designed with care, joy and the people we love.',
    venueTitle: 'Location', scheduleTitle: 'Wedding flow', menuTitle: 'The menu', galleryTitle: 'Our story',
    giftTitle: 'A note on gifts', giftText: 'Your presence is already a precious gift. For those who ask, our wishes are shared here with gratitude.',
    mode: 'lined'
  },
  orange: {
    ornament: '☼', eyebrow: 'Under the Mediterranean sun',
    storyTitle: 'A celebration made of warmth',
    storyText: 'Sunlit tables, joyful colour and a long evening together set the tone for the beginning of our next adventure.',
    introTitle: 'The day is getting closer', introText: 'Come for the ceremony, stay for the sunset and dance with us into the night.',
    venueTitle: 'Meet us here', scheduleTitle: 'Wedding flow', menuTitle: 'A taste of the day', galleryTitle: 'Our photos',
    giftTitle: 'For our next adventure', giftText: 'Having you with us is enough. If you would like to contribute, you can help us create memories beyond the wedding day.',
    mode: 'sun'
  },
  editorial: {
    ornament: 'ISSUE 01', eyebrow: 'The wedding edition',
    storyTitle: 'We are getting married',
    storyText: 'The essential details, the people and the moments that will make this day ours — collected in one beautifully edited invitation.',
    introTitle: 'Save this date', introText: 'A new chapter is about to begin, and we would love you to be part of it.',
    venueTitle: 'Wedding details', scheduleTitle: 'The day, in order', menuTitle: 'On the menu', galleryTitle: 'Selected moments',
    giftTitle: 'The registry', giftText: 'The greatest gift is celebrating together. Optional registry details can be shared here for friends and family.',
    mode: 'editorial'
  },
  excellence: {
    ornament: '✦', eyebrow: 'An exceptional celebration',
    storyTitle: 'A timeless beginning',
    storyText: 'An elegant weekend of meaningful details, beautiful surroundings and the people closest to us.',
    introTitle: 'Together, at last', introText: 'We look forward to welcoming you into a celebration created with intention.',
    venueTitle: 'The destination', scheduleTitle: 'Your itinerary', menuTitle: 'Dining', galleryTitle: 'Our story',
    giftTitle: 'With gratitude', giftText: 'Your presence means everything to us. If you wish to mark the occasion further, our registry is available here.',
    mode: 'arched'
  }
};

function BordeauxTemplate({ data, editMode = false, autoPlaySimulation = false, autoOpenEnvelope = false, onEnvelopeDismissed, heroHeight = '100vh', activateEnvelopeOnHover = false, envelopeFit = 'cover', envelopeBackground, embedded = false }) {
  data = { ...data, videos: { ...data?.videos, envelope: resolveTemplateMedia(data?.videos?.envelope), hero: resolveTemplateMedia(data?.videos?.hero) } };
  // When the template is shown as a preview inside another page, the couple's
  // names must not become that page's H1.
  const HeroHeading = embedded ? 'p' : 'h1';
  const dbContext = useDatabase();
  const addGuest = dbContext?.addGuest;
  const copy = { ...getTranslation(data?.language || 'en'), ...(data?.localizedContent?.[data?.language || 'en']?.labels || {}) };
  const labels = templateCopy[data?.language] || templateCopy.en;
  const [uploadedPhotos, setUploadedPhotos] = useState([]);
  useEffect(() => {
    if (!data?.slug || data.slug === 'wedding') return;
    let active = true;
    let pending = false;
    const load = async () => {
      // Do not poll a hidden invitation tab or overlap requests.
      if (!active || pending || document.visibilityState === 'hidden') return;
      pending = true;
      try {
        const response = await fetch('/api/guest-upload?slug=' + encodeURIComponent(data.slug), { cache: 'no-store' });
        const result = await response.json();
        if (active && response.ok && result.success) setUploadedPhotos(result.photos || []);
      } catch { /* Preserve the last successful gallery during network interruptions. */ }
      finally { pending = false; }
    };
    load();
    const interval = window.setInterval(load, 120000);
    const onVisible = () => { if (document.visibilityState === 'visible') load(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { active = false; window.clearInterval(interval); document.removeEventListener('visibilitychange', onVisible); };
  }, [data?.slug]);
  const [isMuted, setIsMuted] = useState(true);
  const [accompaniedStatus, setAccompaniedStatus] = useState("");

  // ===== RSVP Form State =====
  const [rsvpFirstName, setRsvpFirstName] = useState('');
  const [rsvpLastName, setRsvpLastName] = useState('');
  const [rsvpEmail, setRsvpEmail] = useState('');
  const [rsvpAttending, setRsvpAttending] = useState('');
  const [rsvpMeal, setRsvpMeal] = useState('');
  const [rsvpPlusOneName, setRsvpPlusOneName] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState('');

  const handleRsvpSubmit = async (e) => {
    e.preventDefault();
    const fullName = `${rsvpFirstName.trim()} ${rsvpLastName.trim()}`.trim();
    if (!rsvpFirstName.trim() || !rsvpLastName.trim() || !rsvpAttending) {
      setRsvpError(data?.language === 'es' ? 'Completad el nombre, los apellidos y la asistencia.' : data?.language === 'fr' ? 'Veuillez renseigner votre prénom, votre nom et votre présence.' : 'Please fill in both your First Name, Last Name, and attendance.');
      return;
    }
    setRsvpSubmitting(true);
    setRsvpError('');

    let slug = data?.slug || '';
    if (!slug && typeof window !== 'undefined') {
      const parts = window.location.pathname.split('/');
      const inviteIdx = parts.indexOf('invite');
      if (inviteIdx !== -1 && parts[inviteIdx + 1]) {
        slug = parts[inviteIdx + 1];
      }
    }
    const status = rsvpAttending === 'yes' ? 'Attending' : 'Declined';
    const hasPlusOne = accompaniedStatus === 'plusOne' || accompaniedStatus === 'family';

    try {
      if (addGuest && slug) {
        const responseKey = 'folde-rsvp-response-' + slug;
        let responseId = localStorage.getItem(responseKey);
        if (!responseId) { responseId = crypto.randomUUID(); localStorage.setItem(responseKey, responseId); }
        const result = await addGuest(slug, {
          responseId,
          name: fullName,
          email: rsvpEmail.trim() || null,
          status: status,
          meal: rsvpMeal || '-',
          hasPlusOne: hasPlusOne,
          plusOneName: rsvpPlusOneName.trim() || null,
          accompaniedStatus: accompaniedStatus || 'alone',
          side: 'Both'
        });
        if (!result?.success) throw new Error('RSVP was not saved');
      } else {
        throw new Error('RSVP is unavailable');
      }

      setRsvpSubmitted(true);
    } catch (err) {
      console.error('RSVP submit error:', err);
      setRsvpError(copy.rsvpError);
    }
    setRsvpSubmitting(false);
  };
  const [currentUrl, setCurrentUrl] = useState('https://folde-wedding.com');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentUrl(window.location.href);
    }
  }, []);

  // Envelope & Hero Video Activation States (Default to static image posters until clicked)
  const [envelopeOpen, setEnvelopeOpen] = useState(autoOpenEnvelope);
  const [envelopeDismissed, setEnvelopeDismissed] = useState(false);
  const [envelopeVideoActive, setEnvelopeVideoActive] = useState(autoOpenEnvelope);
  const [heroVideoActive, setHeroVideoActive] = useState(autoOpenEnvelope);
  const envelopeVideoRef = useRef(null);
  // The sentence on the envelope follows the language of the invitation, the initials its names.
  const envelope = localizedEnvelope(data?.videos?.envelope || "/videos/bordeaux.mp4", data?.language, data?.couple || { ...data, ...data?.localizedContent?.[data?.language || 'en'] });
  const envelopeSrc = envelope.src;
  const heroVideoRef = useRef(null);
  const audioRef = useRef(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    if (heroVideoActive && heroVideoRef.current) {
      heroVideoRef.current.muted = true;
      heroVideoRef.current.play().catch(e => console.log("Hero video play error:", e));
    }
  }, [heroVideoActive, data?.videos?.hero, data?.images?.hero]);

  useEffect(() => {
    // Reset envelope state whenever envelope source changes so new selection is shown
    setEnvelopeDismissed(false);
    setEnvelopeOpen(autoOpenEnvelope);
    setEnvelopeVideoActive(autoOpenEnvelope);
    setHeroVideoActive(autoOpenEnvelope);

    // Setup HLS for the envelope video
    const video = envelopeVideoRef.current;
    if (!video) return;

    const src = envelopeSrc;

    // Image envelopes cannot emit an `ended` event, so reveal the invitation
    // after a short opening beat when this compact preview starts automatically.
    if (src.match(/\.(jpeg|jpg|gif|png|webp|svg)(\?.*)?$/i)) {
      if (!autoOpenEnvelope) return;

      const imageEnvelopeTimer = window.setTimeout(() => {
        setEnvelopeDismissed(true);
      }, 1800);

      return () => window.clearTimeout(imageEnvelopeTimer);
    }

    if (src.endsWith('.m3u8') && Hls.isSupported()) {
      const hls = new Hls({
        startLevel: -1, // Use auto quality
        capLevelToPlayerSize: true,
        maxBufferLength: 30, // Preload up to 30s buffer for smooth playback
        maxMaxBufferLength: 60
      });
      hls.loadSource(src);
      hls.attachMedia(video);
      return () => hls.destroy();
    } else {
      // Fallback for Safari which natively supports HLS, or direct mp4/webm links
      const videoSrc = src.includes('#t=') ? src : `${src}#t=0.001`;
      video.src = videoSrc;
      video.preload = "auto";
      if (typeof video.load === 'function') video.load();

      // Calling load() resets native autoplay in some browsers. Restart playback
      // explicitly so the tap that expands a mobile card also opens its envelope.
      if (autoOpenEnvelope) {
        const startEnvelopePreview = () => {
          video.play().catch(() => {
            // Keep the cover interactive if the browser declines autoplay.
            setEnvelopeOpen(false);
            setEnvelopeVideoActive(false);
          });
        };

        if (video.readyState >= 2) {
          startEnvelopePreview();
        } else {
          video.addEventListener('canplay', startEnvelopePreview, { once: true });
          return () => video.removeEventListener('canplay', startEnvelopePreview);
        }
      }
    }
  }, [envelopeSrc, autoOpenEnvelope]);

  // Envelope opening is strictly user-touch triggered across all pages & previews

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = isMuted;
    }
  }, [isMuted]);

  // Valeurs par défaut si `data` est vide
  const t = { ...(data || {}), ...(data?.localizedContent?.[data?.language || 'en'] || {}) };
  const themeId = t.themeId || data?.themeId || "royalbordeaux";
  const theme = themes[themeId] || SIGNATURE_THEME_COLORS[themeId] || themes.royalbordeaux;
  const signature = localizedSignature(signatureContent[themeId], data?.language);
  // Custom story and gift content is available on every invitation design.
  const sectionSignature = signature || { ...(templateCopy[data?.language] || templateCopy.en), ornament: '✦' };

  const styleVariables = {
    '--color-primary': theme.primary,
    '--color-secondary': theme.secondary,
    '--color-accent': theme.accent,
    '--font-heading-family': theme.fontHeading,
    '--color-background': theme.bgColor,
  };

  const partner1 = t.partner1 || "Gregory";
  const partner2 = t.partner2 || "Isabelle";
  const showPartner2 = t.showPartner2 !== false;
  const dateStr = t.date || "MAY 27, 2026";
  const parsedDate = weddingCalendarDate(dateStr);
  const targetDate = Number.isNaN(parsedDate.getTime()) ? null : parsedDate.toISOString().slice(0, 10);
  const ceremonyVenue = t.ceremonyVenue || "Ocean front beach House";
  const receptionVenue = t.receptionVenue || t.ceremonyVenue || (t.previewMode ? '' : "South Dixie Highway, Homestead, Miami-Dade County, Florida, 33030, United States");
  const venueMapQuery = t.receptionVenue || (t.ceremonyVenue && t.ceremonyVenue !== 'Your Dream Venue' ? t.ceremonyVenue : '');

  // Default structure for complex fields
  const timeline = t.timeline || [
    { time: "14:00", title: copy.scheduleLunch },
    { time: "18:00", title: copy.scheduleCeremony },
    { time: "20:00", title: copy.scheduleDinner },
    { time: "22:00", title: copy.scheduleParty },
    { time: "04:00", title: copy.scheduleEnd }
  ];

  const accommodations = t.accommodations || [
    { name: "Hotel Costa", price: "410$" },
    { name: "Hotel Love", price: "120$" }
  ];

  const menu = t.menu || [
    { course: data?.language === 'fr' ? "Entrée" : data?.language === 'es' ? "Entrante" : "Starter", dish: "Caviar" },
    { course: data?.language === 'fr' ? "Plat" : data?.language === 'es' ? "Plato" : "Main", dish: "Steak frites" },
    { course: data?.language === 'fr' ? "Dessert" : data?.language === 'es' ? "Postre" : "Dessert", dish: "Dame blanche" }
  ];

  const sections = t.sections || {
    showIntro: true,
    showVenue: true,
    showSchedule: true,
    showBoardingPass: false,
    showRSVP: true,
    showGallery: true
  };

  const dateDisplay = ['countdown', 'reveal', 'none'].includes(sections.dateDisplay) ? sections.dateDisplay : (signature ? 'countdown' : 'reveal');

  const images = t.images || {};
  const videos = t.videos || {};
  const sounds = t.sounds || {};
  const gallery = t.gallery || [];
  const previewGuestGallery = [
    "/images/couple_beach_sunset_1782995185709.png",
    "/images/couple_elegant_dinner_1782995195329.png",
    "/images/couple_forest_walk_1782995203954.png",
    "/images/couple_cafe_smile_1782995212728.png"
  ];
  const savedGuestGallery = t.guestGallery && t.guestGallery.length > 0
    ? t.guestGallery
    : (!t.slug || t.slug === 'wedding' ? previewGuestGallery : []);
  const guestGallery = [...new Set([...uploadedPhotos.map((photo) => photo.url), ...savedGuestGallery])].slice(0, 8);
  const guestPhotoUrls = (() => {
    try {
      const origin = new URL(currentUrl).origin;
      const slug = encodeURIComponent(t.slug || 'wedding');
      return { upload: `${origin}/guest-upload/${slug}`, gallery: `${origin}/guest-gallery/${slug}` };
    } catch {
      const slug = encodeURIComponent(t.slug || 'wedding');
      return {
        upload: `https://folde-wedding.com/guest-upload/${slug}`,
        gallery: `https://folde-wedding.com/guest-gallery/${slug}`
      };
    }
  })();
  const guestUploadUrl = guestPhotoUrls.upload;
  const guestGalleryUrl = guestPhotoUrls.gallery;

  const ChevronIcon = () => (
    <svg className={styles.selectChevron} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  );

  const handleEnvelopeClick = () => {
    if (envelopeOpen) return; // Prevent double clicks

    setEnvelopeOpen(true);
    setEnvelopeVideoActive(true);
    setHeroVideoActive(true);
    if (envelopeVideoRef.current && typeof envelopeVideoRef.current.play === 'function') {
      envelopeVideoRef.current.play().catch(e => {
        console.log("Video play failed, dismissing envelope", e);
        setEnvelopeDismissed(true);
        if (onEnvelopeDismissed) onEnvelopeDismissed();
      });
    } else {
      // It's an image, dismiss it automatically after a short delay
      setTimeout(() => {
        setEnvelopeDismissed(true);
        if (onEnvelopeDismissed) onEnvelopeDismissed();
      }, 3500);
    }
    if (audioRef.current && !isPlayingAudio) {
      audioRef.current.play().catch(e => console.log("Audio play failed", e));
      setIsPlayingAudio(true);
      setIsMuted(false);
    }
  };

  const handleVideoEnded = () => {
    if (!envelopeOpen && !envelopeVideoActive) return;
    setEnvelopeDismissed(true);
    if (onEnvelopeDismissed) onEnvelopeDismissed();
  };

  // Illustrated designs (own themeIds) render their own body instead of the
  // classic sections below. Classic themeIds never reach this branch.
  const SignatureBody = resolveSignatureDesign(themeId);
  const musicSrc = data?.bgMusicUrl || data?.musicUrl || sounds.bgMusic;
  // Designs with their own envelope composition skip the overlay and hero.
  const introless = INTROLESS_IDS.has(themeId);
  const introDone = envelopeDismissed || introless;
  const music = {
    available: Boolean(musicSrc),
    playing: isPlayingAudio && !isMuted,
    toggle: () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (isPlayingAudio && !isMuted) { setIsMuted(true); return; }
      audio.play().catch(() => {});
      setIsPlayingAudio(true);
      setIsMuted(false);
    },
  };
  const defaultGallery = [
    "/images/couple_beach_sunset_1782995185709.png",
    "/images/couple_elegant_dinner_1782995195329.png",
    "/images/couple_forest_walk_1782995203954.png",
    "/images/couple_cafe_smile_1782995212728.png"
  ];
  const signatureCtx = SignatureBody ? {
    t, copy, labels, lang: data?.language || 'en', themeId, music,
    partner1, partner2, showPartner2, dateStr, targetDate, ceremonyVenue, receptionVenue,
    timeline, accommodations, menu, sections, images,
    gallery: gallery && gallery.length > 0 ? gallery : defaultGallery,
    guestGallery, guestUploadUrl, guestGalleryUrl,
    story: {
      eyebrow: t.storyEyebrow || sectionSignature.eyebrow,
      title: t.storyTitle || sectionSignature.storyTitle,
      text: t.storyText || sectionSignature.storyText,
      giftTitle: t.giftTitle || sectionSignature.giftTitle,
      giftText: t.giftText || sectionSignature.giftText,
    },
    showGifts: Boolean(signature || t.giftTitle || t.giftText || t.giftLink) && sections.showGifts !== false,
    preview: embedded || editMode,
    rsvp: {
      firstName: rsvpFirstName, setFirstName: setRsvpFirstName,
      lastName: rsvpLastName, setLastName: setRsvpLastName,
      email: rsvpEmail, setEmail: setRsvpEmail,
      attending: rsvpAttending, setAttending: setRsvpAttending,
      accompanied: accompaniedStatus, setAccompanied: setAccompaniedStatus,
      plusOneName: rsvpPlusOneName, setPlusOneName: setRsvpPlusOneName,
      meal: rsvpMeal, setMeal: setRsvpMeal,
      submitted: rsvpSubmitted, submitting: rsvpSubmitting, error: rsvpError,
      onSubmit: handleRsvpSubmit,
    },
  } : null;

  const getPosterForUrl = (url, fallback = '/images/bordeaux.png') => {
    if (!url) return fallback;
    if (url.match(/\.(jpeg|jpg|gif|png|webp|svg)(\?.*)?$/i)) return url;
    if (url.includes('cloudflarestream')) {
      return url.replace('manifest/video.m3u8', 'thumbnails/thumbnail.jpg?time=0s');
    }
    if (url.includes('bordeaux')) return '/images/bordeaux.png';
    if (url.includes('champagne') || url.includes('golden')) return '/images/champagne.png';
    if (url.includes('ivory')) return '/images/ivory.png';
    if (url.includes('sage') || url.includes('olive')) return '/images/sage.png';
    if (url.includes('terracotta') || url.includes('amber')) return '/images/terracotta.png';
    if (url.includes('chocolate') || url.includes('mocha')) return '/images/chocolate.png';
    if (url.includes('royalbordeaux') || url.includes('crimson')) return '/images/royalbordeaux.png';
    if (url.includes('royalblue') || url.includes('sapphire')) return '/images/royalblue.png';
    return fallback;
  };

  const getFirstFramePoster = (url, useEnvelopePoster = false) => {
    if (!url) return undefined;
    if (url.match(/\.(jpeg|jpg|gif|png|webp|svg)(\?.*)?$/i)) return url;
    if (url.includes('cloudflarestream')) {
      return url.replace('manifest/video.m3u8', 'thumbnails/thumbnail.jpg?time=0s');
    }
    if (!useEnvelopePoster) return undefined;
    const posterFile = [
      ['horizon-bordeaux', 'horizon-bordeaux'], ['golden-palace', 'golden-palace'],
      ['imperial-light', 'imperial-light'], ['celestial-veil', 'celestial-veil'],
      ['royal-doves', 'royal-doves'], ['royal-bordeaux', 'royal-bordeaux'],
      ['royal-blue', 'royal-blue'], ['oriental-palace', 'oriental-palace'],
      ['ivory-veil', 'ivory-veil'], ['rose-veil', 'rose-veil'],
      ['1777314873141', 'seaview'], ['1777312876430', 'floral'], ['1777287974328', 'royal'],
      ['rs-bow-v2', 'rose-bow'], ['majestic-template', 'majestic'],
      ['savethedate-lejardin', 'lejardin'],
      ['savethedate-lacephotoscratch', 'lacephotoscratch'], ['savethedate-oasisroyale', 'oasisroyale'],
      ['savethedate-photo-scratch', 'photoscratch'], ['pressed-love-envelope', 'pressed-love'],
      ['wax-seal-yellow', 'big-entrance-gold'],
      ['como/blue', 'como-blue-seal'], ['wax-seal-blue', 'como-blue-seal'],
      ['romantic-garden', 'romanticgarden'], ['floral-garden-intro', 'romanticgarden'],
      ['soft-scratch', 'soft-scratch'], ['cisnes', 'cisnes'], ['bloom', 'bloom'],
      ['tropical', 'tropical'], ['terracotta', 'terracotta'], ['chocolate', 'chocolate'],
      ['champagne', 'champagne'], ['ivory', 'ivory'], ['sage', 'sage'], ['bordeaux', 'bordeaux']
    ].find(([needle]) => url.toLowerCase().includes(needle));
    if (posterFile) return `/images/envelope-posters/${posterFile[1]}.webp`;
    return undefined;
  };

  const getFirstFrameVideoSrc = (url) => {
    if (!url) return '';
    if (url.match(/\.(jpeg|jpg|gif|png|webp|svg)(\?.*)?$/i)) return url;
    if (url.includes('#t=')) return url;
    return `${url}#t=0.001`;
  };

  return (
    <div className={styles.main} lang={data?.language || 'en'} dir={data?.language === 'ar' ? 'rtl' : 'ltr'} style={{ ...styleVariables, height: introDone ? 'auto' : (heroHeight || '100%'), minHeight: heroHeight || '100%' }}>
      {/* Dynamic Font Loader */}
      <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@400;700&family=Cormorant+Garamond:ital,wght@0,400;0,700;1,400&family=EB+Garamond:ital,wght@0,400;0,700;1,400&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet" />
      <div className={styles.container} style={{ backgroundColor: theme.bgColor, position: 'relative', overflow: !introDone ? 'hidden' : (SignatureBody ? 'clip' : undefined), height: !introDone ? (heroHeight || '100%') : undefined, minHeight: !introDone ? (heroHeight || '100%') : undefined }}>

        {/* ================= ENVELOPE OVERLAY ================= */}
        {!introDone && (
          <div
            className={`${styles.envelopeOverlay} ${envelopeOpen ? styles.opening : ''} ${envelopeDismissed ? styles.dismissed : ''}`}
            onClick={handleEnvelopeClick}
            onMouseEnter={() => activateEnvelopeOnHover && handleEnvelopeClick()}
            style={{ height: heroHeight || '100%', minHeight: heroHeight || '100%', cursor: 'pointer', backgroundColor: envelopeBackground || theme.bgColor }}
          >
            {envelopeSrc.match(/\.(jpeg|jpg|gif|png|webp|svg)(\?.*)?$/i) ? (
              <img
                src={envelopeSrc}
                alt={copy.touchToOpen}
                className={styles.envelopeVideo}
                style={{ objectFit: envelopeFit, objectPosition: 'center center', width: '100%', height: '100%', backgroundColor: envelopeBackground || theme.bgColor }}
              />
            ) : (
              <video
                ref={envelopeVideoRef}
                className={styles.envelopeVideo}
                autoPlay={autoOpenEnvelope}
                muted
                playsInline
                preload="auto"
                fetchPriority="high"
                poster={envelope.poster || getFirstFramePoster(envelopeSrc, true)}
                src={envelopeSrc.replace(/#t=.*$/, '') + '#t=0.001'}
                onEnded={handleVideoEnded}
                style={{ objectFit: envelopeFit, objectPosition: 'center center', width: '100%', height: '100%', backgroundColor: envelopeBackground || theme.bgColor }}
              />
            )}
            <EnvelopeText text={envelope.text} initials={envelope.initials} videoRef={envelopeVideoRef} fit={envelopeFit} />
          </div>
        )}

        {introless && musicSrc && <audio ref={audioRef} src={musicSrc} loop muted={isMuted} />}

        {/* ================= HERO SECTION ================= */}
        {!introless && (
        <section className={styles.hero} onClick={() => setHeroVideoActive(true)} style={{ height: heroHeight, minHeight: heroHeight, cursor: 'pointer' }}>

          {/* Background Audio */}
          {(data?.bgMusicUrl || data?.musicUrl || sounds.bgMusic) && (
            <audio ref={audioRef} src={data?.bgMusicUrl || data?.musicUrl || sounds.bgMusic} loop muted={isMuted} />
          )}

          {(() => {
            const heroSrc = localizedEnvelope(data?.customHeroImage || images.hero || videos.hero || "/videos/hero/kissing-couple.mp4", data?.language).src;
            const isHeroImage = data?.customHeroImage || images.hero || (typeof heroSrc === 'string' && (heroSrc.match(/\.(jpeg|jpg|gif|png|webp|svg)(\?.*)?$/i) || heroSrc.includes('Vector.png') || heroSrc.includes('romantic-moments-bea.png')));

            if (isHeroImage) {
              const heroPoster = heroSrc.includes('bordeaux.png') ? '/images/bordeaux.png' : heroSrc;
              return <img src={heroPoster} alt="Hero" className={styles.heroVideo} style={{ objectFit: 'cover', width: '100%', height: '100%' }} />;
            }

            return (
              <video
                ref={heroVideoRef}
                autoPlay={heroVideoActive}
                loop
                muted
                playsInline
                preload={heroVideoActive ? "auto" : "metadata"}
                poster={getFirstFramePoster(heroSrc)}
                className={styles.heroVideo}
                src={heroSrc ? heroSrc.replace(/#t=.*$/, '') + '#t=0.001' : ''}
                style={{ objectFit: 'cover', width: '100%', height: '100%' }}
              />
            );
          })()}
          {sounds.intro && !isMuted && (
            <audio src={sounds.intro} autoPlay loop />
          )}
          {/* Scratch Overlay */}
          {sections.heroScratch && SCRATCH_CARDS[themeId] && (
            <ScratchCanvas
              tone={SCRATCH_CARDS[themeId]}
              language={data?.language}
              buttonLabel={copy.scratchButton}
              onComplete={() => {
                if (audioRef.current && !isPlayingAudio) {
                  audioRef.current.play().catch(e => console.log("Audio play failed", e));
                  setIsPlayingAudio(true);
                  setIsMuted(false);
                }
              }}
            />
          )}

          <div className={styles.heroOverlay}></div>

          <div className={styles.heroContent}>
            <AnimatedSection type="zoom">
              <HeroHeading className={styles.heroNames} style={embedded ? { margin: 0, fontWeight: 400 } : undefined}>
                {partner1.toUpperCase()} <br />
                {showPartner2 && (
                  <>
                    <span className={styles.heroAmpersand}>&amp;</span> <br />
                    {partner2.toUpperCase()}
                  </>
                )}
              </HeroHeading>
            </AnimatedSection>

            <div className={styles.heroSubInfo}>
              <AnimatedSection type="fade" style={{ animationDelay: '0.2s' }}>
                 <h2 className={styles.heroTitle}>{copy.weddingDay}</h2>
              </AnimatedSection>

              <AnimatedSection type="fade" style={{ animationDelay: '0.4s' }}>
                <div className={styles.heroDivider}>
                  <div className={styles.heroLine}></div>
                  <div className={styles.heroDiamond}></div>
                  <div className={styles.heroLine}></div>
                </div>
              </AnimatedSection>

              <AnimatedSection type="fade" style={{ animationDelay: '0.6s' }}>
                 <p className={styles.heroDate}>{copy.saveTheDate}<br /><span style={{display:'block',marginTop:'0.5rem'}}>{weddingDateLabel(dateStr, data?.language)}</span></p>
              </AnimatedSection>
            </div>
          </div>

          <button
            onClick={() => setIsMuted(!isMuted)}
            className={styles.muteBtn}
          >
            {isMuted ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5L6 9H2v6h4l5 4V5z"></path><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 5L6 9H2v6h4l5 4V5z"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"></path></svg>
            )}
          </button>
        </section>
        )}

        {SignatureBody ? React.createElement(SignatureBody, { ctx: signatureCtx }) : (<>
        {(signature || t.storyTitle || t.storyText) && (
          <section style={{
            position: 'relative', overflow: 'hidden', textAlign: 'center',
            padding: sectionSignature.mode === 'arched' ? '5.5rem 2rem 4.5rem' : '4.5rem 2rem',
            background: sectionSignature.mode === 'dark'
              ? `linear-gradient(145deg, ${theme.primary}, #210001)`
              : sectionSignature.mode === 'sun'
                ? `radial-gradient(circle at 86% 12%, ${theme.accent}55 0 90px, transparent 92px), ${theme.bgColor}`
                : theme.bgColor,
            color: sectionSignature.mode === 'dark' ? '#FFFAF6' : theme.primary,
            borderTop: sectionSignature.mode === 'lined' ? `6px double ${theme.primary}` : 'none',
            borderBottom: sectionSignature.mode === 'editorial' ? `1px solid ${theme.primary}` : 'none'
          }}>
            {sectionSignature.mode === 'arched' && (
              <div aria-hidden="true" style={{ position: 'absolute', inset: '1.3rem 1.4rem -5rem', border: `1px solid ${theme.accent}`, borderRadius: '48% 48% 0 0', opacity: 0.58 }} />
            )}
            <AnimatedSection type="fade">
              <div style={{ position: 'relative', maxWidth: '620px', margin: '0 auto' }}>
                <div style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: sectionSignature.mode === 'editorial' ? '84px' : '46px', minHeight: '34px',
                  padding: sectionSignature.mode === 'editorial' ? '0.4rem 0.75rem' : '0.35rem', marginBottom: '1.15rem',
                  border: sectionSignature.mode === 'editorial' ? `1px solid ${theme.primary}` : 'none', borderRadius: sectionSignature.mode === 'sun' ? '50%' : '0',
                  fontSize: sectionSignature.mode === 'editorial' ? '0.62rem' : '1.45rem', letterSpacing: '0.18em', color: sectionSignature.mode === 'dark' ? theme.accent : theme.secondary
                }}>{t.storyOrnament || (themeId === 'atelierindigo' ? `${(t.partner1 || '').slice(0,1)} · ${(t.partner2 || '').slice(0,1)}` : sectionSignature.ornament)}</div>
                <p style={{ margin: '0 0 0.9rem', fontSize: '0.66rem', fontWeight: 700, letterSpacing: sectionSignature.mode === 'editorial' ? '0.28em' : '0.2em', textTransform: 'uppercase', opacity: 0.78 }}>
                  {t.storyEyebrow || sectionSignature.eyebrow}
                </p>
                <h2 style={{ margin: '0 auto 1.1rem', maxWidth: '540px', fontFamily: theme.fontHeading, fontSize: 'clamp(2rem, 8cqw, 3.35rem)', fontWeight: 400, lineHeight: 1.04, letterSpacing: sectionSignature.mode === 'editorial' ? '-0.025em' : 'normal' }}>
                  {t.storyTitle || sectionSignature.storyTitle}
                </h2>
                <p style={{ margin: '0 auto', maxWidth: '510px', fontSize: 'clamp(0.92rem, 3.5cqw, 1.08rem)', lineHeight: 1.75, opacity: 0.8, whiteSpace: 'pre-line' }}>
                  {t.storyText || sectionSignature.storyText}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '0.65rem', marginTop: '2.5rem', paddingTop: '1.3rem', borderTop: `1px solid ${sectionSignature.mode === 'dark' ? '#ffffff42' : theme.accent}` }}>
                  <div><small style={{ display: 'block', letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.55, marginBottom: '0.35rem' }}>{labels.date}</small><strong style={{ fontFamily: theme.fontHeading, fontWeight: 500 }}>{weddingDateLabel(dateStr, data?.language)}</strong></div>
                  <div><small style={{ display: 'block', letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.55, marginBottom: '0.35rem' }}>{labels.with}</small><strong style={{ fontFamily: theme.fontHeading, fontWeight: 500 }}>{partner1} &amp; {partner2}</strong></div>
                  <div><small style={{ display: 'block', letterSpacing: '0.14em', textTransform: 'uppercase', opacity: 0.55, marginBottom: '0.35rem' }}>{labels.place}</small><strong style={{ fontFamily: theme.fontHeading, fontWeight: 500 }}>{ceremonyVenue}</strong></div>
                </div>
              </div>
            </AnimatedSection>
          </section>
        )}

        {/* ================= INTRO SECTION ================= */}
        {sections.showIntro !== false && (
          <section className={styles.intro}>
            <AnimatedSection type="fade">
               <h2 className={styles.introTitle}>{t.introTitle || signature?.introTitle || copy.dayHasArrived}</h2>
            </AnimatedSection>
            <AnimatedSection type="fade" style={{ animationDelay: '0.2s' }}>
               <p className={styles.introSubtitle}>{t.introText || signature?.introText || copy.cantWaitToCelebrate}</p>
            </AnimatedSection>
          </section>
        )}

        {/* ================= DATE: COUNTDOWN OR SCRATCH REVEAL ================= */}
        {/* Couples choose in the dashboard; designs keep their original default. */}
        {dateDisplay === 'none' ? null : dateDisplay === 'countdown' ? (
          <FlipCountdown targetDate={targetDate} targetTime={t.time} language={data?.language} eyebrow={t.countdownEyebrow} title={t.countdownTitle} accentColor={theme.accent} bgColor={theme.primary} textColor="#fff" />
        ) : (
          <ScratchReveal
            dateStr={dateStr}
            language={data?.language || 'en'}
            accentColor="#c5975b"
            bgColor="#1a1a1a"
            textColor="#fff"
          />
        )}
        {/* ================= VENUE SECTION ================= */}
        {sections.showVenue !== false && (
          <section className={styles.venue}>
            <AnimatedSection type="fade">
              <svg className={styles.icon} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-5a2 2 0 012-2h2a2 2 0 012 2v5M12 11v.01"></path></svg>
            </AnimatedSection>

            <AnimatedSection type="fade">
               <h2 className={styles.venueTitle}>{t.venueTitle || signature?.venueTitle || copy.venueShort}</h2>
            </AnimatedSection>

            {/* Animated cover photo with reveal animation */}
            <VenueImage src={images.venue || "https://images.pexels.com/photos/34639710/pexels-photo-34639710.jpeg"} />

            <AnimatedSection type="fade">
              <h3 className={styles.venueName}>{ceremonyVenue}</h3>
            </AnimatedSection>

            <AnimatedSection type="fade">
              <p className={styles.venueAddress}>{receptionVenue}</p>
            </AnimatedSection>

            <AnimatedSection type="fade">
              {(!t.previewMode || venueMapQuery) && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venueMapQuery || receptionVenue)}`} target="_blank" rel="noopener noreferrer" className={styles.btnDirections} style={{ marginBottom: '2rem' }}>
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                 {copy.getDirections}
              </a>}
            </AnimatedSection>

            <AnimatedSection type="zoom" className={styles.mapContainer}>
              {(!t.previewMode || venueMapQuery) ? <iframe
                title={copy.venueShort || 'Wedding location'}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(venueMapQuery || receptionVenue)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                width="100%"
                height="250"
                style={{ border: 0, display: 'block' }}
                allowFullScreen=""
                loading="lazy">
              </iframe> : <p style={{ padding: '3rem 1rem', margin: 0, textAlign: 'center', background: '#f1eee7', color: '#806b58' }}>{t.language === 'fr' ? 'Votre lieu et sa carte seront personnalisables après paiement.' : t.language === 'es' ? 'Podréis personalizar el lugar y su mapa después del pago.' : 'Personalise your venue and map after payment.'}</p>}
            </AnimatedSection>
          </section>
        )}

        {/* ================= SCHEDULE SECTION ================= */}
        {sections.showSchedule !== false && (
          <section className={styles.schedule}>
            <AnimatedSection type="fade">
               <h2 className={styles.marbella}>{copy.celebrationTitle}</h2>
            </AnimatedSection>

            <AnimatedSection type="fade">
               <h3 className={styles.scheduleTitle}>{t.scheduleTitle || signature?.scheduleTitle || copy.scheduleTitle}</h3>
            </AnimatedSection>

            <AnimatedSection type="fade">
               <p className={styles.scheduleSubtitle}>{copy.scheduleSubtitle}</p>
            </AnimatedSection>

            <AnimatedSection type="fade">
              {(isVisible) => (
                <div className={styles.timeline}>
                  <div className={`${styles.timelineLine} ${isVisible ? styles.visible : ''}`}></div>

                  {/* Airplane flying down the timeline */}
                  <svg className={`${styles.timelinePlane} ${isVisible ? styles.visible : ''}`} width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
                  </svg>

                  {timeline.map((item, idx) => (
                    <div key={idx} className={styles.timelineItem}>
                      <div className={styles.timelineLeft}>
                        <h4 className={styles.timelineEvent}>{localizedStockLabel(item.title, data?.language, 'event')}</h4>
                      </div>
                      <div className={`${styles.timelineDot} ${isVisible ? styles.visible : ''}`} style={{ animationDelay: `${idx * 0.2 + 0.5}s` }}></div>
                      <div className={styles.timelineRight}>
                        <p className={styles.timelineTime}>{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </AnimatedSection>
          </section>
        )}

        {/* ================= DRESS CODE SECTION ================= */}
        {sections.showDressCode !== false && (
          <DressCodeSection t={t} copy={copy} accentColor="#c5975b" />
        )}

        {/* ================= ACCOMMODATIONS SECTION ================= */}
        {sections.showAccommodations !== false && accommodations.length > 0 && (
          <section style={{ padding: '4rem 2rem', backgroundColor: '#FAF9F6', borderTop: '1px solid rgba(0,0,0,0.03)', textAlign: 'center' }}>
            <AnimatedSection type="fade">
               <h2 className={styles.venueTitle} style={{ marginBottom: '0.5rem' }}>{copy.accommodationsTitle}</h2>
               <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '2rem' }}>{copy.accommodationsSubtitle}</p>
            </AnimatedSection>
            <AnimatedSection type="zoom">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '450px', margin: '0 auto' }}>
                {accommodations.map((acc, i) => (
                  <div key={i} style={{ backgroundColor: '#fff', padding: '1.25rem 1.5rem', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid rgba(0,0,0,0.04)' }}>
                    <div style={{ fontWeight: 600, color: 'var(--color-primary)', fontSize: '1rem' }}>{acc.name}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-accent)', fontWeight: 600, backgroundColor: '#FAF9F6', padding: '0.3rem 0.8rem', borderRadius: '20px' }}>{acc.price}</div>
                  </div>
                ))}
              </div>
            </AnimatedSection>
          </section>
        )}

        {/* ================= MENU SECTION ================= */}
        {sections.showMenu !== false && (
          <section style={{ padding: '4rem 2rem', backgroundColor: '#fff', borderTop: '1px solid rgba(0,0,0,0.03)', textAlign: 'center' }}>
            <AnimatedSection type="fade">
               <h2 className={styles.venueTitle} style={{ marginBottom: '0.5rem' }}>{t.menuTitle || signature?.menuTitle || copy.menuTitle}</h2>
               <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '2rem' }}>{copy.menuSubtitle}</p>
            </AnimatedSection>
            <AnimatedSection type="zoom">
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: '450px', margin: '0 auto' }}>
                {menu.map((m, i) => (
                  <div key={i} style={{ backgroundColor: '#FAF9F6', padding: '1.25rem 1.5rem', borderRadius: '12px', border: '1px dashed rgba(0,0,0,0.1)' }}>
                    <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.15em', color: 'var(--color-accent)', fontWeight: 700, marginBottom: '0.3rem' }}>{localizedStockLabel(m.course, data?.language, 'course')}</div>
                    <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.15rem', color: 'var(--color-primary)' }}>{m.dish}</div>
                  </div>
                ))}
              </div>
            </AnimatedSection>
          </section>
        )}



        {/* ================= MEMORIES SECTION ================= */}
        {sections.showGallery !== false && (
          <section id="gallery" className={styles.gallery}>
            <AnimatedSection type="fade">
               <h2 className={styles.galleryTitle}>{t.galleryTitle || signature?.galleryTitle || copy.memoriesTitle}</h2>
               <p className={styles.gallerySubtitle}>{copy.memoriesSubtitle}</p>
            </AnimatedSection>

            <GalleryCoverflow images={gallery && gallery.length > 0 ? gallery : [
              "/images/couple_beach_sunset_1782995185709.png",
              "/images/couple_elegant_dinner_1782995195329.png",
              "/images/couple_forest_walk_1782995203954.png",
              "/images/couple_cafe_smile_1782995212728.png"
            ]} />
          </section>
        )}

        {(signature || t.giftTitle || t.giftText || t.giftLink) && sections.showGifts !== false && (
          <section style={{ padding: '4.5rem 2rem', textAlign: 'center', background: sectionSignature.mode === 'dark' ? theme.bgColor : '#fff', borderTop: `1px solid ${theme.accent}55`, borderBottom: `1px solid ${theme.accent}55` }}>
            <AnimatedSection type="fade">
              <div style={{ width: '48px', height: '48px', margin: '0 auto 1.25rem', borderRadius: sectionSignature.mode === 'editorial' ? '0' : '50%', border: `1px solid ${theme.accent}`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: theme.primary, fontSize: '1.15rem' }}>✦</div>
              <p style={{ margin: '0 0 0.65rem', color: theme.secondary, fontSize: '0.66rem', fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase' }}>{labels.gifts}</p>
              <h2 style={{ margin: '0 auto 1rem', maxWidth: '520px', color: theme.primary, fontFamily: theme.fontHeading, fontSize: 'clamp(2rem, 8cqw, 3.2rem)', lineHeight: 1.05, fontWeight: 400 }}>{t.giftTitle || sectionSignature.giftTitle}</h2>
              <p style={{ margin: '0 auto', maxWidth: '500px', color: theme.secondary, fontSize: '1rem', lineHeight: 1.75, whiteSpace: 'pre-line' }}>{t.giftText || sectionSignature.giftText}</p>
              {t.giftLink && (
                <a href={t.giftLink} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', marginTop: '1.6rem', padding: '0.8rem 1.4rem', borderRadius: '999px', background: theme.primary, color: theme.bgColor, textDecoration: 'none', fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>{t.giftButton || labels.giftButton}</a>
              )}
            </AnimatedSection>
          </section>
        )}

        {/* ================= RSVP SECTION ================= */}
        {sections.showRSVP !== false && (
          <section id="rsvp" className={styles.rsvp}>
            <AnimatedSection type="fade">
               <h2 className={styles.rsvpTitle}>{copy.rsvpTitle}</h2>
            </AnimatedSection>

            <AnimatedSection type="fade">
               <p className={styles.rsvpSubtitle}>{copy.rsvpSubtitle}</p>
            </AnimatedSection>

            <AnimatedSection type="fade">
               {t.rsvpDeadline && <p className={styles.rsvpDate}>{copy.rsvpReplyBy} {t.rsvpDeadline}</p>}
            </AnimatedSection>

            {rsvpSubmitted ? (
              <AnimatedSection type="zoom">
                <div style={{ textAlign: 'center', padding: '3rem 1.5rem' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✉️</div>
                  <h3 style={{ fontFamily: 'var(--color-font-heading, inherit)', fontSize: '1.6rem', marginBottom: '0.4rem', color: 'var(--color-foreground)' }}>
                     {copy.rsvpThankYou}, {rsvpFirstName}!
                  </h3>
                  <div style={{ color: '#2e7d32', fontWeight: 600, fontSize: '0.9rem', letterSpacing: '0.5px', marginBottom: '1rem' }}>
                     ✓ {copy.rsvpSubmitted}
                  </div>
                  <p style={{ opacity: 0.7, fontSize: '1rem', lineHeight: 1.6 }}>
                    {rsvpAttending === 'yes'
                      ? copy.rsvpSuccessYes
                      : copy.rsvpSuccessNo}
                  </p>
                </div>
              </AnimatedSection>
            ) : (
              <form onSubmit={handleRsvpSubmit}>
                <AnimatedSection type="fade">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className={styles.formGroup}>
                       <label className={styles.formLabel}>{copy.rsvpFirstName}</label>
                      <input
                        type="text"
                         placeholder={copy.rsvpFirstName.replace(' *', '')}
                        className={styles.formInput}
                        value={rsvpFirstName}
                        onChange={(e) => setRsvpFirstName(e.target.value)}
                        required
                      />
                    </div>
                    <div className={styles.formGroup}>
                       <label className={styles.formLabel}>{copy.rsvpLastName}</label>
                      <input
                        type="text"
                         placeholder={copy.rsvpLastName.replace(' *', '')}
                        className={styles.formInput}
                        value={rsvpLastName}
                        onChange={(e) => setRsvpLastName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                </AnimatedSection>

                <AnimatedSection type="fade">
                  <div className={styles.formGroup}>
                     <label className={styles.formLabel}>{copy.rsvpEmail}</label>
                    <input
                      type="email"
                      placeholder="your@email.com"
                      className={styles.formInput}
                      value={rsvpEmail}
                      onChange={(e) => setRsvpEmail(e.target.value)}
                    />
                  </div>
                </AnimatedSection>

                {/* STYLIZED SELECT QUESTIONS */}
                <AnimatedSection type="fade">
                  <div className={styles.formGroup}>
                     <label className={styles.formLabel}>{copy.rsvpAttendingQuestion} *</label>
                    <div className={styles.selectWrapper}>
                      <select
                        className={styles.formSelect}
                        value={rsvpAttending}
                        onChange={(e) => setRsvpAttending(e.target.value)}
                        required
                      >
                         <option value="" disabled hidden>{copy.selectDefault}</option>
                         <option value="yes">{copy.rsvpYes}</option>
                         <option value="no">{copy.rsvpNo}</option>
                      </select>
                      <ChevronIcon />
                    </div>
                  </div>
                </AnimatedSection>

                <AnimatedSection type="fade">
                  <div className={styles.formGroup}>
                     <label className={styles.formLabel}>{copy.rsvpFamilyQuestion} *</label>
                    <div className={styles.selectWrapper}>
                      <select
                        className={styles.formSelect}
                        value={accompaniedStatus}
                        onChange={(e) => setAccompaniedStatus(e.target.value)}
                      >
                         <option value="" disabled hidden>{copy.selectDefault}</option>
                         <option value="alone">{copy.rsvpAlone}</option>
                         <option value="plusOne">{copy.rsvpPlusOneShort}</option>
                         <option value="family">{copy.rsvpFamilyYes}</option>
                      </select>
                      <ChevronIcon />
                    </div>
                  </div>
                </AnimatedSection>

                {(accompaniedStatus === "plusOne" || accompaniedStatus === "family") && (
                  <AnimatedSection type="fade">
                    <div className={styles.formGroup}>
                      <label className={styles.formLabel}>
                         {accompaniedStatus === "plusOne" ? `${copy.rsvpPlusOneName} *` : copy.rsvpFamilyNames}
                      </label>
                      <input
                        type="text"
                         placeholder={copy.rsvpPlusOneName}
                        className={styles.formInput}
                        value={rsvpPlusOneName}
                        onChange={(e) => setRsvpPlusOneName(e.target.value)}
                      />
                    </div>
                  </AnimatedSection>
                )}

                <AnimatedSection type="fade">
                  <div className={styles.formGroup}>
                     <label className={styles.formLabel}>{copy.allergiesLabel}</label>
                    <input
                      type="text"
                       placeholder={copy.allergiesPlaceholder}
                      className={styles.formInput}
                      value={rsvpMeal}
                      onChange={(e) => setRsvpMeal(e.target.value)}
                    />
                  </div>
                </AnimatedSection>

                {rsvpError && (
                  <AnimatedSection type="fade">
                    <p style={{ color: '#c0392b', textAlign: 'center', fontSize: '0.9rem', margin: '0.5rem 0' }}>{rsvpError}</p>
                  </AnimatedSection>
                )}

                <AnimatedSection type="zoom">
                  <button
                    type="submit"
                    className={styles.btnSubmit}
                    disabled={rsvpSubmitting || Boolean(t.previewMode)}
                    style={{ opacity: rsvpSubmitting ? 0.6 : 1, cursor: rsvpSubmitting ? 'wait' : 'pointer' }}
                  >
                     {t.previewMode ? (t.language === 'fr' ? 'RSVP disponible après publication' : t.language === 'es' ? 'Confirmaciones disponibles al publicar' : 'RSVP available after publishing') : rsvpSubmitting ? copy.rsvpSubmitting : copy.rsvpSubmitBtn}
                  </button>
                </AnimatedSection>
              </form>
            )}

            <AnimatedSection type="fade">
              <div className={styles.footerCredit} style={{ width: '100%', textAlign: 'center', margin: '3rem auto 0', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                 <p style={{ textAlign: 'center', margin: '0 auto', width: '100%' }}>{copy.madeWithLove}</p>
              </div>
            </AnimatedSection>
          </section>
        )}

        {/* ================= PHOTO UPLOAD CTA (Galerie Photos) ================= */}
        {sections.showGuestGallery !== false && (
          <section style={{ width: '100%', maxWidth: '900px', margin: '0 auto', backgroundColor: 'var(--color-background)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--color-foreground)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)', padding: '4rem 1.5rem', boxSizing: 'border-box' }}>
            <AnimatedSection type="fade" style={{ width: '100%' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '2rem', width: '100%' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%' }}>
                   <h2 style={{ fontSize: '3.5rem', fontFamily: 'var(--font-heading)', color: 'var(--color-foreground)', textAlign: 'center', margin: '0 auto' }}>{copy.guestGalleryTitle}</h2>
                  <p style={{ fontSize: '1.1rem', fontFamily: 'var(--font-body)', maxWidth: '400px', color: 'var(--color-muted)', padding: '0 1rem', textAlign: 'center', margin: '0 auto' }}>
                     {copy.guestGallerySubtitle}
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', width: '100%' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.75rem' }}>
                    <a href={guestUploadUrl} style={{ fontFamily: 'var(--font-body)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', borderRadius: '9999px', backgroundColor: 'var(--color-foreground)', color: 'var(--color-background)', padding: '0.8rem 1.5rem', fontSize: '1.05rem', cursor: 'pointer', border: 'none', transition: 'opacity 0.2s ease', textDecoration: 'none' }}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ width: '20px', height: '20px' }}>
                        <path d="M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z"></path>
                        <circle cx="12" cy="13" r="3"></circle>
                      </svg>
                      {copy.addPhotosBtn}
                    </a>
                    <a href={guestGalleryUrl} style={{ fontFamily: 'var(--font-body)', fontWeight: 500, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: '9999px', color: 'var(--color-foreground)', padding: '0.8rem 1.5rem', fontSize: '1.05rem', border: '1px solid var(--color-border)', textDecoration: 'none' }}>
                      {copy.viewGalleryBtn || 'View the private gallery'}
                    </a>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: '1px solid rgba(0,0,0,0.05)', margin: '0.5rem auto 0', width: '100%', maxWidth: '280px', boxSizing: 'border-box' }}>
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(guestUploadUrl)}`}
                       alt={copy.qrCodeTitle}
                      style={{ width: '130px', height: '130px', objectFit: 'contain' }}
                    />
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-muted)', fontFamily: 'var(--font-body)', fontWeight: 500, margin: 0, textAlign: 'center' }}>
                       {copy.galleryScan}
                    </p>
                  </div>
                  {guestGallery.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.8rem', margin: '1rem auto 0', width: '100%', maxWidth: '280px', boxSizing: 'border-box' }}>
                      {guestGallery.map((img, idx) => (
                        <div key={idx} style={{ borderRadius: '12px', overflow: 'hidden', aspectRatio: '1', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
                          <img src={img} alt={`${copy.guestGalleryTitle} ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </AnimatedSection>
          </section>
        )}

        {/* ================= FOLDÈ CREDIT ================= */}
        <FoldeCredit language={data?.language || 'en'} themeId={themeId} accent={theme.primary} />
        </>)}

      </div>
    </div>
  );
}

// Signature designs open on a countdown; the others on the scratch-to-reveal date.
export const defaultDateDisplay = (themeId) => (signatureContent[themeId] ? 'countdown' : 'reveal');

export default React.memo(BordeauxTemplate);
