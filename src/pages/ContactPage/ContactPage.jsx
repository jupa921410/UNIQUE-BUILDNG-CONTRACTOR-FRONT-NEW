import { Link } from 'react-router-dom';
import SEO, { breadcrumbSchema, SITE_URL } from '../../components/SEO/SEO';
import Contact from '../../components/Contact/Contact';

export default function ContactPage() {
  return <main>
    <SEO title="Contact Unique Building Contractors | Clearwater, FL" exactTitle description="Contact Unique Building Contractors: 4500 140th Ave N #214, Clearwater, FL 33762. Call (813) 523-7828, Mon–Fri 8:00 a.m.–4:00 p.m., to request a private consultation." path="/contact" schema={[
      { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact Unique Building Contractors', url: `${SITE_URL}/contact`, about: { '@id': `${SITE_URL}/#business` } },
      breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'Contact', path: '/contact' }]),
    ]} />
    <header className="container" style={{ paddingTop: 140, paddingBottom: 8 }}>
      <h1>Contact Unique Building Contractors in Clearwater, FL</h1>
      <p>Visit our Clearwater office, call (813) 523-7828, or send a project request. You can also view our <a href="https://share.google/O4LG4B88T9RAUiKDE" target="_blank" rel="noreferrer">Google Business Profile</a>.</p>
    </header>
    <Contact showSmsConsent />
    <div className="container" style={{ paddingBlock: 32 }}><p>Planning your first project? <Link to="/faq">Read our frequently asked questions</Link>.</p></div>
  </main>;
}
