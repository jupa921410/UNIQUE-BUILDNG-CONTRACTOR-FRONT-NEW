import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BadgeCheck, CheckCircle2, CircleAlert, HardHat, Lock, Phone, ShieldCheck } from 'lucide-react';
import SEO from '../../components/SEO/SEO';
import { API_ENDPOINTS } from '../../config/api';
import '../QualifyPage/QualifyPage.css';

// Same values as the CRM (Subcontractors > Trade) so they show with the right label there.
const TRADES = [
  { value: 'electrical', label: 'Electrical' },
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'hvac', label: 'HVAC' },
  { value: 'framing', label: 'Framing' },
  { value: 'roofing', label: 'Roofing' },
  { value: 'flooring', label: 'Flooring' },
  { value: 'painting', label: 'Painting' },
  { value: 'drywall', label: 'Drywall' },
  { value: 'concrete', label: 'Concrete' },
  { value: 'masonry', label: 'Masonry' },
  { value: 'landscaping', label: 'Landscaping' },
  { value: 'windows_doors', label: 'Windows & Doors' },
  { value: 'general', label: 'General Contractor' },
  { value: 'other', label: 'Other' },
];

const EMPTY = {
  business_name: '', trade: '', contact_first_name: '', contact_last_name: '',
  email: '', phone: '', license_number: '', ein: '',
  address: '', city: '', state: 'FL', zip_code: '', website: '', message: '',
};

