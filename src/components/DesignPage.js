"use client";

// Full-screen demo of one design, with the way on to creating it: a bar that
// always stays at the bottom of the screen, and a closing section under the demo.
// The bar is fixed, not sticky: <main> clips its overflow, which disables sticky.
import Link from 'next/link';
import BordeauxTemplate from './templates/BordeauxTemplate';
import { demoOf, designById, designDescription, designTag, relatedDesigns, upcomingDate } from '@/lib/design-catalog.mjs';
import { SCRATCH_CARDS } from '@/lib/scratch-designs.mjs';
import { designPath, localizeHref, pagePath } from '@/lib/routes.mjs';
import s from './design-page.module.css';

const COPY = {
  en: { all: 'All templates', select: 'Select this template', title: (name) => `Is ${name} the one?`, text: 'Your names, date, venue, programme, photos, music and wording can all be changed. See it with your own details for free before you pay.', related: 'You may also like' },
  fr: { all: 'Tous les modèles', select: 'Choisir ce modèle', title: (name) => `${name}, c’est le bon ?`, text: 'Prénoms, date, lieu, programme, photos, musique et textes : tout se modifie. Voyez-le gratuitement avec vos informations avant de payer.', related: 'Vous aimerez aussi' },
  es: { all: 'Todas las plantillas', select: 'Elegir esta plantilla', title: (name) => `¿Es ${name} la vuestra?`, text: 'Nombres, fecha, lugar, programa, fotos, música y textos: todo se puede cambiar. Vedla gratis con vuestros datos antes de pagar.', related: 'También os puede gustar' },
};

export default function DesignPage({ id, locale = 'en' }) {
  const design = designById(id);
  const demo = demoOf(design);
  const t = COPY[locale];
  const checkout = localizeHref(locale, `/checkout?template=${encodeURIComponent(id)}`);
  const remember = () => { try { localStorage.setItem('selectedTemplate', id); } catch {} };
  // Illustrated designs have no main heading of their own.
  const Heading = design.signature ? 'h1' : 'h2';

  return (
    <div className={s.page}>
      <div className={s.demo}>
        <div className={s.invitation}>
        <BordeauxTemplate
          editMode={false}
          autoPlaySimulation={false}
          heroHeight="100vh"
          data={{
            themeId: id,
            language: locale,
            partner1: demo.partner1,
            partner2: demo.partner2,
            date: upcomingDate(demo.date),
            videos: { envelope: demo.envelope, hero: demo.isImage ? null : demo.video },
            images: { hero: demo.isImage ? demo.video : null },
            sounds: { bgMusic: demo.bgMusic || null },
            sections: { showIntro: true, showVenue: true, showSchedule: true, showBoardingPass: false, showRSVP: true, showGallery: true, heroScratch: Boolean(SCRATCH_CARDS[id]) },
          }}
        />
        </div>
        <section id="design_bar" className={s.bar} aria-label={design.name}>
          <div className={s.barInner}>
            <Link href={pagePath(locale, 'collections')} className={s.back} aria-label={t.all}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7" /></svg>
              <span>{t.all}</span>
            </Link>
            <p className={s.name}><strong>{design.name}</strong><span>{designDescription(design, locale)}</span></p>
            <Link href={checkout} onClick={remember} className={s.cta}>{t.select}<Arrow /></Link>
          </div>
        </section>
      </div>

      <section id="design_next" className={s.next}>
        <p className={s.tag}>{designTag(design, locale)}</p>
        <Heading className={s.title}>{t.title(design.name)}</Heading>
        <p className={s.text}>{designDescription(design, locale)} {t.text}</p>
        <h2 className={s.relatedTitle}>{t.related}</h2>
        <ul className={s.related}>
          {relatedDesigns(design).map((other) => (
            <li key={other.id}><Link href={designPath(locale, other.id)} prefetch={false}><strong>{other.name}</strong><span>{designDescription(other, locale)}</span></Link></li>
          ))}
        </ul>
        <Link href={pagePath(locale, 'collections')} className={s.allLink}>{t.all}</Link>
      </section>
    </div>
  );
}

function Arrow() {
  return <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M1 6h15M11 1l5 5-5 5" /></svg>;
}
