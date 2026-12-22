import { rewritePublicCopy } from './projectContent.js';

const projectCities = {
  'dental-clinic-addition': 'dunedin-fl',
  'bathroom-remodel': 'st-petersburg-fl',
  'remodeling-project': 'clearwater-beach-fl',
  'complete-bathroom-remodeling': 'zephyrhills-fl',
};

export const legacyPortfolioRoutes = Object.fromEntries(Object.entries(projectCities).map(([slug, city]) => [slug, `${slug}-${city}`]));

// Retired portfolio URLs that still 404 in Search Console (destination paths).
export const retiredPortfolioRedirects = {
  'new-home': '/portfolio/new-house',
  '3': '/portfolio',
  'new-construction-3': '/portfolio/new-construction',
  'bathroom-remodeling-project-completed': '/portfolio/complete-bathroom-remodeling-zephyrhills-fl',
};
export function portfolioSlug(slug) {
  return legacyPortfolioRoutes[slug] || slug;
}
export function apiPortfolioSlug(slug) {
  return Object.keys(legacyPortfolioRoutes).find(key => legacyPortfolioRoutes[key] === slug) || slug;
}
export function formatProjectLocation(location = '') {
  const clean = String(location ?? '').replace(/BOOKVILLE/ig, 'Brooksville').replace(/Clewater/ig, 'Clearwater').replace(/\s+\d{5}(?:-\d{4})?$/, '').trim();
  if (/Cliff Swallow/i.test(clean)) return 'Brooksville, FL';
  return clean.replace(/\s*,\s*/g, ', ').replace(/,?\s+FL$/i, ', FL');
}
export function normalizeProject(project) {
  return {
    ...project,
    slug: portfolioSlug(project.slug),
    location: formatProjectLocation(project.location),
    description: rewritePublicCopy(project.description || ''),
  };
}
