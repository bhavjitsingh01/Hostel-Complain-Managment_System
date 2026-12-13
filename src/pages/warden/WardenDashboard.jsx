import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { getAllComplaints, getAnnouncements } from '../../utils/storage';
import { CATEGORY_ICON, NEEDS_ACTION_STATUSES, formatDate, getFirstName, getGreeting } from '../../utils/constants';
import StatusBadge from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import { SkeletonPage } from '../../components/Skeleton';
import { showToast } from '../../components/Toast';

export default function WardenDashboard() {
  const { session: user } = useAppContext();
  const [complaints, setComplaints] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([getAllComplaints(), getAnnouncements()])
      .then(([c, a]) => { if (active) { setComplaints(c); setAnnouncements(a.slice(0, 3)); } })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const total = complaints.length;
  const needsAction = complaints.filter((c) => NEEDS_ACTION_STATUSES.includes(c.status));
  const inProgress = complaints.filter((c) => ['approved', 'in-progress'].includes(c.status)).length;
  const resolved = complaints.filter((c) => c.status === 'resolved').length;
  const displayName = user?.name || 'Warden';

  const catCounts = complaints.reduce((acc, c) => { acc[c.category] = (acc[c.category] || 0) + 1; return acc; }, {});
  const topCats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);

  if (loading) return <SkeletonPage label="Loading your dashboard" />;

  return (
    <div className="dash">
      <section className="dash-hero">
        <div className="dash-hero-text">
          <p className="dash-eyebrow">WARDEN PORTAL · {user?.hostel || 'BLOCK B'}</p>
          <h1 className="dash-title">{getGreeting()}, <em>{getFirstName(displayName, 'Warden')}.</em></h1>
          <p className="dash-subtitle">Manage resident issues, maintenance jobs and hostel notices.</p>
        </div>
        <Link className="button button-primary dash-cta" to="/warden/announcements">+ New announcement</Link>
      </section>

      <section className="dash-stats" aria-label="Hostel statistics">
        {[
          { label: 'Total Complaints', value: total, sub: 'All cases', accent: false },
          { label: 'Needs Attention', value: needsAction.length, sub: 'Awaiting a decision', accent: needsAction.length > 0 },
          { label: 'In Progress', value: inProgress, sub: 'Approved or underway', accent: false },
          { label: 'Resolved', value: resolved, sub: 'All time', accent: false },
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
              <p className="dash-card-kicker">ACTION QUEUE</p>
              <h2 className="dash-card-title">Complaints needing attention</h2>
            </div>
            <Link to="/warden/complaints" className="dash-link">View all →</Link>
          </div>
          {needsAction.length === 0 ? (
            <EmptyState icon="🎉" title="All caught up" message="There are no complaints waiting for a decision." />
          ) : (
            <ul className="dash-complaint-list">
              {needsAction.slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link to={`/warden/complaints/${c.id}`} className="dash-complaint-row">
                    <span className="dash-complaint-icon" aria-hidden="true">{CATEGORY_ICON[c.category] || '📌'}</span>
                    <div className="dash-complaint-info">
                      <strong>{c.title}</strong>
                      <span>{c.studentName} · Room {c.room || '—'} · {formatDate(c.date, { year: false })}</span>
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
              <div><p className="dash-card-kicker">QUICK ACTIONS</p><h2 className="dash-card-title">Go to</h2></div>
            </div>
            <div className="dash-quick-actions">
              <Link to="/warden/complaints" className="dash-action"><span className="dash-action-icon" aria-hidden="true">📋</span><span>All complaints</span></Link>
              <Link to="/warden/students" className="dash-action"><span className="dash-action-icon" aria-hidden="true">👥</span><span>Students</span></Link>
              <Link to="/warden/announcements" className="dash-action"><span className="dash-action-icon" aria-hidden="true">📢</span><span>Announcements</span></Link>
              <Link to="/warden/maintenance" className="dash-action"><span className="dash-action-icon" aria-hidden="true">🔧</span><span>Maintenance</span></Link>
            </div>
          </section>

          {topCats.length > 0 && (
            <section className="dash-card">
              <div className="dash-card-head">
                <div><p className="dash-card-kicker">BREAKDOWN</p><h2 className="dash-card-title">Top complaint types</h2></div>
              </div>
              <ul className="dash-breakdown-list">
                {topCats.map(([cat, count]) => (
                  <li key={cat} className="dash-breakdown-item">
                    <span className="dash-breakdown-icon" aria-hidden="true">{CATEGORY_ICON[cat] || '📌'}</span>
                    <span className="dash-breakdown-name">{cat}</span>
                    <div className="dash-breakdown-bar"><div className="dash-breakdown-fill" style={{ width: `${Math.round((count / total) * 100)}%` }} /></div>
                    <span className="dash-breakdown-count">{count}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {announcements.length > 0 && (
            <section className="dash-card">
              <div className="dash-card-head">
                <div><p className="dash-card-kicker">RECENT NOTICES</p><h2 className="dash-card-title">Announcements</h2></div>
                <Link to="/warden/announcements" className="dash-link">View all →</Link>
              </div>
              <ul className="dash-ann-list">
                {announcements.map((a) => (
                  <li key={a.id} className="dash-ann-item">
                    <span className={`dash-ann-dot dash-ann-dot--${a.priority}`} />
                    <div><strong>{a.title}</strong><span>{formatDate(a.date, { year: false })}</span></div>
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
