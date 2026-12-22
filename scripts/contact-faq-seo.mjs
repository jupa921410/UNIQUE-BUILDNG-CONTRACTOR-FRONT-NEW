import { faqs } from '../src/data/faqs.js';

export function contactFaqHtml(template, path, siteUrl) {
  const isFaq = path === '/faq';
  const title = isFaq ? 'Tampa Bay Contractor FAQ | UBC' : 'Contact Unique Building Contractors | Clearwater, FL';
  const description = isFaq
    ? 'Answers to common questions about Tampa Bay construction and remodeling, consultations, estimates, project timelines and the Unique Building Contractors client portal.'
    : 'Contact Unique Building Contractors: 4500 140th Ave N #214, Clearwater, FL 33762. Call (813) 523-7828, Mon–Fri 8:00 a.m.–4:00 p.m., to request a private consultation.';
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  const url = `${siteUrl}${path}`;
  let html = template.replace(/<title>[^<]*<\/title>/i, `<title>${escape(title)}</title>`)
    .replace(/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${url}" />`);
  for (const [key, value] of Object.entries({ description, 'og:title': title, 'og:description': description, 'og:url': url, 'twitter:title': title, 'twitter:description': description, 'twitter:url': url })) {
    const attribute = key.startsWith('og:') ? 'property' : 'name';
    html = html.replace(new RegExp(`<meta\\s+${attribute}="${key}"[^>]*>`, 'i'), `<meta ${attribute}="${key}" content="${escape(value)}" />`);
  }
  const schema = isFaq
    ? [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map(({ question, answer }) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        })),
      },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl + '/' },
        { '@type': 'ListItem', position: 2, name: 'Frequently Asked Questions', item: url },
      ] },
    ]
    : [
      { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact Unique Building Contractors', url, about: { '@id': `${siteUrl}/#business` } },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl + '/' },
        { '@type': 'ListItem', position: 2, name: 'Contact', item: url },
      ] },
    ];
  const content = isFaq
    ? faqs.map(({ question, answer }) => `<details><summary>${escape(question)}</summary><p>${escape(answer)}</p></details>`).join('') + '<a href="/contact">Contact us</a>'
    : '<p>Discuss your Tampa Bay construction or remodeling project with our team.</p><h2>Office</h2><address>Unique Building Contractors LLC<br />4500 140th Ave N #214<br />Clearwater, FL 33762</address><h2>Office Hours</h2><p>Monday–Friday: 8:00 a.m.–4:00 p.m.<br />Saturday–Sunday: Closed</p><a href="tel:+18135237828">(813) 523-7828</a><a href="mailto:sales@uniquebuildingcontractors.com">sales@uniquebuildingcontractors.com</a><p>View our <a href="https://share.google/O4LG4B88T9RAUiKDE">Google Business Profile</a>.</p><p>Request a consultation using our contact form.</p><a href="/faq">Frequently Asked Questions</a>';
  return html.replace('</head>', `<script id="ubc-page-schema" type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script></head>`)
    .replace(/<div id="root">[\s\S]*?<\/div>/, `<div id="root"><article><h1>${escape(isFaq ? 'Frequently Asked Questions' : 'Contact Unique Building Contractors in Clearwater, FL')}</h1><p>${escape(description)}</p>${content}</article></div>`);
}
