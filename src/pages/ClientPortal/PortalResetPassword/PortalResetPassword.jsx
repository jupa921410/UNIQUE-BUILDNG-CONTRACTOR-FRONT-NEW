import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { KeyRound, AlertCircle } from 'lucide-react';
import { usePortalAuth } from '../../../context/PortalAuthContext';
import SEO from '../../../components/SEO/SEO';
import BrandLogo from '../../../components/BrandLogo/BrandLogo';
import { LanguageSwitch, usePortalI18n } from '../../../i18n/portalI18n';
import '../PortalLogin/PortalAuth.css';

export default function PortalResetPassword() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const { completePasswordSetup } = usePortalAuth();
  const { t } = usePortalI18n();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', password_confirmation: '' });
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  const email = searchParams.get('email') || '';

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setStatus('error');
      setError(t('reset.missingEmail'));
      return;
    }
    setStatus('sending');
    setError('');
    try {
      await completePasswordSetup({ token, email, ...form });
      navigate('/portal', { replace: true });
    } catch (err) {
      setStatus('error');
      setError(err.message || t('reset.error'));
    }
  };

  return (
    <div className="portal-auth-page">
      <SEO title="Set Your Password" description="Set your Unique Building Contractors client portal password." noindex />
      <div className="portal-auth-card">
        <LanguageSwitch className="portal-auth-lang" />
        <div className="portal-auth-brand"><BrandLogo /></div>
        <h1>{t('reset.title')}</h1>
        <p className="portal-auth-sub">{t('reset.sub')}{email ? t('reset.for', { email }) : ''}.</p>

        <form onSubmit={handleSubmit} className="portal-auth-form">
          <label>
            {t('reset.new')}
            <input type="password" name="password" required minLength={8} value={form.password} onChange={handleChange} autoComplete="new-password" />
          </label>
          <label>
            {t('reset.confirm')}
            <input type="password" name="password_confirmation" required minLength={8} value={form.password_confirmation} onChange={handleChange} autoComplete="new-password" />
          </label>

          {status === 'error' && <p className="portal-auth-error"><AlertCircle size={15} /> {error}</p>}

          <button type="submit" className="btn btn-primary portal-auth-submit" disabled={status === 'sending'}>
            <KeyRound size={16} />
            {status === 'sending' ? t('common.saving') : t('reset.submit')}
          </button>
        </form>

        <Link to="/portal/login" className="portal-auth-link">{t('common.backToLogin')}</Link>
      </div>
    </div>
  );
}
