import { useState } from 'react';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { usePortalI18n } from '../../../../i18n/portalI18n';

/** Visits/deliveries the office shared with the client, plus each task's work dates. */
export default function ScheduleTab({ project }) {
  const { t, date, time } = usePortalI18n();
  const [now] = useState(() => Date.now());
  const events = project.schedule || [];
  const upcoming = events.filter((e) => new Date(e.end || e.start).getTime() >= now);
  const past = events.filter((e) => new Date(e.end || e.start).getTime() < now).reverse();
  const tasks = (project.tasks || []).filter((task) => task.start_date || task.end_date);

  const day = (value) => date(value, { weekday: 'short', month: 'short', day: 'numeric' });

  const renderEvent = (e, muted = false) => (
    <li key={e.id} className={`portal-schedule-item ${muted ? 'is-past' : ''}`}>
      <div className="portal-schedule-date">
        <strong>{date(e.start, { day: 'numeric' })}</strong>
        <span>{date(e.start, { month: 'short' })}</span>
      </div>
      <div className="portal-schedule-body">
        <p className="portal-schedule-title">{e.title}</p>
        <p className="portal-schedule-meta">
          <span className="portal-schedule-type">{t(`event.${e.type}`)}</span>
          <span><Clock size={13} /> {e.all_day ? t('schedule.allDay') : `${day(e.start)} · ${time(e.start)}${e.end ? ` – ${time(e.end)}` : ''}`}</span>
          {e.location && <span><MapPin size={13} /> {e.location}</span>}
        </p>
      </div>
    </li>
  );

  return (
    <div>
      <h3 className="portal-section-title">{t('schedule.title')}</h3>
      <p className="portal-tab-sub">{t('schedule.sub')}</p>

      {!events.length && !tasks.length && <p className="portal-empty-hint">{t('schedule.empty')}</p>}

      {!!upcoming.length && (
        <>
          <h4 className="portal-subheading">{t('schedule.upcoming')}</h4>
          <ul className="portal-schedule-list">{upcoming.map((e) => renderEvent(e))}</ul>
        </>
      )}

      {!!tasks.length && (
        <>
          <h4 className="portal-subheading">{t('schedule.tasks')}</h4>
          <ul className="portal-schedule-tasks">
            {tasks.map((task) => (
              <li key={task.id}>
                <CalendarDays size={15} />
                <span className="portal-schedule-task-name">{task.name}</span>
                <span className="portal-schedule-task-dates">
                  {date(task.start_date || task.end_date)}{task.end_date && task.end_date !== task.start_date ? ` – ${date(task.end_date)}` : ''}
                </span>
                <span className={`portal-schedule-task-status status-${task.status}`}>{t(`status.${task.status}`)}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      {!!past.length && (
        <>
          <h4 className="portal-subheading">{t('schedule.past')}</h4>
          <ul className="portal-schedule-list">{past.map((e) => renderEvent(e, true))}</ul>
        </>
      )}
    </div>
  );
}
