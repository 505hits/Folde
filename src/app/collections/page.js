"use client";

import Image from "next/image";
import Link from "next/link";
import TemplateHeroPreview from "../../components/TemplateHeroPreview";
import BordeauxTemplate from "../../components/templates/BordeauxTemplate";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { DESIGNS, designDescription, designTag, upcomingDate } from "@/lib/design-catalog.mjs";
import { designPath } from "@/lib/routes.mjs";

const spanishTagLabels = { Signature: 'Signature', All: 'Todas', Popular: 'Populares', Elegant: 'Elegantes', Romantic: 'Románticas', Warm: 'Cálidas', New: 'Nuevas' };
const frenchTagLabels = { Signature: 'Signature', All: 'Toutes', Popular: 'Populaires', Elegant: 'Élégantes', Romantic: 'Romantiques', Warm: 'Chaleureuses', New: 'Nouveautés' };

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

  const filtered = filter === 'All' ? DESIGNS
    : filter === 'Popular' ? DESIGNS.filter(t => t.popular)
      : filter === 'New' ? DESIGNS.filter(t => t.isNew)
      : filter === 'Signature' ? DESIGNS.filter(t => t.signature)
      : DESIGNS.filter(t => t.tag.toLowerCase() === filter.toLowerCase());

  const handleSelectAndContinue = (id) => {
    localStorage.setItem('selectedTemplate', id);
    router.push(localizedRoute(`/checkout?template=${encodeURIComponent(id)}`));
  };

  const openPreview = (e, t) => {
    e.stopPropagation();
    router.push(designPath(locale, t.id));
  };

  return (
    <div style={{ backgroundColor: '#FAF9F6', minHeight: '100vh', fontFamily: 'var(--font-body)', color: '#3D2B1F' }}>
      <link href="https://fonts.googleapis.com/css2?family=Pinyon+Script&display=swap" rel="stylesheet" />
      <style>{`
        .tpl-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; }
        .tpl-card { border-radius: 16px; overflow: hidden; background: #fff; border: 1px solid rgba(0,0,0,0.05); box-shadow: 0 2px 12px rgba(0,0,0,0.03); transition: transform 0.25s, box-shadow 0.25s; cursor: pointer; display: flex; flex-direction: column; }
        .tpl-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.08); }
        .tpl-img-wrap { position: relative; aspect-ratio: 3/4; overflow: hidden; background: #f0ede9; }
        .tpl-phone { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 55%; height: 75%; border-radius: 20px; overflow: hidden; box-shadow: 0 8px 30px rgba(0,0,0,0.15); border: 3px solid #222; }
        .tpl-info { padding: 1.25rem 1.5rem; }
        .tpl-actions { display: flex; gap: 0; margin-top: auto; border-top: 1px solid #f0ede9; }
        .tpl-actions button, .tpl-actions a { flex: 1; text-decoration: none; padding: 0.75rem; border: none; background: none; cursor: pointer; font-size: 0.85rem; font-weight: 500; font-family: inherit; color: #555; display: flex; align-items: center; justify-content: center; gap: 0.4rem; transition: background 0.15s; }
        .tpl-actions .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
        .tpl-actions button:hover, .tpl-actions a:hover { background: #faf8f5; }
        .tpl-actions > :first-child { border-right: 1px solid #f0ede9; }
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
        .tpl-popular { position: absolute; top: 12px; left: 12px; background: #b08968; color: #fff; font-size: 0.65rem; font-weight: 700; padding: 0.2rem 0.6rem; border-radius: 6px; z-index: 2; letter-spacing: 0.5px; }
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
                      date={upcomingDate(t.date)}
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
                  <span className="tpl-badge">{designTag(t, locale)}</span>
                </div>
                <p style={{ color: '#999', fontSize: '0.85rem', lineHeight: 1.5 }}>{designDescription(t, locale)}</p>
              </div>
              <div className="tpl-actions">
                <Link href={designPath(locale, t.id)} prefetch={false} onClick={(e) => e.stopPropagation()}>
                  <PreviewIcon /> {isSpanish ? 'Vista previa' : isFrench ? 'Aperçu' : 'Preview'}<span className="sr-only"> {t.name}</span>
                </Link>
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
