import { readFile, access, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { businessSchema, SITE_URL } from '../src/data/businessSchema.js';
import { PHASE1_CITIES } from '../src/data/serviceAreasData.js';
import { indexableServiceContent } from '../src/data/serviceContent.js';
import { blogPosts } from '../src/data/blogPosts.js';

const dist = 'dist';
const sitemap = await readFile(join(dist, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const errors = [];
const titles = new Map();
const descriptions = new Map();
const exists = async path => { try { await access(path); return true; } catch { return false; } };
const fail = (url, message) => errors.push(`${url}: ${message}`);
for (const url of urls) {
  const { pathname } = new URL(url);
  if (pathname === '/portal' || pathname.startsWith('/portal/')) fail(url, 'private portal route in sitemap');
  const file = join(dist, decodeURIComponent(pathname), 'index.html');
  if (!await exists(file)) { fail(url, 'missing prerendered page'); continue; }
  const html = await readFile(file, 'utf8');
  const title = html.match(/<title>([^<]+)<\/title>/)?.[1]?.replaceAll('&amp;', '&').replaceAll('&#39;', "'").replaceAll('&quot;', '"');
  if (!title) fail(url, 'missing title');
  else if (title.length > 60) fail(url, `title longer than 60 characters (${title.length})`);
  else if (titles.has(title)) fail(url, `duplicate title with ${titles.get(title)}`);
  else titles.set(title, url);
  if ((html.match(/<h1\b/g) || []).length !== 1) fail(url, 'expected one H1');
  const canonicals = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/g)];
  if (canonicals.length !== 1 || canonicals[0][1] !== url) fail(url, 'incorrect canonical');
  if (!/<meta\s+name="description"\s+content="[^"]+"/.test(html)) fail(url, 'missing description');
  const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] || '';
  if (!description || /(?:…|\.\.\.)$/.test(description) || description.includes('…')) fail(url, 'invalid or truncated description');
  if (descriptions.has(description)) fail(url, `duplicate description with ${descriptions.get(description)}`);
  else descriptions.set(description, url);
  if (/name="keywords"/i.test(html)) fail(url, 'obsolete keywords');
  if (/fonts\.googleapis|unpkg\.com\/aos/.test(html)) fail(url, 'external render-blocking assets');
  const preview = html.match(/property="og:image" content="([^"]*)"/)?.[1];
  if (!preview?.startsWith(SITE_URL + '/previews/')) fail(url, 'missing own preview');
  else {
    const image = join(dist, new URL(preview).pathname);
    if (!await exists(image) || (await stat(image)).size > 150000) fail(url, 'missing preview or exceeds 150 KB');
  }
  if (/<meta\s+name="robots"[^>]*content="[^"]*noindex/.test(html)) fail(url, 'sitemap page is noindex');
  const schemas = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  if (!schemas.length) fail(url, 'missing structured data');
  for (const [, json] of schemas) { try { JSON.parse(json); } catch { fail(url, 'invalid JSON-LD'); } }
  for (const [, href] of html.matchAll(/<(?:a|img|script|link)\b[^>]*\b(?:href|src)="([^"]+)"/g)) {
    const target = new URL(href.replaceAll('&amp;', '&'), url);
    if (target.origin !== SITE_URL || target.pathname === '/' || target.pathname.startsWith('/portal')) continue;
    const path = join(dist, decodeURIComponent(target.pathname));
    if (!await exists(path) && !await exists(join(path, 'index.html'))) fail(url, `missing internal target ${target.pathname}`);
  }
}
if (new Set(urls).size !== urls.length) errors.push('Duplicate sitemap URLs');
const sitemapPaths = new Set(urls.map(url => new URL(url).pathname));
// Check actual public routes so a new page cannot silently miss the sitemap
// and prerendering (which would make Apache return 404 on a direct visit).
const appSource = await readFile('src/App.jsx', 'utf8');
for (const [, path, component] of appSource.matchAll(/<Route\s+path="([^"]+)"\s+element=\{<(\w+)\b/g)) {
  if (path.includes(':') || path === '*' || path === '/portal' || path.startsWith('/portal/') || component === 'Navigate') continue;
  if (path === '/thank-you' || path === '/get-started') continue;
  if (!sitemapPaths.has(path)) errors.push(`Sitemap is missing public route ${path}`);
}
for (const service of indexableServiceContent) {
  const path = `/services/${service.id}`;
  if (!sitemapPaths.has(path)) errors.push(`Sitemap is missing public service route ${path}`);
}
for (const city of PHASE1_CITIES) {
  const path = `/service-areas/${city.slug}`;
  if (!sitemapPaths.has(path)) errors.push(`Sitemap is missing public service-area route ${path}`);
}
for (const post of blogPosts) {
  const path = `/blog/${post.slug}`;
  if (!sitemapPaths.has(path)) errors.push(`Sitemap is missing blog article ${path}`);
}
if (JSON.stringify(businessSchema.areaServed.map(item => item.url).sort()) !== JSON.stringify(PHASE1_CITIES.map(item => `${SITE_URL}/service-areas/${item.slug}`).sort())) errors.push('Business service areas do not match landing pages');
if (sitemapPaths.has('/thank-you')) errors.push('Sitemap must not include /thank-you');
const thankYou = await readFile(join(dist, 'thank-you', 'index.html'), 'utf8');
if (!/name="robots" content="noindex, follow"/.test(thankYou)) errors.push('/thank-you must be noindex, follow');
const contact = await readFile(join(dist, 'contact', 'index.html'), 'utf8');
if (!/<h1>Contact Unique Building Contractors in Clearwater, FL<\/h1>/.test(contact)) errors.push('/contact prerender is missing the required H1');
const faq = await readFile(join(dist, 'faq', 'index.html'), 'utf8');
if (!/"@type":"FAQPage"/.test(faq)) errors.push('/faq is missing FAQPage JSON-LD');
if (!sitemapPaths.has('/services/cabinet-installation')) errors.push('Sitemap is missing /services/cabinet-installation');
const llms = await readFile(join(dist, 'llms.txt'), 'utf8').catch(() => '');
if (!llms.startsWith('# Unique Building Contractors LLC')) errors.push('dist/llms.txt is missing or does not start with the company heading');
for (const required of ['CBC1268844', '4500 140th Ave N #214, Clearwater, FL 33762', '(813) 523-7828', 'https://share.google/O4LG4B88T9RAUiKDE', '/services/cabinet-installation', '/service-areas/safety-harbor-fl', '/service-areas/oldsmar-fl', '/service-areas/tarpon-springs-fl', '/aboutus', '/portfolio', '/financing', '/faq', '/blog', '/contact']) {
  if (!llms.includes(required)) errors.push(`dist/llms.txt is missing ${required}`);
}
const htaccess = await readFile(join(dist, '.htaccess'), 'utf8');
if (!/RewriteRule \^llms\\\.txt\$ - \[L\]/.test(htaccess)) errors.push('dist/.htaccess must serve /llms.txt as a static file');
const notFound = await readFile(join(dist, '404.html'), 'utf8');
if (!/content="noindex, nofollow"/.test(notFound)) errors.push('404 must be noindex');
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`SEO checks passed for ${urls.length} sitemap pages: HTML, titles, H1, canonicals, descriptions, JSON-LD and internal targets.`);
