// The step a link leads to, in any language. Null for links outside the journey.
const TARGETS = {
  checkout: 'checkout', dashboard: 'dashboard',
  packages: 'pricing', tarifs: 'pricing', precios: 'pricing',
  collections: 'collections', 'modeles-faire-part': 'collections', 'plantillas-invitaciones': 'collections',
};
export function ctaTarget(href = '') {
  const path = String(href || '').replace(/^https:\/\/(www\.)?folde-wedding\.com/, '').split(/[?#]/)[0];
  const match = /^\/(?:(?:fr|es)\/)?([^/]+)\/?$/.exec(path);
  return (match && Object.hasOwn(TARGETS, match[1]) && TARGETS[match[1]]) || null;
}
