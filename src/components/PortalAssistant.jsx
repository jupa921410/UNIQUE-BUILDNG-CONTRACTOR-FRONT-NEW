import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './PortalAssistant.css';

const human = (value) => String(value).replaceAll('_', ' ').replace(/^./, (c) => c.toUpperCase());
const safeLink = (path) => typeof path === 'string' && path.startsWith('/') && !path.startsWith('//');
export default function PortalAssistant({ api, accountId, portal, lang = 'en' }) {
  const es = lang === 'es';
  const text = es ? { help: 'Ayuda', close: 'Cerrar asistente', send: 'Enviar', placeholder: '¿En qué te ayudo?', loading: 'Cargando…', working: 'Revisando tu portal…', attach: 'Adjuntar fotos o PDF', confirm: 'Confirmar', cancel: 'Cancelar', review: 'Revisa este cambio antes de aplicarlo.', newChat: 'Nueva conversación', failed: 'No se pudo completar. Intenta de nuevo.', retry: 'Reintentar', paused: 'El asistente está pausado.', complete: 'Completado', cancelled: 'Cancelado', pending: 'Pendiente', files: 'Archivos adjuntos' }
    : { help: 'Help', close: 'Close assistant', send: 'Send', placeholder: 'What can I help you do?', loading: 'Loading…', working: 'Checking your portal…', attach: 'Attach photos or PDF', confirm: 'Confirm', cancel: 'Cancel', review: 'Review this change before applying it.', newChat: 'New conversation', failed: 'Could not complete the request. Please try again.', retry: 'Try again', paused: 'The assistant is paused.', complete: 'Completed', cancelled: 'Cancelled', pending: 'Pending', files: 'Attached files' };
  const [open, setOpen] = useState(false);
  const [state, setState] = useState(null);
  const [content, setContent] = useState('');
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [resolving, setResolving] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const bottom = useRef(null);
  const input = useRef(null);
  const uploadInput = useRef(null);

  useEffect(() => {
    if (!open || !accountId) return undefined;
    let current = true;
    setError('');
    api.state().then((data) => { if (current) setState(data); }).catch((e) => { if (current) setError(e.message || text.failed); });
    input.current?.focus();
    return () => { current = false; };
  }, [open, accountId, api, version]);
  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => { if (event.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);
  useEffect(() => { if (open) bottom.current?.scrollIntoView({ block: 'nearest' }); }, [state?.messages, state?.actions, busy, open]);

  const send = async (message = content) => {
    if (busy || !state?.conversation_id || !state.enabled || (!message.trim() && files.length === 0)) return;
    setBusy(true); setError('');
    try {
      const uploads = await Promise.all(files.map((file) => api.upload(state.conversation_id, file)));
      const result = await api.send({ conversation_id: state.conversation_id, content: message.trim() || (es ? 'Ayúdame a usar estos archivos en el portal.' : 'Help me use these files in the portal.'), attachment_ids: uploads.map((item) => item.id) });
      setState((old) => ({ ...old, ...result, actions: [...(old.actions || []), ...(result.actions || [])] }));
      setContent(''); setFiles([]);
      window.dispatchEvent(new CustomEvent('portal-assistant:reply'));
    } catch (e) { setError(e.message || text.failed); } finally { setBusy(false); }
  };
  const resolve = async (action, decision) => {
    setResolving(action.id); setError('');
    try {
      const result = await api.resolve(action.id, decision);
      setState((old) => ({ ...old, actions: old.actions.map((item) => item.id === action.id ? result.action : item) }));
      window.dispatchEvent(new CustomEvent('portal-assistant:changed'));
      if (result.action.status === 'failed') setError(result.action.result?.data?.message || text.failed);
    } catch (e) { setError(e.message || text.failed); } finally { setResolving(null); }
  };
  const reset = async () => {
    if (busy) return;
    setBusy(true); setError('');
    try { setState(await api.reset()); setFiles([]); setContent(''); } catch (e) { setError(e.message || text.failed); } finally { setBusy(false); }
  };
  const prompts = portal === 'client'
    ? (es ? ['¿Qué tengo pendiente?', 'Muéstrame mis proyectos', 'Ayúdame a enviar un mensaje al equipo'] : ['What needs my attention?', 'Show my projects', 'Help me message the project team'])
    : (es ? ['¿Qué tareas tengo pendientes?', 'Ayúdame a reportar un avance', 'Muéstrame mis pagos'] : ['What tasks need my attention?', 'Help me report work progress', 'Show my payment information']);

  if (!accountId) return null;
  return <div className="portal-helper-root">
    {!open && <button type="button" className="portal-helper-trigger" onClick={() => setOpen(true)} aria-expanded={false} aria-label={text.help}><span aria-hidden="true">✦</span> {text.help}</button>}
    {open && <section role="dialog" aria-label={state?.name || text.help} className="portal-helper-panel">
      <header className="portal-helper-header"><div><strong>{state?.name || text.help}</strong><span>{es ? 'Solo tu cuenta y tus tareas' : 'Your account. Your portal tasks.'}</span></div><button type="button" onClick={() => setOpen(false)} aria-label={text.close}>×</button></header>
      <div className="portal-helper-toolbar"><button type="button" onClick={reset} disabled={busy || !state}>{text.newChat}</button><span>{es ? 'Cambios con confirmación' : 'Changes need your confirmation'}</span></div>
      <div className="portal-helper-thread" aria-live="polite" aria-busy={busy}>
        {!state && !error && <p role="status">{text.loading}</p>}
        {state && <div className="portal-helper-message assistant">{state.enabled ? state.greeting : text.paused}</div>}
        {(state?.messages || []).map((message, index) => <div key={index} className={'portal-helper-message ' + message.role}>{message.content}</div>)}
        {(state?.actions || []).map((action) => {
          const pending = action.status === 'pending' && new Date(action.expires_at) > new Date();
          const values = Object.entries({ ...action.arguments, ...(action.arguments?.data || {}) }).filter(([key]) => !['data', 'attachment_ids'].includes(key));
          return <article key={action.id} className="portal-helper-action"><strong>{human(action.tool_name)}</strong><p>{pending ? text.review : action.status === 'completed' ? text.complete : action.status === 'cancelled' ? text.cancelled : human(action.status === 'pending' ? 'expired' : action.status)}</p>
            {values.length > 0 && <dl>{values.map(([key, value]) => <div key={key}><dt>{human(key)}</dt><dd>{typeof value === 'object' ? JSON.stringify(value) : String(value)}</dd></div>)}</dl>}
            {action.arguments?.attachment_ids?.length > 0 && <p>{text.files}: {action.arguments.attachment_ids.length}</p>}
            {pending && <div className="portal-helper-action-buttons"><button type="button" onClick={() => resolve(action, 'confirm')} disabled={resolving !== null || busy}>{resolving === action.id ? text.loading : text.confirm}</button><button type="button" onClick={() => resolve(action, 'cancel')} disabled={resolving !== null || busy}>{text.cancel}</button></div>}
          </article>;
        })}
        {busy && <p role="status" className="portal-helper-working">{text.working}</p>}
        {error && <div role="alert" className="portal-helper-error">{error}{!state && <button type="button" onClick={() => setVersion((value) => value + 1)}>{text.retry}</button>}</div>}
        {state?.enabled && !state.messages?.length && <div className="portal-helper-prompts">{prompts.map((prompt) => <button type="button" key={prompt} onClick={() => send(prompt)} disabled={busy}>{prompt}</button>)}</div>}
        <div ref={bottom} />
      </div>
      {state?.links?.length > 0 && <nav className="portal-helper-links" aria-label={es ? 'Secciones del portal' : 'Portal sections'}>{state.links.filter((link) => safeLink(link.path)).map((link) => <Link key={link.path} to={link.path} onClick={() => setOpen(false)}>{link.label}</Link>)}</nav>}
      <form className="portal-helper-form" onSubmit={(event) => { event.preventDefault(); send(); }}>
        {files.length > 0 && <div className="portal-helper-files">{files.map((file, index) => <span key={index}>{file.name}<button type="button" aria-label={(es ? 'Quitar ' : 'Remove ') + file.name} onClick={() => setFiles((old) => old.filter((_, i) => i !== index))}>×</button></span>)}</div>}
        <label className="portal-helper-sr" htmlFor={'portal-helper-input-' + portal}>{text.placeholder}</label><textarea id={'portal-helper-input-' + portal} ref={input} value={content} onChange={(event) => setContent(event.target.value)} placeholder={text.placeholder} rows={2} maxLength={5000} disabled={busy || !state?.enabled} />
        <div className="portal-helper-form-actions"><input ref={uploadInput} type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" hidden onChange={(event) => { setFiles((old) => [...old, ...Array.from(event.target.files || [])].slice(0, 6)); event.target.value = ''; }} /><button type="button" onClick={() => uploadInput.current?.click()} disabled={busy || !state?.enabled}>{text.attach}</button><button type="submit" disabled={busy || !state?.enabled || (!content.trim() && !files.length)}>{text.send}</button></div>
      </form>
    </section>}
  </div>;
}
