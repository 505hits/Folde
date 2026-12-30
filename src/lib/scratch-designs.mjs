// Designs whose first picture carries a scratch card over the names. The card is
// drawn in the browser (components/ScratchCanvas.js): no picture to download.
export const SCRATCH_CARDS = {
  thelaceedit: 'burgundy', bloom: 'burgundy', floral: 'burgundy',
  cisnes: 'pearl', photoscratch: 'pearl',
  lacephotoscratch: 'lace', softscratch: 'lace',
};

// New invitations start with the card their demo shows. It is a stored setting,
// so invitations already sent to guests never change by themselves.
export function withScratchCard(details, designId) {
  if (Boolean(details.sections?.heroScratch) === Boolean(SCRATCH_CARDS[designId])) return details;
  return { ...details, sections: { ...(details.sections || {}), heroScratch: Boolean(SCRATCH_CARDS[designId]) } };
}
