import { PHASE1_CITIES } from '../src/data/serviceAreasData.js';
import { blogPosts } from '../src/data/blogPosts.js';
import { cityServicePages } from '../src/data/cityServicePages.js';

const CORE_LASTMOD = '2026-11-30';
export const staticUrls = [
  { path: '/services/bathroom-remodeling-tampa-bay' },
  { path: '/services/kitchen-remodeling-tampa-bay' },
  ...cityServicePages.map(({ id }) => ({ path: `/services/${id}`, lastmod: '2026-12-22', changefreq: 'monthly', priority: '0.8' })),
  { path: '/financing', lastmod: CORE_LASTMOD, changefreq: 'monthly', priority: '0.7' },
  { path: '/blog', lastmod: CORE_LASTMOD },
  ...blogPosts.map(post => ({ path: `/blog/${post.slug}`, lastmod: post.date })),
  { path: '/', lastmod: CORE_LASTMOD,                                    changefreq: 'weekly',  priority: '1.0' },
  { path: '/aboutus', lastmod: CORE_LASTMOD,                             changefreq: 'monthly', priority: '0.7' },
  { path: '/portfolio', lastmod: CORE_LASTMOD,                           changefreq: 'weekly',  priority: '0.8' },
  { path: '/specialized', lastmod: CORE_LASTMOD,                         changefreq: 'monthly', priority: '0.7' },
  { path: '/privacy', lastmod: CORE_LASTMOD, changefreq: 'yearly', priority: '0.2' },
  { path: '/terms', lastmod: CORE_LASTMOD, changefreq: 'yearly', priority: '0.2' },
  { path: '/resources', lastmod: CORE_LASTMOD,                           changefreq: 'monthly', priority: '0.7' },
  { path: '/contact', lastmod: CORE_LASTMOD,                             changefreq: 'monthly', priority: '0.8' },
  { path: '/subcontractors' },
  { path: '/faq', lastmod: CORE_LASTMOD,                                 changefreq: 'monthly', priority: '0.7' },
  { path: '/service-areas', lastmod: CORE_LASTMOD,                       changefreq: 'monthly', priority: '0.8' },
  ...PHASE1_CITIES.map(({ slug }) => ({ path: `/service-areas/${slug}`, lastmod: CORE_LASTMOD, changefreq: 'monthly', priority: '0.7' })),
  { path: '/services/condo-renovations', lastmod: CORE_LASTMOD, changefreq: 'monthly', priority: '0.8' },
  { path: '/services/new-construction', lastmod: CORE_LASTMOD,           changefreq: 'monthly', priority: '0.9' },
  { path: '/services/remodeling', lastmod: CORE_LASTMOD,                 changefreq: 'monthly', priority: '0.9' },
  { path: '/services/additions', lastmod: CORE_LASTMOD,                  changefreq: 'monthly', priority: '0.8' },
  { path: '/services/adu-in-law-suites', lastmod: CORE_LASTMOD,          changefreq: 'monthly', priority: '0.8' },
  { path: '/services/kitchens-bathrooms', lastmod: CORE_LASTMOD,         changefreq: 'monthly', priority: '0.9' },
  { path: '/services/cabinet-installation', lastmod: CORE_LASTMOD,       changefreq: 'monthly', priority: '0.8' },
  { path: '/services/flooring', lastmod: CORE_LASTMOD,                   changefreq: 'monthly', priority: '0.8' },
  { path: '/services/projectmanagement', lastmod: CORE_LASTMOD,          changefreq: 'monthly', priority: '0.7' },
];

const escapeXml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');

export function renderSitemap(projects = [], siteUrl = 'https://www.uniquebuildingcontractors.com') {
  const entries = [...staticUrls, ...projects.filter(project => project?.slug).map(project => ({
    path: `/portfolio/${encodeURIComponent(project.slug)}`,
    // A construction completion date is not the page modification date.
    lastmod: project.updated_at,
  }))];
  const unique = new Map(entries.map(entry => [entry.path, entry]));
  const urls = [...unique.values()].map(({ path, lastmod }) => {
    const date = lastmod ? new Date(lastmod) : null;
    const modified = date && Number.isFinite(date.getTime()) && date <= new Date()
      ? `<lastmod>${date.toISOString().slice(0, 10)}</lastmod>` : '';
    return `  <url><loc>${escapeXml(siteUrl + path)}</loc>${modified}</url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}
