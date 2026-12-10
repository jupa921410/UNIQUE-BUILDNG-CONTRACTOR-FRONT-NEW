import { useState } from 'react';
import { AlertCircle, CheckCircle2, Download, ShieldCheck, Send } from 'lucide-react';
import * as portalApi from '../../../../services/portalApi';
import { usePortalI18n } from '../../../../i18n/portalI18n';

export default function WarrantyTab({ project }) {
  const { t, date, dateTime } = usePortalI18n();
  const [form, setForm] = useState({ location: '', description: '' });
  // Requests sent in this visit are shown right away; the rest come from the API.
  const [sent, setSent] = useState([]);
  const claims = [...sent, ...(project.warranty_claims || [])];
  const [status, setStatus] = useState({ type: null, text: '' });
  const [sending, setSending] = useState(false);
  const docs = (project.documents || []).filter((d) => d.category === 'warranty');
  const completed = project.status === 'completed';
  const expired = project.warranty_until && new Date(`${project.warranty_until}T23:59:59`) < new Date();

  const submit = async (e) => {
    e.preventDefault();
    setSending(true);
    setStatus({ type: null, text: '' });
    try {
      await portalApi.sendWarrantyRequest(project.id, form);
      setSent((prev) => [{ id: `new-${prev.length}`, ...form, status: 'open', created_at: new Date().toISOString() }, ...prev]);
      setForm({ location: '', description: '' });
      setStatus({ type: 'ok', text: t('warranty.sent') });
    } catch (err) {
      setStatus({ type: 'error', text: err.message || t('warranty.failed') });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="portal-warranty">
      <h3 className="portal-section-title">{t('warranty.title')}</h3>
      <p className={`portal-warranty-status ${expired ? 'is-expired' : ''}`}>
        <ShieldCheck size={18} />
        {project.warranty_until
          ? t(expired ? 'warranty.expired' : 'warranty.until', { date: date(project.warranty_until, { month: 'long', day: 'numeric', year: 'numeric' }) })
          : t('warranty.noDate')}
      </p>

      <h4 className="portal-subheading">{t('warranty.docs')}</h4>
      {!docs.length ? (
        <p className="portal-empty-hint">{t('warranty.noDocs')}</p>
      ) : (
        <ul className="portal-file-list">
          {docs.map((doc) => (
            <li key={doc.id} className="portal-file-item">
              <span className="portal-file-icon">{doc.extension || 'file'}</span>
              <div><p className="portal-file-name">{doc.title || doc.original_name}</p></div>
              <div className="portal-file-actions">
                <button type="button" onClick={() => portalApi.downloadDocument(doc).catch(() => {})}>
                  <Download size={13} /> {t('files.download')}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {claims.length > 0 && (
        <>
          <h4 className="portal-subheading">{t('warranty.mine')}</h4>
          <ul className="portal-warranty-claims">
            {claims.map((c) => (
              <li key={c.id}>
                <div className="portal-warranty-claim-head">
                  <span className={`portal-warranty-claim-status status-${c.status}`}>{t(`warranty.st.${c.status}`)}</span>
                  {c.location && <strong>{c.location}</strong>}
                  <small>{t('warranty.sentOn', { date: date(c.created_at) })}</small>
                </div>
                <p>{c.description}</p>
                {c.scheduled_at && c.status === 'scheduled' && <p className="portal-warranty-claim-visit">{t('warranty.visit', { date: dateTime(c.scheduled_at) })}</p>}
                {c.resolution && <p className="portal-warranty-claim-resolution">{c.resolution}</p>}
              </li>
            ))}
          </ul>
        </>
      )}

      <h4 className="portal-subheading">{t('warranty.report')}</h4>
      {!completed ? (
        <p className="portal-empty-hint">{t('warranty.notYet')}</p>
      ) : (
        <form className="portal-warranty-form" onSubmit={submit}>
          <p className="portal-tab-sub">{t('warranty.reportSub')}</p>
          <label>
            {t('warranty.location')}
            <input value={form.location} maxLength={150} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </label>
          <label>
            {t('warranty.description')}
            <textarea required rows={4} maxLength={4000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </label>
          {status.type && (
            <p className={status.type === 'ok' ? 'portal-inline-success' : 'portal-inline-error'}>
              {status.type === 'ok' ? <CheckCircle2 size={15} /> : <AlertCircle size={15} />} {status.text}
            </p>
          )}
          <button type="submit" className="btn btn-primary" disabled={sending || !form.description.trim()}>
            <Send size={15} /> {sending ? t('common.submitting') : t('warranty.send')}
          </button>
        </form>
      )}
    </div>
  );
}
