import { useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import * as portalApi from '../../../services/portalApi';
import SEO from '../../../components/SEO/SEO';
import InvoiceList from './InvoiceList';
import { usePortalI18n } from '../../../i18n/portalI18n';

export default function PortalInvoices() {
  const { t } = usePortalI18n();
  const [invoices, setInvoices] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    portalApi.fetchInvoices()
      .then((data) => { if (!cancelled) setInvoices(data.data || []); })
      .catch((err) => { if (!cancelled) setError(err.message); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="portal-dashboard">
      <SEO title={t('inv.seo')} description="Your Unique Building Contractors invoices." noindex />
      <h1>{t('inv.title')}</h1>
      <p className="portal-dashboard-sub">{t('inv.sub')}</p>
      {error && <p className="portal-dashboard-error"><AlertCircle size={15} /> {error}</p>}
      {!invoices && !error && <div className="portal-dashboard-loading">{t('inv.loading')}</div>}
      {invoices && <InvoiceList invoices={invoices} showProject />}
    </div>
  );
}
