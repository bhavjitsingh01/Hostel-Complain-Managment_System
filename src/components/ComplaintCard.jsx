import { useNavigate } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { CATEGORY_TONE, formatDate } from '../utils/constants';

export default function ComplaintCard({ complaint, linkPrefix = '/student/complaints' }) {
  const navigate = useNavigate();
  const open = () => navigate(`${linkPrefix}/${complaint.id}`);
  const photoCount = complaint.images?.length || 0;

  return (
    <article className="student-complaint" data-status={complaint.status} onClick={open} style={{ cursor: 'pointer' }}>
      <div className={`complaint-symbol ${CATEGORY_TONE[complaint.category] || 'gray'}`} aria-hidden="true">
        {complaint.title.slice(0, 2)}
      </div>
      <div className="complaint-info">
        <div className="complaint-title-row">
          <h3>{complaint.title}</h3>
          <StatusBadge status={complaint.status} />
        </div>
        <p>
          #{complaint.id} · Room {complaint.room || '—'} · {formatDate(complaint.date)}
          {photoCount > 0 && <span className="photo-count"> · 📷 {photoCount}</span>}
        </p>
      </div>
      <button type="button" className="button button-ghost button-sm" onClick={(e) => { e.stopPropagation(); open(); }} aria-label={`View complaint ${complaint.title}`}>
        View →
      </button>
    </article>
  );
}
