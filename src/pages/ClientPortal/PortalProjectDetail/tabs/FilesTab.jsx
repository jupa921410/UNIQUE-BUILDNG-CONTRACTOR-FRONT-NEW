import { useRef, useState } from 'react';
import { UploadCloud, AlertCircle, CheckCircle2, Trash2 } from 'lucide-react';
import * as portalApi from '../../../../services/portalApi';
import { usePortalI18n } from '../../../../i18n/portalI18n';

const fmtSize = (bytes) => {
  if (!bytes) return '0 KB';
  const units = ['B', 'KB', 'MB', 'GB'];
  const unit = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** unit).toFixed(unit ? 1 : 0)} ${units[unit]}`;
};

export default function FilesTab({ project, onChanged }) {
  const { t, date } = usePortalI18n();
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);

  const upload = async (fileList) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setStatus('uploading');
    setError('');
    try {
      await portalApi.uploadDocuments(project.id, files);
      setStatus('done');
      await onChanged();
      setTimeout(() => setStatus(null), 2500);
    } catch (err) {
      setStatus('error');
      setError(err.message || t('files.uploadFailed'));
    }
  };

  const remove = async (doc) => {
    if (!confirm(t('files.confirmDelete', { name: doc.title || doc.original_name }))) return;
    try {
      await portalApi.deleteDocument(doc.id);
      await onChanged();
    } catch (err) {
      setError(err.message || t('files.deleteFailed'));
    }
  };

  const download = async (doc) => {
    setDownloadingId(doc.id);
    setError('');
    try {
      await portalApi.downloadDocument(doc);
    } catch (err) {
      setError(err.message || t('files.downloadFailed'));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div>
      <h3 className="portal-section-title">{t('files.title')}</h3>
      <p style={{ color: 'var(--text-light)', fontSize: '0.85rem', marginTop: '-6px', marginBottom: '18px' }}>
        {t('files.sub')}
      </p>

      <div
        className={`portal-dropzone ${dragOver ? 'is-dragover' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); upload(e.dataTransfer.files); }}
      >
        <UploadCloud size={26} />
        <p style={{ margin: '8px 0 0', fontWeight: 700, fontSize: '0.86rem' }}>{t('files.drop')}</p>
        <p className="portal-dropzone-files">{t('files.types')}</p>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".pdf,.jpg,.jpeg,.png,.webp,.heic,.doc,.docx"
          onChange={(e) => upload(e.target.files)}
        />
      </div>

      {status === 'uploading' && <p className="portal-inline-success"><CheckCircle2 size={15} /> {t('files.uploading')}</p>}
      {status === 'done' && <p className="portal-inline-success"><CheckCircle2 size={15} /> {t('files.uploaded')}</p>}
      {status === 'error' && <p className="portal-inline-error"><AlertCircle size={15} /> {error}</p>}

      {!project.documents?.length ? (
        <p className="portal-empty-hint">{t('files.empty')}</p>
      ) : (
        <ul className="portal-file-list">
          {project.documents.map((doc) => (
            <li key={doc.id} className="portal-file-item">
              <span className="portal-file-icon">{doc.extension || 'file'}</span>
              <div>
                <p className="portal-file-name">{doc.title || doc.original_name}</p>
                <p className="portal-file-meta">{fmtSize(doc.size)} · {date(doc.created_at)}</p>
              </div>
              <div className="portal-file-actions">
                <button type="button" onClick={() => download(doc)} disabled={downloadingId === doc.id}>
                  {downloadingId === doc.id ? t('files.downloading') : t('files.download')}
                </button>
                {doc.uploaded_by_client_id && <button onClick={() => remove(doc)}><Trash2 size={13} /></button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
