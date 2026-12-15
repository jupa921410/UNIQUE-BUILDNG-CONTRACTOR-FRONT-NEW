import { ExternalLink, FileText } from 'lucide-react';
import { usePortalI18n } from '../../../i18n/portalI18n';
import './PortalInvoices.css';

export default function InvoiceList({ invoices, showProject = false }) {
  const { t, money, date } = usePortalI18n();

  if (!invoices.length) {
    return <p className="portal-empty-hint">{t(showProject ? 'inv.emptyAccount' : 'inv.emptyProject')}</p>;
  }

  return (
    <div className="portal-invoice-list">
      {invoices.map((invoice) => (
        <article className="portal-invoice-card" key={invoice.id}>
          <div className="portal-invoice-head">
            <div>
              <p className="portal-invoice-number"><FileText size={16} /> {invoice.invoice_number}</p>
              {showProject && invoice.project && <p className="portal-invoice-project">{invoice.project.name}</p>}
            </div>
            <span className={`portal-contract-status status-${invoice.is_overdue ? 'cancelled' : invoice.status}`}>
              {invoice.is_overdue ? t('inv.overdue') : t(`inv.status.${invoice.status}`)}
            </span>
          </div>

          <div className="portal-invoice-summary">
            <span>{t('inv.issued')} <strong>{date(invoice.issue_date)}</strong></span>
            <span>{t('inv.due')} <strong>{date(invoice.due_date)}</strong></span>
            <span>{t('inv.total')} <strong>{money(invoice.total)}</strong></span>
            <span>{t('inv.balance')} <strong>{money(invoice.balance_due)}</strong></span>
          </div>

          {!!invoice.items?.length && (
            <ul className="portal-invoice-items">
              {invoice.items.map((item) => (
                <li key={item.id}><span>{item.description}</span><strong>{money(item.total)}</strong></li>
              ))}
            </ul>
          )}

          {!!invoice.payments?.length && (
            <div className="portal-invoice-payments">
              <p>{t('inv.payments')}</p>
              <ul>
                {invoice.payments.map((p, i) => (
                  <li key={`${p.paid_at}-${i}`}><span>{date(p.paid_at)}{p.method ? ` · ${p.method}` : ''}</span><strong>{money(p.amount)}</strong></li>
                ))}
              </ul>
            </div>
          )}

          {invoice.notes && <p className="portal-invoice-notes">{invoice.notes}</p>}
          <a className="portal-invoice-open" href={invoice.public_url} target="_blank" rel="noreferrer">
            {t(invoice.is_paid || invoice.balance_due <= 0 ? 'inv.openPaid' : 'inv.open')} <ExternalLink size={14} />
          </a>
        </article>
      ))}
    </div>
  );
}
