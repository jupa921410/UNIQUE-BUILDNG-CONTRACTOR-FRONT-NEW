// Shared helpers that turn CRM showcase text into clean, crawlable page content.
// Used by the React project/city pages and by scripts/generate-project-seo.mjs,
// so the prerendered HTML and the hydrated page say exactly the same thing.
import { PHASE1_CITIES } from './serviceAreasData.js';
import { brandedTitle } from './seoMetadata.js';

// Emoji, pictographs, variation selectors and zero-width joiners.
const EMOJI = /\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\u{FE0F}|\u{200D}|\u{20E3}/gu;
// "Project: X", "Built by: X", "Size: X" — CRM footer lines that repeat page metadata.
const FOOTER_LINE = /^(project|built by|size|location|client)\s*:/i;
const HASHTAG_LINE = /^(#[\w-]+\s*)+$/;

export function rewritePublicCopy(text = '') {
  return String(text)
    .replace(/free remodeling estimates?/gi, 'private consultation')
    .replace(/free estimates?/gi, 'private consultation')
    .replace(/free consultations?/gi, 'private consultation')
    .replace(/\baffordable\s+/gi, '');
}

function cleanLine(line = '') {
  return rewritePublicCopy(String(line)
    .replace(EMOJI, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/(^|\s)#[A-Za-z][\w-]*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim());
}

/**
 * Parses a CRM description into blocks: { type: 'p', text } or { type: 'ul', items }.
 * Drops hashtags, emoji, markdown asterisks and footer lines that only repeat metadata.
 */
export function projectBlocks(description = '') {
  const blocks = [];
  const groups = String(description).replace(/\r\n?/g, '\n').split(/\n\s*\n/);
  for (const group of groups) {
    const rawLines = group.split('\n').map(line => line.trim()).filter(Boolean);
    const lines = rawLines
      .filter(line => !HASHTAG_LINE.test(line.replace(EMOJI, '').trim()))
      .map(cleanLine)
      .filter(line => line && !FOOTER_LINE.test(line));
    if (!lines.length) continue;
    // Several short lines in one group (emoji bullets in the CRM) read as a list.
    if (lines.length >= 3 && lines.every(line => line.length <= 70)) {
      blocks.push({ type: 'ul', items: lines });
    } else {
      blocks.push({ type: 'p', text: lines.join(' ') });
    }
  }
  return blocks;
}

export function projectPlainText(description = '') {
  return projectBlocks(description)
    .map(block => (block.type === 'ul' ? block.items.join(', ') + '.' : block.text))
    .join(' ');
}

const CITY_ALIASES = [
  ['clearwater beach', 'Clearwater Beach'],
  ['clewater beach', 'Clearwater Beach'],
  ['st pete beach', 'St. Pete Beach'],
  ['st. pete beach', 'St. Pete Beach'],
  ['st petersburg', 'St. Petersburg'],
  ['st. petersburg', 'St. Petersburg'],
  ['land o lakes', "Land O' Lakes"],
  ['land o\' lakes', "Land O' Lakes"],
  ['new port richey', 'New Port Richey'],
  ['wesley chapel', 'Wesley Chapel'],
  ['palm harbor', 'Palm Harbor'],
  ['davis islands', 'Davis Islands'],
  ['south tampa', 'South Tampa'],
  ['ybor city', 'Tampa'],
  ['brooksville', 'Brooksville'],
  ['bookville', 'Brooksville'],
  ['zephyrhills', 'Zephyrhills'],
  ['tampa', 'Tampa'],
  ['clearwater', 'Clearwater'],
  ['dunedin', 'Dunedin'],
  ['brandon', 'Brandon'],
  ['riverview', 'Riverview'],
  ['carrollwood', 'Carrollwood'],
  ['lutz', 'Lutz'],
  ['sarasota', 'Sarasota'],
  ['belleair beach', 'Belleair Beach'],
  ['belleair', 'Belleair'],
];

export function projectCity(project) {
  const location = String(project?.location || '').replace(/\s+/g, ' ').trim();
  if (!location) return '';
  const normalized = location.toLowerCase().replace(/\bst\.?\s+/g, 'st ');
  const alias = CITY_ALIASES.find(([needle]) => normalized.includes(needle.replace(/\bst\.?\s+/g, 'st ')));
  if (alias) return alias[1];
  const first = location.split(',')[0].trim();
  if (/\d/.test(first) || /(?:st|street|ave|avenue|rd|road|way|blvd|unit)\b/i.test(first)) return '';
  return first.replace(/\s+FL(?:\s+\d{5})?$/i, '').trim();
}

const DISPLAY_NAMES = {
  'apartment-renovation': 'Apartment Renovation',
  'commercial-project': 'Commercial Remodeling',
  'complete-remodel': 'Complete Remodel',
  'complete-unit-remodel': 'Complete Unit Remodel',
  'new-house': 'New Home Construction',
};

export function projectDisplayName(project) {
  const label = DISPLAY_NAMES[project?.slug] || String(project?.title || 'Project').trim();
  const city = projectCity(project);
  return city ? `${label} in ${city}, FL` : label;
}

export function projectPageTitle(project) {
  return brandedTitle(projectDisplayName(project));
}

const SERVICES = [
  { test: /kitchen/i, path: '/services/kitchen-remodeling-tampa-bay', name: 'Kitchen Remodeling' },
  { test: /bath|vanity|shower/i, path: '/services/bathroom-remodeling-tampa-bay', name: 'Bathroom Remodeling' },
  { test: /addition/i, path: '/services/additions', name: 'Home Additions' },
  { test: /new construction|new home|ground up/i, path: '/services/new-construction', name: 'New Construction' },
  { test: /floor/i, path: '/services/flooring', name: 'Flooring Installation' },
  { test: /condo/i, path: '/services/condo-renovations', name: 'Condo Renovations' },
];

/** Service landing page that best matches the project title/category/description. */
export function projectService(project) {
  const haystack = [project?.title, project?.category, project?.description].join(' ');
  // Title and category win over words that merely appear in the description.
  const primary = [project?.title, project?.category].join(' ');
  return SERVICES.find(service => service.test.test(primary))
    || SERVICES.find(service => service.test.test(haystack))
    || { path: '/services/remodeling', name: 'Home Remodeling' };
}

const normalizeCity = value => String(value).toLowerCase().replace(/\bst\.?\s+/g, 'st ').replace(/[^a-z ]/g, '').trim();

/** Service-area landing page for the project's city, if one exists. */
export function projectArea(project) {
  const city = normalizeCity(projectCity(project));
  if (!city) return null;
  return PHASE1_CITIES.find(area => normalizeCity(area.city) === city) || null;
}

/** Projects located in a service-area city, falling back to the most recent ones. */
export function projectsForArea(projects = [], areaSlug, limit = 3) {
  const local = projects.filter(project => projectArea(project)?.slug === areaSlug);
  const rest = projects.filter(project => !local.includes(project));
  return { local, list: [...local, ...rest].slice(0, limit) };
}

export function relatedProjects(project, projects = [], limit = 3) {
  const service = projectService(project).path;
  const others = projects.filter(item => item.slug !== project.slug);
  const sameService = others.filter(item => projectService(item).path === service);
  return [...sameService, ...others.filter(item => !sameService.includes(item))].slice(0, limit);
}

/** Meta description written from the facts, not from the CRM's marketing intro. */
export function projectMetaDescription(project) {
  const city = projectCity(project);
  const service = projectService(project).name.toLowerCase();
  const name = projectDisplayName(project);
  const sentences = projectBlocks(project.description)
    .filter(block => block.type === 'p')
    .flatMap(block => block.text.split(/(?<=[.!?])\s+/));
  const sentence = sentences.find(text => text.length > 40 && !/unique building contractors/i.test(text)) || `A ${service} project completed by our Tampa Bay team.`;
  let text = `${name} by Unique Building Contractors. ${sentence}`.replace(/\s+/g, ' ').trim();
  if (text.length < 140) {
    text = `${text} See photos, scope notes and related ${city ? `${city} ` : ''}remodeling work from Unique Building Contractors.`.replace(/\s+/g, ' ').trim();
  }
  if (text.length <= 155) return text;
  const clipped = text.slice(0, 155);
  const lastStop = Math.max(clipped.lastIndexOf('. '), clipped.lastIndexOf('! '), clipped.lastIndexOf('? '));
  if (lastStop >= 139) return clipped.slice(0, lastStop + 1);
  return `${clipped.replace(/\s+\S*$/, '').replace(/[,;:]$/, '')}.`;
}

export function projectImageAlt(project, index, item) {
  const city = projectCity(project);
  const base = item?.caption?.trim() || `${project.title}${city ? ` in ${city}, FL` : ''}`;
  return index === 0 ? base : `${base} — photo ${index + 1}`;
}
