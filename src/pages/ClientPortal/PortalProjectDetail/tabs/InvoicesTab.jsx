import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ExternalLink } from 'lucide-react';
import * as portalApi from '../../../../services/portalApi';
import { usePortalI18n } from '../../../../i18n/portalI18n';
import InvoiceList from '../../PortalInvoices/InvoiceList';

function PaymentSummary({ financials }) {
  const { t, money, date } = usePortalI18n();
  if (!financials) return null;
  const next = financials.next_payment;
  const paidPct = financials.contract_total > 0 ? Math.min(100, Math.round((financials.paid / financials.contract_total) * 100)) : null;

  return (
    <section className="portal-pay-summary">
      <h3 className="portal-section-title">{t('pay.title')}</h3>
      <div className="portal-pay-grid">
        {financials.contract_total > 0 && <div><span>{t('pay.contract')}</span><strong>{money(financials.contract_total)}</strong></div>}
        <div><span>{t('pay.invoiced')}</span><strong>{money(financials.invoiced)}</strong></div>
        <div><span>{t('pay.paid')}</span><strong>{money(financials.paid)}</strong></div>
        <div className={financials.balance_due > 0 ? 'is-due' : ''}><span>{t('pay.balance')}</span><strong>{money(financials.balance_due)}</strong></div>
      </div>
      {paidPct !== null && (
        <div className="portal-progress-bar" aria-label={`${paidPct}%`}><div className="portal-progress-fill" style={{ width: `${paidPct}%` }} /></div>
      )}
      {next ? (
        <p className={`portal-pay-next ${next.is_overdue ? 'is-overdue' : ''}`}>
          <span>
            {t('pay.next', { amount: money(next.amount), ref: next.invoice_number })}
            {next.due_date ? t('pay.nextDue', { date: date(next.due_date) }) : ''}
            {next.is_overdue ? ` · ${t('inv.overdue')}` : ''}
          </span>
          {next.public_url && (
            <a href={next.public_url} target="_blank" rel="noreferrer" className="btn btn-primary">
              {t('pay.payNow')} <ExternalLink size={14} />
            </a>
          )}
        </p>
      ) : financials.invoiced > 0 && (
        <p className="portal-inline-success"><CheckCircle2 size={15} /> {t('pay.allPaid')}</p>
      )}
      {!!financials.payment_schedule?.length && (
        <div className="portal-pay-schedule">
          <h4 className="portal-subheading">{t('pay.schedule')}</h4>
          <p className="portal-tab-sub">{t('pay.scheduleSub')}</p>
          <ol>
            {financials.payment_schedule.map((m) => (
              <li key={m.id} className={`is-${m.status}`}>
                <span className="portal-pay-schedule-name">
                  {m.name}
                  {m.percent ? <small>{t('pay.ofContract', { pct: m.percent })}</small> : null}
                  {m.due_date ? <small>{date(m.due_date)}</small> : null}
                </span>
                <strong>{money(m.amount)}</strong>
                <span className={`portal-pay-schedule-status status-${m.status}`}>{t(`pay.sched.${m.status}`)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}

export default function InvoicesTab({ project }) {
  const { t } = usePortalI18n();
  const [invoices, setInvoices] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    portalApi.fetchInvoices(project.id)
      .then((data) => { if (!cancelled) setInvoices(data.data || []); })
      .catch((err) => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, [project.id]);

  return (
    <div>
      <PaymentSummary financials={project.financials} />
      {!invoices && !error && <p className="portal-empty-hint">{t('inv.loading')}</p>}
      {error && <p className="portal-inline-error"><AlertCircle size={15} /> {error}</p>}
      {invoices && (
        <>
          <h3 className="portal-section-title">{t('inv.projectTitle')}</h3>
          <InvoiceList invoices={invoices} />
        </>
      )}
    </div>
  );
}
