import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, AlertCircle } from 'lucide-react';
import { usePortalAuth } from '../../../context/PortalAuthContext';
import SEO from '../../../components/SEO/SEO';
import BrandLogo from '../../../components/BrandLogo/BrandLogo';
import { LanguageSwitch, usePortalI18n } from '../../../i18n/portalI18n';
import './PortalAuth.css';

export default function PortalLogin() {
  const { login } = usePortalAuth();
  const { t } = usePortalI18n();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    setError('');
    try {
      await login(form.email, form.password);
      const redirectTo = location.state?.from || '/portal';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setStatus('error');
      setError(err.message || t('login.error'));
    }
  };

  return (
    <div className="portal-auth-page">
      <SEO title={t('login.seo')} description="Log in to your Unique Building Contractors client portal." noindex />
      <div className="portal-auth-card">
        <LanguageSwitch className="portal-auth-lang" />
        <div className="portal-auth-brand"><BrandLogo /></div>
        <h1>{t('login.title')}</h1>
        <p className="portal-auth-sub">{t('login.sub')}</p>

        <form onSubmit={handleSubmit} className="portal-auth-form">
          <label>
            {t('common.email')}
            <input type="email" name="email" required value={form.email} onChange={handleChange} autoComplete="email" />
          </label>
          <label>
            {t('common.password')}
            <input type="password" name="password" required value={form.password} onChange={handleChange} autoComplete="current-password" />
          </label>

          {status === 'error' && (
            <p className="portal-auth-error"><AlertCircle size={15} /> {error}</p>
          )}

          <button type="submit" className="btn btn-primary portal-auth-submit" disabled={status === 'sending'}>
            <LogIn size={16} />
            {status === 'sending' ? t('login.sending') : t('login.submit')}
          </button>
        </form>

        <Link to="/portal/forgot-password" className="portal-auth-link">{t('login.forgot')}</Link>
        <Link to="/" className="portal-auth-back">{t('login.backSite')}</Link>
      </div>
    </div>
  );
}
