import { useMemo, useState } from 'react';
import { usePortalI18n } from '../../../../i18n/portalI18n';
import { Lightbox } from './PortalPhotos';

/** Every shared photo (task photos + progress report photos), newest first, grouped by month. */
export default function GalleryTab({ project }) {
  const { t, date } = usePortalI18n();
  const [openPhoto, setOpenPhoto] = useState(null);

  const groups = useMemo(() => {
    const photos = [
      ...(project.tasks || []).flatMap((task) => (task.photos || []).map((ph) => ({
        ...ph, key: `t${ph.id}`, at: ph.created_at, label: task.name,
      }))),
      ...(project.progress_updates || []).flatMap((u) => (u.images || []).map((img) => ({
        ...img, key: `p${img.id}`, at: u.recorded_at, label: u.title,
      }))),
    ].sort((a, b) => new Date(b.at || 0) - new Date(a.at || 0));

    const byMonth = new Map();
    photos.forEach((ph) => {
      const label = ph.at ? date(ph.at, { month: 'long', year: 'numeric' }) : '—';
      const month = label.charAt(0).toUpperCase() + label.slice(1);
      if (!byMonth.has(month)) byMonth.set(month, []);
      byMonth.get(month).push(ph);
    });
    return [...byMonth.entries()];
  }, [project, date]);

  return (
    <div>
      <Lightbox photo={openPhoto} onClose={() => setOpenPhoto(null)} />
      <h3 className="portal-section-title">{t('gallery.title')}</h3>
      <p className="portal-tab-sub">{t('gallery.sub')}</p>
      {!groups.length && <p className="portal-empty-hint">{t('gallery.empty')}</p>}
      {groups.map(([month, photos]) => (
        <section key={month} className="portal-gallery-month">
          <h4>{month}</h4>
          <div className="portal-gallery-grid">
            {photos.map((ph) => (
              <button key={ph.key} type="button" className="portal-gallery-item" onClick={() => setOpenPhoto({ ...ph, caption: ph.caption || ph.label })}>
                <img src={ph.url} alt={ph.caption || ph.label || ''} loading="lazy" decoding="async" />
                <span>{ph.caption || ph.label}</span>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
