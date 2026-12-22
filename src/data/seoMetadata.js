export const pageDescriptions = {
  '/': 'Plan a kitchen, bathroom, condo or whole-home remodel with Unique Building Contractors in Clearwater and Tampa Bay. Florida license CBC1268844.',
  '/aboutus': 'Meet the Unique Building Contractors team serving Tampa Bay, FL. Learn how we coordinate construction, remodeling, permits, finishes and project communication.',
  '/service-areas': 'Explore Tampa Bay communities served by Unique Building Contractors for kitchen, bathroom and home remodeling, condo renovations, flooring and home additions.',
  '/specialized': 'Explore specialized kitchen, bathroom and flooring renovations in Tampa Bay. Plan finishes, layouts and coordinated construction with our licensed team.',
  '/resources': 'Plan your Tampa Bay renovation with guides to kitchens, bathrooms, flooring, additions, budgets and schedules from the team at Unique Building Contractors.',
  '/privacy': 'Read how Unique Building Contractors collects and uses website inquiries and messaging information, handles privacy requests and protects contact information.',
  '/terms': 'Review the terms for using the Unique Building Contractors website, including project information, written agreements and how to contact our Tampa Bay team.',
  '/contact': 'Contact Unique Building Contractors: 4500 140th Ave N #214, Clearwater, FL 33762. Call (813) 523-7828, Mon–Fri 8 AM–4 PM, to request a private consultation.',
};

export function metaDescription(value = '') {
  return String(value).replace(/\s+/g, ' ').trim();
}

export function brandedTitle(title = '') {
  const clean = String(title).replace(/\s+/g, ' ').trim();
  if (!clean) return 'UBC';
  if (/\|\s*UBC$/i.test(clean) || clean.length > 54) return clean;
  const branded = `${clean} | UBC`;
  return branded.length <= 60 ? branded : clean;
}
