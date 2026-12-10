import { useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, Save } from 'lucide-react';
import * as portalApi from '../../../services/portalApi';
import { usePortalAuth } from '../../../context/PortalAuthContext';
import { usePortalI18n } from '../../../i18n/portalI18n';
import SEO from '../../../components/SEO/SEO';
import './PortalProfile.css';

const CONTACT_FIELDS = [
  ['first_name', 'profile.firstName', 'given-name'],
  ['last_name', 'profile.lastName', 'family-name'],
  ['company_name', 'profile.company', 'organization'],
  ['phone', 'profile.phone', 'tel'],
  ['phone_secondary', 'profile.phone2', 'tel'],
  ['address', 'profile.address', 'street-address'],
  ['city', 'profile.city', 'address-level2'],
  ['state', 'profile.state', 'address-level1'],
  ['zip_code', 'profile.zip', 'postal-code'],
];

const firstError = (err) => {
  const errors = err?.errors ? Object.values(err.errors).flat() : [];
  return errors[0] || err?.message;
};

function StatusMessage({ state }) {
  if (!state.type) return null;
  return (
    <p className={state.type === 'ok' ? 'portal-inline-success' : 'portal-inline-error'} role={state.type === 'ok' ? 'status' : 'alert'}>
      {state.type === 'ok' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />} {state.text}
    </p>
  );
}

export default function PortalProfile() {
  const { client, refresh } = usePortalAuth();
  const { t, lang, setLang } = usePortalI18n();
  const [form, setForm] = useState(() => Object.fromEntries(CONTACT_FIELDS.map(([key]) => [key, client?.[key] || ''])));
  const [notify, setNotify] = useState(client?.portal_notifications ?? true);
  const [status, setStatus] = useState({ type: null, text: '' });
  const [saving, setSaving] = useState(false);
  const [pw, setPw] = useState({ current_password: '', new_password: '', new_password_confirmation: '' });
  const [pwStatus, setPwStatus] = useState({ type: null, text: '' });
  const [pwSaving, setPwSaving] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: null, text: '' });
    try {
      await portalApi.updateProfile({ ...form, portal_notifications: notify, preferred_locale: lang });
      await refresh();
      setStatus({ type: 'ok', text: t('profile.saved') });
    } catch (err) {
      setStatus({ type: 'error', text: firstError(err) });
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pw.new_password !== pw.new_password_confirmation) {
      setPwStatus({ type: 'error', text: t('profile.passwordMismatch') });
      return;
    }
    setPwSaving(true);
    setPwStatus({ type: null, text: '' });
    try {
      await portalApi.updateProfile(pw);
      setPw({ current_password: '', new_password: '', new_password_confirmation: '' });
      setPwStatus({ type: 'ok', text: t('profile.passwordSaved') });
    } catch (err) {
      setPwStatus({ type: 'error', text: firstError(err) });
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="portal-dashboard portal-profile">
      <SEO title={t('profile.seo')} description="Client portal profile." noindex />
      <h1>{t('profile.title')}</h1>
      <p className="portal-dashboard-sub">{t('profile.sub')}</p>

      <form className="portal-profile-card" onSubmit={saveProfile}>
        <h2>{t('profile.contact')}</h2>
        <p className="portal-profile-email">{client?.email} · <span>{t('profile.emailNote')}</span></p>
        <div className="portal-profile-grid">
          {CONTACT_FIELDS.map(([key, label, autoComplete]) => (
            <label key={key} className={key === 'address' ? 'is-wide' : ''}>
              {t(label)}
              <input value={form[key]} autoComplete={autoComplete} maxLength={key === 'address' ? 255 : 150}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </label>
          ))}
        </div>

        <h2>{t('profile.prefs')}</h2>
        <label className="portal-profile-check">
          <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
          {t('profile.notify')}
        </label>
        <label className="portal-profile-lang">
          {t('lang.label')}
          <select value={lang} onChange={(e) => setLang(e.target.value)}>
            <option value="en">English</option>
            <option value="es">Español</option>
          </select>
        </label>

        <StatusMessage state={status} />
        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={15} /> {saving ? t('common.saving') : t('common.save')}
        </button>
      </form>

      <form className="portal-profile-card" onSubmit={savePassword}>
        <h2>{t('profile.password')}</h2>
        <div className="portal-profile-grid">
          <label className="is-wide">
            {t('profile.current')}
            <input type="password" required autoComplete="current-password" value={pw.current_password}
              onChange={(e) => setPw({ ...pw, current_password: e.target.value })} />
          </label>
          <label>
            {t('profile.newPassword')}
            <input type="password" required minLength={8} autoComplete="new-password" value={pw.new_password}
              onChange={(e) => setPw({ ...pw, new_password: e.target.value })} />
          </label>
          <label>
            {t('profile.confirmPassword')}
            <input type="password" required minLength={8} autoComplete="new-password" value={pw.new_password_confirmation}
              onChange={(e) => setPw({ ...pw, new_password_confirmation: e.target.value })} />
          </label>
        </div>
        <StatusMessage state={pwStatus} />
        <button type="submit" className="btn btn-secondary" disabled={pwSaving}>
          <KeyRound size={15} /> {pwSaving ? t('common.saving') : t('profile.changePassword')}
        </button>
      </form>
    </div>
  );
}
