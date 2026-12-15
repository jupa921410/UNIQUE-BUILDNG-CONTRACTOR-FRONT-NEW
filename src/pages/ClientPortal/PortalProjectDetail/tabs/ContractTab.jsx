import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, FileSignature } from 'lucide-react';
import * as portalApi from '../../../../services/portalApi';
import SignaturePad from '../../../../components/SignaturePad/SignaturePad';
import { usePortalI18n } from '../../../../i18n/portalI18n';

const escapeHtml = (value) => String(value ?? '').replace(/[&<>'"]/g, (char) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
}[char]));

const usd = (value) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD',
}).format(Number(value || 0));

function openPrintableContract(quote, project) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return false;

  const items = quote.items.map((item) => `
    <tr>
      <td>${escapeHtml(item.description)}${item.is_optional ? ' <small>(Optional)</small>' : ''}</td>
      <td class="right">${escapeHtml(item.quantity)}</td>
      ${quote.show_item_prices ? `<td class="right">${usd(item.total)}</td>` : ''}
    </tr>`).join('');
  const signature = quote.signature_data
    ? `<img class="signature" src="${quote.signature_data}" alt="Client signature">`
    : '';
  const signedAt = quote.responded_at ? new Date(quote.responded_at).toLocaleString() : '';

  printWindow.document.write(`<!doctype html>
    <html lang="en"><head><meta charset="utf-8"><title>Contract ${escapeHtml(quote.quote_number)}</title>
    <style>
      @page { margin: 18mm; } * { box-sizing: border-box; } body { color:#172033; font: 12px Arial, sans-serif; line-height:1.5; }
      header { border-bottom:3px solid #8cb63c; padding-bottom:16px; margin-bottom:22px; } h1 { margin:0 0 4px; font-size:25px; } h2 { font-size:16px; margin:28px 0 10px; }
      .muted { color:#64748b; } .meta { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin:18px 0; } .box { border:1px solid #e5e7eb; border-radius:6px; padding:12px; }
      table { width:100%; border-collapse:collapse; } th { background:#f8fafc; text-align:left; font-size:10px; text-transform:uppercase; padding:8px; } td { border-bottom:1px solid #e5e7eb; padding:9px 8px; vertical-align:top; } .right { text-align:right; }
      .total { margin-top:14px; text-align:right; font-size:15px; font-weight:800; } .contract { margin-top:22px; padding:16px; border:1px solid #e5e7eb; border-radius:6px; } .signature { display:block; max-height:75px; max-width:220px; margin-top:8px; }
      small { color:#64748b; } @media print { body { font-size:11px; } }
    </style></head><body>
      <header><h1>Contract / Proposal</h1><strong>Unique Building Contractors</strong><div class="muted">${escapeHtml(quote.quote_number)} · ${escapeHtml(project.name)}</div></header>
      <section class="meta"><div class="box"><strong>Project</strong><br>${escapeHtml(project.name)}${project.project_number ? `<br><span class="muted">#${escapeHtml(project.project_number)}</span>` : ''}</div>
      <div class="box"><strong>Status</strong><br>${escapeHtml(quote.status)}${quote.valid_until ? `<br><span class="muted">Valid until ${escapeHtml(quote.valid_until)}</span>` : ''}</div></section>
      <h2>Scope & items</h2><table><thead><tr><th>Description</th><th class="right">Qty</th>${quote.show_item_prices ? '<th class="right">Total</th>' : ''}</tr></thead><tbody>${items}</tbody></table>
      ${quote.show_item_prices ? `<p class="total">Total: ${usd(quote.accepted_total ?? quote.total)}</p>` : ''}
      ${quote.rendered_contract ? `<section class="contract">${quote.rendered_contract}</section>` : ''}
      ${quote.terms ? `<section class="contract"><strong>Terms</strong><br>${escapeHtml(quote.terms)}</section>` : ''}
      ${quote.responded_name ? `<section class="contract"><strong>Digital signature</strong><br>Signed by ${escapeHtml(quote.responded_name)}${signedAt ? ` on ${escapeHtml(signedAt)}` : ''}${signature}</section>` : ''}
    </body></html>`);
  printWindow.document.close();
  window.setTimeout(() => printWindow.print(), 250);
  return true;
}

export default function ContractTab({ project }) {
  const { t, money, date, dateTime } = usePortalI18n();
  const [proposals, setProposals] = useState(undefined); // undefined = loading
  const [quoteId, setQuoteId] = useState(null);
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState({});
  const [respondedName, setRespondedName] = useState('');
  const [agreement, setAgreement] = useState(false);
  const [signature, setSignature] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [printError, setPrintError] = useState('');

  // The original contract and every later change order; open the one waiting
  // for an answer first, otherwise the newest.
  useEffect(() => {
    portalApi.fetchProposals(project.id)
      .then((data) => {
        const list = data.data || [];
        setProposals(list);
        setQuoteId((list.find((q) => q.status === 'sent') || list[0])?.id ?? null);
      })
      .catch((err) => setError(err.message));
  }, [project.id]);

  const openProposal = (id) => {
    if (id === quoteId) return;
    setQuote(null);
    setError('');
    setRespondedName('');
    setAgreement(false);
    setSignature(null);
    setQuoteId(id);
  };

  useEffect(() => {
    if (!quoteId) return;
    portalApi.fetchProposal(project.id, quoteId)
      .then((data) => {
        setQuote(data.quote);
        const initial = {};
        data.quote.items.forEach((i) => { if (i.is_optional) initial[i.id] = Boolean(i.client_selected); });
        setSelected(initial);
      })
      .catch((err) => setError(err.message));
  }, [project.id, quoteId]);

  if (proposals === undefined && !error) return <p className="portal-empty-hint">{t('contract.loading')}</p>;
  if (error && !quote) return <p className="portal-inline-error"><AlertCircle size={15} /> {error}</p>;
  if (!proposals?.length) return <p className="portal-empty-hint">{t('contract.none')}</p>;

  const picker = proposals.length > 1 && (
    <div className="portal-proposal-picker">
      <p className="portal-subheading">{t('contract.list')}</p>
      <div>
        {proposals.map((p) => (
          <button key={p.id} type="button" className={`portal-proposal-chip ${p.id === quoteId ? 'is-active' : ''}`} onClick={() => openProposal(p.id)}>
            <strong>{p.quote_number}</strong>
            <span className={`status-${p.status}`}>{t(`contract.status.${p.status}`)}</span>
            <span>{money(p.total)}</span>
          </button>
        ))}
      </div>
    </div>
  );

  if (!quote) return <div>{picker}<p className="portal-empty-hint">{t('contract.loading')}</p></div>;

  const optionalItems = quote.items.filter((i) => i.is_optional);
  const requiredItems = quote.items.filter((i) => !i.is_optional);
  const isSigned = quote.status === 'accepted' || quote.status === 'rejected';

  const submit = async (action) => {
    if (action === 'accept' && (!respondedName.trim() || !agreement || !signature)) {
      setError(t('contract.missing'));
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const selectedIds = Object.entries(selected).filter(([, v]) => v).map(([id]) => Number(id));
      const data = await portalApi.signProposal(project.id, quote.id, {
        action,
        responded_name: respondedName,
        selected_items: selectedIds,
        signature_data: action === 'accept' ? signature : undefined,
        agreement: action === 'accept' ? 1 : undefined,
      });
      setQuote(data.quote);
      setProposals((list) => list.map((p) => (p.id === data.quote.id ? { ...p, status: data.quote.status } : p)));
    } catch (err) {
      setError(err.message || t('contract.submitFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  const downloadPdf = () => {
    setPrintError('');
    if (!openPrintableContract(quote, project)) {
      setPrintError(t('contract.printBlocked'));
    }
  };

  return (
    <div>
      {picker}
      <span className={`portal-contract-status status-${quote.status}`}>{t(`contract.status.${quote.status}`)}</span>
      <h3 className="portal-section-title">{quote.quote_number}</h3>
      {quote.valid_until && !isSigned && <p className="portal-tab-sub">{t('contract.validUntil', { date: date(quote.valid_until) })}</p>}
      <div className="portal-contract-actions">
        <button type="button" className="btn btn-secondary" onClick={downloadPdf}>
          <Download size={15} /> {t('contract.print')}
        </button>
        <span>{t('contract.printHint')}</span>
      </div>
      {printError && <p className="portal-inline-error"><AlertCircle size={15} /> {printError}</p>}

      {!!requiredItems.length && (
        <table className="portal-contract-items">
          <thead><tr><th>{t('contract.description')}</th><th>{t('contract.qty')}</th>{quote.show_item_prices && <th>{t('contract.total')}</th>}</tr></thead>
          <tbody>
            {requiredItems.map((i) => (
              <tr key={i.id}><td>{i.description}</td><td>{i.quantity}</td>{quote.show_item_prices && <td>{money(i.total)}</td>}</tr>
            ))}
          </tbody>
        </table>
      )}

      {!!optionalItems.length && (
        <>
          <p style={{ fontWeight: 700, fontSize: '0.82rem', marginBottom: '8px' }}>{t('contract.optional')}</p>
          <table className="portal-contract-items">
            <tbody>
              {optionalItems.map((i) => (
                <tr key={i.id}>
                  <td style={{ width: 30 }}>
                    <input
                      type="checkbox"
                      disabled={isSigned}
                      checked={Boolean(selected[i.id])}
                      onChange={(e) => setSelected({ ...selected, [i.id]: e.target.checked })}
                    />
                  </td>
                  <td>{i.description}</td>
                  {quote.show_item_prices && <td>{money(i.total)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {quote.show_item_prices && (
        <p style={{ textAlign: 'right', fontWeight: 800, marginBottom: 20 }}>
          {t('contract.totalLine', { amount: money(quote.accepted_total ?? quote.total) })}
        </p>
      )}

      {quote.rendered_contract && (
        <div className="portal-contract-body" dangerouslySetInnerHTML={{ __html: quote.rendered_contract }} />
      )}

      {isSigned ? (
        <p className="portal-inline-success">
          <CheckCircle2 size={15} />
          {t('contract.signedBy', { status: t(`contract.status.${quote.status}`), name: quote.responded_name, date: dateTime(quote.responded_at) })}
        </p>
      ) : (
        <div className="portal-sign-block">
          <label>{t('common.typeLegalName')}</label>
          <input type="text" value={respondedName} onChange={(e) => setRespondedName(e.target.value)} placeholder={t('common.fullName')} />

          <label>{t('common.signature')}</label>
          <SignaturePad key={quote.id} onChange={setSignature} />

          <label className="portal-agreement-check">
            <input type="checkbox" checked={agreement} onChange={(e) => setAgreement(e.target.checked)} />
            {t('contract.agree')}
          </label>

          {error && <p className="portal-inline-error"><AlertCircle size={15} /> {error}</p>}

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" disabled={submitting} onClick={() => submit('accept')}>
              <FileSignature size={15} /> {submitting ? t('common.submitting') : t('contract.accept')}
            </button>
            <button className="btn btn-secondary" disabled={submitting} onClick={() => submit('reject')}>{t('common.decline')}</button>
          </div>
        </div>
      )}
    </div>
  );
}
