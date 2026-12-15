import { useEffect } from 'react';
import { X } from 'lucide-react';
import { usePortalI18n } from '../../../../i18n/portalI18n';

/** Thumbnails that open full size; the office decides which photos are shared. */
export function PhotoStrip({ photos, onOpen }) {
  const { t } = usePortalI18n();
  if (!photos?.length) return null;
  return (
    <div className="portal-photo-strip">
      {photos.map((ph) => (
        <button key={ph.id} type="button" className="portal-photo-thumb" onClick={() => onOpen(ph)} aria-label={ph.caption || t('overview.openPhoto')}>
          <img src={ph.url} alt={ph.caption || ''} loading="lazy" decoding="async" />
        </button>
      ))}
    </div>
  );
}

export function Lightbox({ photo, onClose }) {
  const { t } = usePortalI18n();
  useEffect(() => {
    if (!photo) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [photo, onClose]);
  if (!photo) return null;
  return (
    <div className="portal-lightbox" role="dialog" aria-modal="true" onClick={onClose}>
      <button type="button" className="portal-lightbox-close" onClick={onClose} aria-label={t('common.close')}><X size={22} /></button>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={photo.url} alt={photo.caption || ''} />
        {photo.caption && <figcaption>{photo.caption}</figcaption>}
      </figure>
    </div>
  );
}
