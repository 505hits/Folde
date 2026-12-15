import { templateMedia } from './template-catalog.mjs';

export function restorePricingPreview(draft = {}, locale = 'en') {
  const preview = draft.previewData || {};
  const themeId = draft.selectedTheme || preview.themeId || 'romanticgarden';
  const media = templateMedia[themeId] || templateMedia.romanticgarden;
  return {
    ...preview,
    language: preview.language || locale,
    partner1: draft.name || preview.partner1 || 'Sofia',
    partner2: draft.partnerName || preview.partner2 || 'Mateo',
    date: preview.date || (draft.previewDate && draft.previewDate !== 'TBD' ? draft.previewDate : undefined),
    themeId,
    videos: { ...media, ...Object.fromEntries(Object.entries(preview.videos || {}).filter(([, value]) => value)) },
    previewMode: true,
    slug: undefined,
  };
}
