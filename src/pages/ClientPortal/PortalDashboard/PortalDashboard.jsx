import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, AlertCircle, CheckCircle2, FileSignature, Palette, ClipboardCheck, Receipt, MessageCircle, Wallet } from 'lucide-react';
import * as portalApi from '../../../services/portalApi';
import { usePortalAuth } from '../../../context/PortalAuthContext';
import { usePortalI18n } from '../../../i18n/portalI18n';
import SEO from '../../../components/SEO/SEO';
import './PortalDashboard.css';

const ICONS = {
  proposal: FileSignature, selection: Palette, walkthrough: ClipboardCheck, invoice: Receipt, messages: MessageCircle,
};

function actionText(item, t, money, date) {
  switch (item.type) {
    case 'proposal': return t('actions.proposal', { ref: item.reference });
    case 'selection': return t('actions.selection', { ref: item.reference });
    case 'walkthrough': return t('actions.walkthrough');
    case 'invoice': return `${t('actions.invoice', { ref: item.reference, amount: money(item.amount) })}${item.due_date ? ` · ${t('actions.invoiceDue', { date: date(item.due_date) })}` : ''}`;
    case 'messages': return t('actions.messages', { count: item.count });
    default: return item.type;
  }
}

function ActionItems({ items }) {
  const { t, money, date } = usePortalI18n();
  if (!items) return null;

  return (
    <section className="portal-action-items" aria-labelledby="portal-actions-title">
      <h2 id="portal-actions-title">{t('actions.title')}</h2>
      {!items.length ? (
        <p className="portal-action-none"><CheckCircle2 size={16} /> {t('actions.none')}</p>
      ) : (
        <ul>
          {items.map((item) => {
            const Icon = ICONS[item.type] || AlertCircle;
            return (
              <li key={`${item.type}-${item.project_id}-${item.id ?? 'x'}`} className={item.is_overdue ? 'is-overdue' : ''}>
                <span className="portal-action-icon"><Icon size={17} /></span>
                <div className="portal-action-text">
                  <p>{actionText(item, t, money, date)}</p>
                  <span>{item.project_name}{item.is_overdue ? ` · ${t('actions.overdue')}` : ''}</span>
                </div>
                <Link to={`/portal/projects/${item.project_id}?tab=${item.tab}`} className="portal-action-open">
                  {t('actions.open')} <ArrowRight size={14} />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default function PortalDashboard() {
  const { client } = usePortalAuth();
  const { t, money } = usePortalI18n();
  const [projects, setProjects] = useState(null);
  const [actions, setActions] = useState(null);
  const [balance, setBalance] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    portalApi.fetchProjects()
      .then((data) => { if (!cancelled) setProjects(data.data || []); })
      .catch((err) => { if (!cancelled) setError(err.message); });
    portalApi.fetchActionItems()
      .then((data) => { if (!cancelled) setActions(data.data || []); })
      .catch(() => { if (!cancelled) setActions([]); });
    portalApi.fetchMe()
      .then((data) => { if (!cancelled) setBalance(Number(data.summary?.balance_due || 0)); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="portal-dashboard">
      <SEO title={t('dash.seo')} description="Your Unique Building Contractors projects." noindex />
      <h1>{t('dash.welcome')}{client?.first_name ? `, ${client.first_name}` : ''}</h1>
      <p className="portal-dashboard-sub">{t('dash.sub')}</p>

      {error && <p className="portal-dashboard-error"><AlertCircle size={15} /> {error}</p>}

      <ActionItems items={actions} />

      {balance > 0 && (
        <Link to="/portal/invoices" className="portal-balance-card">
          <Wallet size={20} />
          <span>{t('dash.balance')}</span>
          <strong>{money(balance)}</strong>
          <span className="portal-balance-link">{t('dash.viewInvoices')} <ArrowRight size={14} /></span>
        </Link>
      )}

      {!projects && !error && <div className="portal-dashboard-loading">{t('dash.loading')}</div>}

      {projects && !projects.length && (
        <div className="portal-empty-state">
          <Building2 size={28} />
          <p>{t('dash.empty')}</p>
        </div>
      )}

      <div className="portal-project-grid">
        {projects?.map((p) => (
          <Link to={`/portal/projects/${p.id}`} key={p.id} className="portal-project-card">
            <div className="portal-project-card-top">
              <span className={`portal-status-pill status-${p.status}`}>{t(`status.${p.status}`)}</span>
              {p.project_number && <span className="portal-project-number">#{p.project_number}</span>}
            </div>
            <h2>{p.name}</h2>
            {(p.city || p.state) && <p className="portal-project-location">{[p.address, p.city, p.state].filter(Boolean).join(', ')}</p>}

            <div className="portal-progress-bar">
              <div className="portal-progress-fill" style={{ width: `${p.progress_percent || 0}%` }} />
            </div>
            <p className="portal-progress-label">{t('dash.progress', { percent: p.progress_percent || 0, done: p.tasks_summary?.completed || 0, total: p.tasks_summary?.total || 0 })}</p>

            <span className="portal-project-cta">{t('dash.viewProject')} <ArrowRight size={14} /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
