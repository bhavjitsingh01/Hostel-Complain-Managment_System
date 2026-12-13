import { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import FilterChips from '../../components/FilterChips';
import EmptyState from '../../components/EmptyState';
import { SkeletonList } from '../../components/Skeleton';
import { showToast } from '../../components/Toast';
import { getAllComplaints } from '../../utils/storage';
import { STATUS_OPTIONS, formatDate } from '../../utils/constants';

const FILTER_OPTIONS = [{ value: 'all', label: 'All' }, ...STATUS_OPTIONS];
const PRIORITY_RANK = { urgent: 0, high: 1, medium: 2, low: 3 };

export default function WardenComplaints() {
  const [searchParams, setSearchParams] = useSearchParams();
  const studentId = searchParams.get('student') || '';
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    let active = true;
    getAllComplaints()
      .then((all) => { if (active) setComplaints(all); })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const scoped = useMemo(() => (studentId ? complaints.filter((c) => c.studentId === studentId) : complaints), [complaints, studentId]);

  const counts = useMemo(() => {
    const result = { all: scoped.length };
    scoped.forEach((c) => { result[c.status] = (result[c.status] || 0) + 1; });
    return result;
  }, [scoped]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scoped
      .filter((c) => filter === 'all' || c.status === filter)
      .filter((c) => !q || [c.title, c.id, c.studentName, c.room, c.category].some((v) => String(v || '').toLowerCase().includes(q)))
      .sort((a, b) => {
        if (sort === 'priority') return (PRIORITY_RANK[a.priority] ?? 9) - (PRIORITY_RANK[b.priority] ?? 9) || new Date(b.date) - new Date(a.date);
        return (sort === 'newest' ? 1 : -1) * (new Date(b.date) - new Date(a.date));
      });
  }, [scoped, filter, search, sort]);

  const studentName = studentId ? scoped[0]?.studentName : '';

  return (
    <main className="dash">
      <section className="dash-hero">
        <div>
          <p className="dash-eyebrow"><span className="eyebrow-dot"></span> WARDEN PORTAL</p>
          <h1>Complaint <em>management.</em></h1>
          <p>Review, assign, and resolve complaints for your hostel.</p>
        </div>
      </section>

      <div className="warden-grid">
        <div className="warden-main">
          <section className="dashboard-card">
            <div className="card-heading"><div><span className="card-kicker">FILTER</span><h2>Filter complaints</h2></div></div>
            {studentId && (
              <p className="scope-note">
                Showing complaints from {studentName || 'this student'}.{' '}
                <button type="button" className="link-button" onClick={() => setSearchParams({})}>Show everyone</button>
              </p>
            )}
            <div className="toolbar">
              <div className="search-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input type="search" placeholder="Search by title, ID, student or room…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search complaints" />
              </div>
              <select className="toolbar-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort complaints">
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="priority">Highest priority</option>
              </select>
            </div>
            <FilterChips options={FILTER_OPTIONS} value={filter} onChange={setFilter} counts={counts} label="Status filters" />
          </section>

          <section className="dashboard-card">
            <div className="card-heading"><div><span className="card-kicker">ACTION QUEUE</span><h2>All complaints</h2></div></div>
            <div className="warden-complaint-list">
              {loading ? (
                <SkeletonList rows={4} label="Loading complaints" />
              ) : visible.length === 0 ? (
                <EmptyState
                  icon={complaints.length === 0 ? '📭' : '🔍'}
                  title={complaints.length === 0 ? 'No complaints yet' : 'No matching complaints'}
                  message={complaints.length === 0 ? 'Complaints submitted by students will appear here.' : 'Try a different status filter or search term.'}
                />
              ) : visible.map((c) => {
                const urgent = c.priority === 'high' || c.priority === 'urgent';
                return (
                  <article key={c.id} className={`warden-complaint${urgent ? ' high' : ''}`} data-status={c.status}>
                    <div className="severity" aria-hidden="true">{urgent ? '!' : c.title.slice(0, 2)}</div>
                    <div className="warden-complaint-info">
                      <div className="warden-title">
                        <h3>{c.title}</h3>
                        <StatusBadge status={c.status} />
                      </div>
                      <p>#{c.id} · {c.studentName} · {c.room || '—'}{c.images.length > 0 && <span className="photo-count"> · 📷 {c.images.length}</span>}</p>
                    </div>
                    <div className="complaint-meta">
                      <span>{formatDate(c.date, { year: false })}</span>
                      <Link to={`/warden/complaints/${c.id}`}>Review →</Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