function Field({ id, label, children, error }) {
  return (
    <div className={`qf-field ${error ? 'has-error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {children}
      {error && <p className="qf-error">{error}</p>}
    </div>
  );
}

export default function SubcontractorRegisterPage() {
  const [form, setForm] = useState(EMPTY);
  const [companyFax, setCompanyFax] = useState(''); // honeypot
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null); // null | 'sending' | 'sent' | 'error'
  const cardRef = useRef(null);

  const onInput = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const scrollToCard = () => {
    const top = (cardRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 110;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  const validate = () => {
    const next = {};
    if (!form.business_name.trim()) next.business_name = 'Please enter your company name.';
    if (!form.trade) next.trade = 'Please choose your trade.';
    if (!form.contact_first_name.trim()) next.contact_first_name = 'Please enter a contact name.';
    if (!form.phone.trim()) next.phone = 'Please enter a phone number.';
    if (!form.email.trim()) next.email = 'Please enter an email.';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Please enter a valid email.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) { scrollToCard(); return; }

    setStatus('sending');
    try {
      const response = await fetch(API_ENDPOINTS.SUBCONTRACTOR_REGISTER, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...form, company_fax: companyFax }),
      });

      if (response.status === 422) {
        const json = await response.json();
        setErrors(Object.fromEntries(Object.entries(json.errors || {}).map(([key, messages]) => [key, messages[0]])));
        setStatus(null);
        scrollToCard();
        return;
      }
      if (!response.ok) throw new Error(`Server error: ${response.status}`);

      setStatus('sent');
      scrollToCard();
    } catch (error) {
      console.error('Subcontractor registration failed:', error);
      setStatus('error');
    }
  };

  return (
    <main className="qualify-page">
      <SEO
        title="Subcontractor Registration — Work With Us"
        description="Register your company as a subcontractor with Unique Building Contractors. Our team reviews every application and contacts approved trade partners."
        path="/subcontractors"
        noindex
      />

      <section className="qf-section">
        <div className="container qf-layout">
          <aside className="qf-intro">
            <div className="section-badge">Trade partners</div>
            <h1 className="qf-title">Build <span>with us</span>.</h1>
            <p className="qf-lead">
              We are always looking for reliable, licensed and insured trade professionals across Tampa Bay.
              Register your company and our team will review your information and get in touch.
            </p>

            <ol className="qf-steps" aria-label="How it works">
              <li className={status === 'sent' ? 'is-done' : 'is-current'}>
                <span className="qf-step-dot">{status === 'sent' ? <CheckCircle2 size={16} /> : 1}</span>
                Send your company details
              </li>
              <li><span className="qf-step-dot">2</span> We review your application</li>
              <li><span className="qf-step-dot">3</span> We ask for your insurance &amp; documents</li>
            </ol>

            <ul className="qf-trust">
              <li><ShieldCheck size={18} /> Florida Certified Building Contractor · CBC1268844</li>
              <li><HardHat size={18} /> Steady residential projects in Tampa Bay</li>
              <li><Lock size={18} /> Your information stays private</li>
            </ul>
          </aside>

          <div className="qf-card" ref={cardRef}>
            {status === 'sent' ? (
              <motion.div className="qf-success" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
                <BadgeCheck size={60} strokeWidth={1.5} className="qf-success-icon" />
                <h2>Thank you, {form.contact_first_name.split(' ')[0]}!</h2>
                <p>
                  We received the registration for <strong>{form.business_name}</strong>. Our team will review it and
                  contact you about the next steps, including your insurance certificate and other documents.
                </p>
                <div className="qf-success-actions">
                  <a href="tel:+18135237828" className="btn btn-primary"><Phone size={18} /> Call (813) 523-7828</a>
                  <Link to="/portfolio" className="btn btn-secondary">See our work <ArrowRight size={18} /></Link>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="qf-card-head">
                  <h2>Subcontractor registration</h2>
                  <p>Fields marked with * are required.</p>
                </div>

                {status === 'error' && (
                  <div className="qf-banner" role="alert">
                    <CircleAlert size={20} />
                    <span>Something went wrong. Please try again or call us at <strong>(813) 523-7828</strong>.</span>
                  </div>
                )}

                {/* Honeypot: hidden from people, bots fill it in. */}
                <div className="qf-hp" aria-hidden="true">
                  <label htmlFor="sr-company-fax">Company fax</label>
                  <input id="sr-company-fax" name="company_fax" tabIndex={-1} autoComplete="off" value={companyFax} onChange={(e) => setCompanyFax(e.target.value)} />
                </div>

                <div className="qf-body">
                  <div className="qf-row">
                    <Field id="business_name" label="Company name *" error={errors.business_name}>
                      <input id="business_name" name="business_name" value={form.business_name} onChange={onInput} placeholder="ABC Drywall LLC" autoComplete="organization" />
                    </Field>
                    <Field id="trade" label="Trade *" error={errors.trade}>
                      <select id="trade" name="trade" value={form.trade} onChange={onInput}>
                        <option value="">Select…</option>
                        {TRADES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                      </select>
                    </Field>
                  </div>

                  <div className="qf-row">
                    <Field id="contact_first_name" label="Contact first name *" error={errors.contact_first_name}>
                      <input id="contact_first_name" name="contact_first_name" value={form.contact_first_name} onChange={onInput} autoComplete="given-name" />
                    </Field>
                    <Field id="contact_last_name" label="Contact last name" error={errors.contact_last_name}>
                      <input id="contact_last_name" name="contact_last_name" value={form.contact_last_name} onChange={onInput} autoComplete="family-name" />
                    </Field>
                  </div>

                  <div className="qf-row">
                    <Field id="phone" label="Phone *" error={errors.phone}>
                      <input id="phone" name="phone" type="tel" value={form.phone} onChange={onInput} placeholder="(813) 000-0000" autoComplete="tel" />
                    </Field>
                    <Field id="email" label="Email *" error={errors.email}>
                      <input id="email" name="email" type="email" value={form.email} onChange={onInput} placeholder="office@company.com" autoComplete="email" />
                    </Field>
                  </div>

                  <div className="qf-row">
                    <Field id="license_number" label="License #" error={errors.license_number}>
                      <input id="license_number" name="license_number" value={form.license_number} onChange={onInput} />
                    </Field>
                    <Field id="website" label="Website" error={errors.website}>
                      <input id="website" name="website" value={form.website} onChange={onInput} placeholder="www.company.com" autoComplete="url" />
                    </Field>
                  </div>

                  <Field id="address" label="Address" error={errors.address}>
                    <input id="address" name="address" value={form.address} onChange={onInput} autoComplete="street-address" />
                  </Field>

                  <div className="qf-row">
                    <Field id="city" label="City" error={errors.city}>
                      <input id="city" name="city" value={form.city} onChange={onInput} placeholder="Tampa" autoComplete="address-level2" />
                    </Field>
                    <Field id="zip_code" label="ZIP code" error={errors.zip_code}>
                      <input id="zip_code" name="zip_code" value={form.zip_code} onChange={onInput} inputMode="numeric" maxLength={10} autoComplete="postal-code" />
                    </Field>
                  </div>

                  <Field id="message" label="Tell us about your company" error={errors.message}>
                    <textarea id="message" name="message" rows={4} value={form.message} onChange={onInput} placeholder="Years in business, crew size, areas you cover, type of work you do…" />
                  </Field>
                </div>

                <div className="qf-nav">
                  <span />
                  <button type="submit" className="btn btn-primary" disabled={status === 'sending'}>
                    {status === 'sending' ? <><span className="qf-spinner" /> Sending…</> : <>Send registration <ArrowRight size={18} /></>}
                  </button>
                </div>
                <p className="qf-privacy"><Lock size={14} /> We only use this information to evaluate working together.</p>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
