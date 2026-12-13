import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import TitleAccent from '../../components/TitleAccent';
import EvidenceGallery from '../../components/EvidenceGallery';
import EmptyState from '../../components/EmptyState';
import { SkeletonList } from '../../components/Skeleton';
import { getComplaintById } from '../../utils/storage';
import { capitalize, formatDate, formatDateTime, statusLabel } from '../../utils/constants';

const STEPS = [
  { key: 'pending', label: 'Submitted' },
  { key: 'under-review', label: 'Under Review' },
  { key: 'approved', label: 'Approved' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'resolved', label: 'Resolved' },
];

// Build the timeline from the complaint's real status history.
function buildTimeline(complaint) {
  const lastAt = {};
  complaint.statusHistory.forEach((h) => { lastAt[h.status] = h.at; });
  const currentIdx = STEPS.findIndex((s) => s.key === complaint.status);

  return STEPS.map((step, i) => {
    let state = 'pending';
    if (complaint.status === 'rejected') state = i === 0 ? 'completed' : 'pending';
    else if (complaint.status === 'resolved' || i < currentIdx) state = 'completed';
    else if (i === currentIdx) state = 'current';
    return { ...step, state, at: lastAt[step.key] };
  });
}

export default function ComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    // Resolves to null for complaints that belong to someone else.
    getComplaintById(id)
      .then((c) => { if (active) setComplaint(c); })
      .catch(() => { if (active) setComplaint(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <main className="details-shell"><SkeletonList rows={3} label="Loading complaint" /></main>;
  if (!complaint) return (
    <main className="details-shell">
      <EmptyState icon="🔎" title="Complaint not found" message="This complaint does not exist, or it was filed by another student.">
        <Link to="/student/complaints" className="button button-primary">← Back to complaints</Link>
      </EmptyState>
    </main>
  );

  const timeline = buildTimeline(complaint);
  const rejected = complaint.status === 'rejected';
  const remarks = complaint.statusHistory.filter((h) => h.note);

  return (
    <main className="details-shell">
      <div className="details-heading">
        <div className="details-heading-content">
          <p className="dash-eyebrow"><span className="eyebrow-dot"></span> COMPLAINT #{complaint.id}</p>
          <h1><TitleAccent title={complaint.title} /></h1>
          <p className="details-meta">Submitted {formatDate(complaint.date)} · Room {complaint.room || '—'}</p>
        </div>
        <StatusBadge status={complaint.status} large />
      </div>

      <div className="details-grid">
        <section className="details-main">
          <div className="detail-card">
            <div className="detail-card-title">
              <span>STATUS TIMELINE</span>
              <strong>{complaint.status === 'resolved' ? 'Issue resolved' : rejected ? 'Complaint rejected' : 'Currently being processed'}</strong>
            </div>
            <div className="lifecycle-steps">
              {timeline.map((step) => (
                <div key={step.key} className={`lifecycle-step ${step.state}`}>
                  <div className="lifecycle-step-marker" aria-hidden="true">{step.state === 'completed' ? '✓' : ''}</div>
                  <div className="lifecycle-step-content">
                    <span className="lifecycle-step-label">{step.label}</span>
                    <small className="lifecycle-step-time">
                      {step.state === 'completed' || step.state === 'current'
                        ? (step.at ? formatDateTime(step.at) : step.state === 'current' ? 'Now' : 'Done')
                        : 'Waiting'}
                    </small>
                  </div>
                </div>
              ))}
              {rejected && (
                <div className="lifecycle-step current rejected-step">
                  <div className="lifecycle-step-marker" aria-hidden="true">✗</div>
                  <div className="lifecycle-step-content">
                    <span className="lifecycle-step-label">Rejected</span>
                    <small className="lifecycle-step-time">{formatDateTime(complaint.updatedAt)}</small>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="detail-card">
            <div className="detail-card-title"><span>DESCRIPTION</span><strong>Issue details</strong></div>
            <p className="detail-text">{complaint.description}</p>
          </div>

          {complaint.images.length > 0 && (
            <div className="detail-card">
              <div className="detail-card-title"><span>PHOTO EVIDENCE</span><strong>{complaint.images.length} attached photo{complaint.images.length === 1 ? '' : 's'}</strong></div>
              <EvidenceGallery images={complaint.images} complaintTitle={complaint.title} />
            </div>
          )}

          {remarks.length > 0 && (
            <div className="detail-card">
              <div className="detail-card-title"><span>WARDEN REMARKS</span><strong>Updates from the hostel office</strong></div>
              <ul className="remarks-list">
                {[...remarks].reverse().map((h) => (
                  <li key={`${h.at}-${h.status}`}>
                    <div className="remark-head">
                      <strong>{h.by || 'Warden'}</strong>
                      <span>{statusLabel(h.status)} · {formatDateTime(h.at)}</span>
                    </div>
                    <p>{h.note}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <aside className="details-sidebar">
          <div className="detail-card">
            <div className="detail-card-title"><span>DETAILS</span><strong>Complaint info</strong></div>
            <dl className="detail-list">
              {[
                ['Category', complaint.category],
                ['Priority', capitalize(complaint.priority)],
                ['Location', [complaint.hostel, complaint.room].filter(Boolean).join(' · ') + (complaint.location ? ` (${complaint.location})` : '')],
                ['Submitted', formatDate(complaint.date)],
                ['Last update', formatDate(complaint.updatedAt)],
                ...(complaint.assignedTo ? [['Assigned to', complaint.assignedTo]] : []),
              ].map(([k, v]) => (
                <div key={k} className="detail-row">
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="detail-card">
            <div className="detail-card-title"><span>ACTIONS</span></div>
            <div className="detail-actions">
              <button type="button" className="button button-secondary button-full" onClick={() => navigate('/student/complaints')}>
                ← Back to complaints
              </button>
              <Link to="/student/complaints/new" className="button button-primary button-full">
                File another complaint
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
