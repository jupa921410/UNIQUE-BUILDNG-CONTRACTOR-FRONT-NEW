import { useState } from 'react';
import { MapPin, User, Calendar, TrendingUp } from 'lucide-react';
import { usePortalI18n } from '../../../../i18n/portalI18n';
import { Lightbox, PhotoStrip } from './PortalPhotos';

export default function OverviewTab({ project }) {
  const { t, date } = usePortalI18n();
  const [openPhoto, setOpenPhoto] = useState(null);
  const fmtDate = (d) => (d ? date(d, { month: 'short', day: 'numeric', year: 'numeric' }) : '—');

  return (
    <div className="portal-overview">
      <Lightbox photo={openPhoto} onClose={() => setOpenPhoto(null)} />
      <div className="portal-overview-grid">
        <div className="portal-overview-stat">
          <TrendingUp size={18} />
          <div>
            <p className="portal-overview-stat-value">{project.progress_percent || 0}%</p>
            <p className="portal-overview-stat-label">{t('overview.complete')}</p>
          </div>
        </div>
        <div className="portal-overview-stat">
          <Calendar size={18} />
          <div>
            <p className="portal-overview-stat-value">{fmtDate(project.estimated_completion)}</p>
            <p className="portal-overview-stat-label">{t('overview.estCompletion')}</p>
          </div>
        </div>
        {project.vendor && (
          <div className="portal-overview-stat">
            <User size={18} />
            <div>
              <p className="portal-overview-stat-value">{project.vendor.name}</p>
              <p className="portal-overview-stat-label">{t('overview.contact')}</p>
            </div>
          </div>
        )}
        {(project.address || project.city) && (
          <div className="portal-overview-stat">
            <MapPin size={18} />
            <div>
              <p className="portal-overview-stat-value">{[project.address, project.city, project.state].filter(Boolean).join(', ')}</p>
              <p className="portal-overview-stat-label">{t('overview.jobSite')}</p>
            </div>
          </div>
        )}
      </div>

      {project.description && (
        <>
          <h3 className="portal-section-title">{t('overview.about')}</h3>
          <p className="portal-overview-description">{project.description}</p>
        </>
      )}

      <h3 className="portal-section-title">{t('overview.tasks')}</h3>
      {!project.tasks?.length ? (
        <p className="portal-empty-hint">{t('overview.noTasks')}</p>
      ) : (
        <ul className="portal-task-list">
          {project.tasks.map((task) => (
            <li key={task.id} className={`portal-task-item status-${task.status}`}>
              <span className="portal-task-dot" />
              <div className="portal-task-body">
                <p className="portal-task-name">{task.name}</p>
                {task.service && <p className="portal-task-service">{task.service}</p>}
                <PhotoStrip photos={task.photos} onOpen={setOpenPhoto} />
              </div>
              <span className="portal-task-status">{t(`status.${task.status}`)}</span>
            </li>
          ))}
        </ul>
      )}

      {!!project.progress_updates?.length && (
        <>
          <h3 className="portal-section-title">{t('overview.recent')}</h3>
          <div className="portal-progress-list">
            {project.progress_updates.map((u) => (
              <article key={u.id} className="portal-progress-entry">
                <div className="portal-progress-entry-head">
                  <p className="portal-progress-feed-title">{u.title}</p>
                  <p className="portal-progress-feed-date">
                    {fmtDate(u.recorded_at)}{u.job_name ? ` · ${u.job_name}` : ''}{u.progress_percent != null ? ` · ${u.progress_percent}%` : ''}
                  </p>
                </div>
                {u.description && <p className="portal-progress-entry-text">{u.description}</p>}
                <PhotoStrip photos={u.images} onOpen={setOpenPhoto} />
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
