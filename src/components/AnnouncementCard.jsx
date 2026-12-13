import { formatDate } from '../utils/constants';

export default function AnnouncementCard({ announcement }) {
  const dateStr = announcement.date ? formatDate(announcement.date, { year: false }).toUpperCase() : '';
  return (
    <article className="announcement" data-priority={announcement.priority}>
      <span className="announcement-date">{dateStr}</span>
      <div>
        <h3>{announcement.title}</h3>
        <p>{announcement.message}</p>
      </div>
      <span className={`priority-dot ${announcement.priority}`} style={{ marginLeft: 'auto' }} title={`${announcement.priority} priority`}></span>
    </article>
  );
}
