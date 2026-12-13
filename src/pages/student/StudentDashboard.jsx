import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { getMyComplaints, getAnnouncements } from '../../utils/storage';
import { CATEGORY_ICON, announcementVisibleTo, formatDate, getFirstName, getGreeting } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { SkeletonPage } from '../../components/Skeleton';
import { showToast } from '../../components/Toast';

export default function StudentDashboard() {
  const { session: user } = useAppContext();
  const [complaints, setComplaints] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([getMyComplaints(), getAnnouncements()])
      .then(([mine, notices]) => {
        if (!active) return;
        setComplaints(mine);
        setAnnouncements(notices.filter((a) => announcementVisibleTo(a, user)).slice(0, 4));
      })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user]);

  const total = complaints.length;
  const pending = complaints.filter((c) => ['pending', 'under-review'].includes(c.status)).length;
  const inProgress = complaints.filter((c) => ['approved', 'in-progress'].includes(c.status)).length;
  const resolved = complaints.filter((c) => c.status === 'resolved').length;
  const firstName = getFirstName(user?.name, 'Student');
  const recent = complaints.slice(0, 4);

  if (loading) return <SkeletonPage label="Loading your dashboard" />;

  return (
    <div className="dash">
      <section className="dash-hero">
        <div className="dash-hero-text">
          <p className="dash-eyebrow">STUDENT PORTAL · {user?.hostel || 'Block B'}</p>
          <h1 className="dash-title">{getGreeting()}, <em>{firstName}.</em></h1>
          <p className="dash-subtitle">Track your complaints and hostel updates from one place.</p>
        </div>
        <Link className="button button-primary dash-cta" to="/student/complaints/new">
          + New complaint
        </Link>
        <ul className="lp-chips dash-chips" aria-label="Your details">
          <li className="lp-chip">{user?.hostel || 'Block B'}</li>
          <li className="lp-chip">Room {user?.room || '—'}</li>
          <li className="lp-chip">
            {user?.residencyStatus === 'on-leave' ? 'On leave' : 'Active resident'}
          </li>
        </ul>
      </section>

      <section className="dash-stats" aria-label="Complaint statistics">
        {[
          { label: 'Total Filed', value: total, sub: 'All time', accent: false, tone: 'blue' },
          { label: 'Pending', value: pending, sub: 'Awaiting review', accent: pending > 0, tone: 'amber' },
          { label: 'In Progress', value: inProgress, sub: 'Being handled', accent: false, tone: 'orange' },
          { label: 'Resolved', value: resolved, sub: 'Completed', accent: false, tone: 'green' },
        ].map((s) => (
          <article key={s.label} className={`dash-stat${s.accent ? ' dash-stat--accent' : ''}`}>
            <span className="dash-stat-label">{s.label}</span>
            <strong className="dash-stat-value">{String(s.value).padStart(2, '0')}</strong>
            <span className="dash-stat-sub">{s.sub}</span>
          </article>
        ))}
      </section>

      <div className="dash-grid">
        <section className="dash-card dash-card--main">
          <div className="dash-card-head">
            <div>
              <p className="dash-card-kicker">RECENT ACTIVITY</p>
              <h2 className="dash-card-title">Your complaints</h2>
            </div>
            <Link to="/student/complaints" className="dash-link">View all →</Link>
          </div>

          {recent.length === 0 ? (
            <EmptyState icon="📭" title="No complaints filed yet" message="Report a problem and follow it from submission to resolution.">
              <Link className="button button-primary" to="/student/complaints/new">File your first complaint</Link>
            </EmptyState>
          ) : (
            <ul className="dash-complaint-list">
              {recent.map((c) => (
                <li key={c.id}>
                  <Link to={`/student/complaints/${c.id}`} className="dash-complaint-row">
                    <span className="dash-complaint-icon" aria-hidden="true">{CATEGORY_ICON[c.category] || '📌'}</span>
                    <div className="dash-complaint-info">
                      <strong>{c.title}</strong>
                      <span>Room {c.room || '—'} · {formatDate(c.date, { year: false })}</span>
                    </div>
                    <StatusBadge status={c.status} compact />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="dash-sidebar">
          <section className="dash-card">
            <div className="dash-card-head">
              <div>
                <p className="dash-card-kicker">MY ROOM</p>
                <h2 className="dash-card-title">Room details</h2>
              </div>
            </div>
            <ul className="dash-room-list">
              <li><span>Room number</span><strong>{user?.room || '—'}</strong></li>
              <li><span>Block</span><strong>{user?.hostel || '—'}</strong></li>
              <li><span>Roll No.</span><strong>{user?.rollNo || '—'}</strong></li>
              <li>
                <span>Status</span>
                <span className={`dash-badge ${user?.residencyStatus === 'on-leave' ? 'tone-pending' : 'tone-resolved'}`}>
                  {user?.residencyStatus === 'on-leave' ? 'On leave' : 'Active'}
                </span>
              </li>
            </ul>
            <Link to="/student/profile" className="dash-card-footer-link">Edit profile →</Link>
          </section>

          <section className="dash-card">
            <div className="dash-card-head">
              <div>
                <p className="dash-card-kicker">QUICK ACTIONS</p>
                <h2 className="dash-card-title">What do you need?</h2>
              </div>
            </div>
            <div className="dash-quick-actions">
              <Link to="/student/complaints/new" className="dash-action">
                <span className="dash-action-icon" aria-hidden="true">📝</span><span>New complaint</span>
              </Link>
              <Link to="/student/complaints" className="dash-action">
                <span className="dash-action-icon" aria-hidden="true">📋</span><span>All complaints</span>
              </Link>
              <Link to="/student/announcements" className="dash-action">
                <span className="dash-action-icon" aria-hidden="true">🔔</span><span>Announcements</span>
              </Link>
              <Link to="/student/profile" className="dash-action">
                <span className="dash-action-icon" aria-hidden="true">👤</span><span>My profile</span>
              </Link>
            </div>
          </section>

          {announcements.length > 0 && (
            <section className="dash-card">
              <div className="dash-card-head">
                <div>
                  <p className="dash-card-kicker">NOTICES</p>
                  <h2 className="dash-card-title">Announcements</h2>
                </div>
                <Link to="/student/announcements" className="dash-link">View all →</Link>
              </div>
              <ul className="dash-ann-list">
                {announcements.map((a) => (
                  <li key={a.id} className="dash-ann-item">
                    <span className={`dash-ann-dot dash-ann-dot--${a.priority}`} />
                    <div>
                      <strong>{a.title}</strong>
                      <span>{formatDate(a.date, { year: false })}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
