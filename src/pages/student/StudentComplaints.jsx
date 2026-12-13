import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import ComplaintCard from '../../components/ComplaintCard';
import FilterChips from '../../components/FilterChips';
import EmptyState from '../../components/EmptyState';
import { SkeletonList } from '../../components/Skeleton';
import { showToast } from '../../components/Toast';
import { getMyComplaints } from '../../utils/storage';
import { STATUS_OPTIONS } from '../../utils/constants';
import { Plus } from '../../utils/icons';

const FILTER_OPTIONS = [{ value: 'all', label: 'All' }, ...STATUS_OPTIONS];

export default function StudentComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    let active = true;
    getMyComplaints()
      .then((mine) => { if (active) setComplaints(mine); })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const counts = useMemo(() => {
    const result = { all: complaints.length };
    complaints.forEach((c) => { result[c.status] = (result[c.status] || 0) + 1; });
    return result;
  }, [complaints]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return complaints
      .filter((c) => activeFilter === 'all' || c.status === activeFilter)
      .filter((c) => !q || [c.title, c.id, c.category, c.description].some((v) => String(v || '').toLowerCase().includes(q)))
      .sort((a, b) => (sort === 'newest' ? 1 : -1) * (new Date(b.date) - new Date(a.date)));
  }, [complaints, activeFilter, search, sort]);

  return (
    <div className="dash">
      <section className="dash-hero">
        <div>
          <p className="dash-eyebrow"><span className="eyebrow-dot"></span> MY COMPLAINTS</p>
          <h1>Track your <em>reports.</em></h1>
          <p>View the status and progress of all your submitted complaints.</p>
        </div>
        <Link className="button button-primary" to="/student/complaints/new">
          Submit complaint <Plus />
        </Link>
        <ul className="lp-chips dash-chips" aria-label="Complaint summary">
          <li className="lp-chip">{complaints.length} Total</li>
          <li className="lp-chip">{complaints.filter((c) => !['resolved', 'rejected'].includes(c.status)).length} Open</li>
          <li className="lp-chip">{counts.resolved || 0} Resolved</li>
        </ul>
      </section>

      <div className="student-layout">
        <div className="dashboard-main">
          <section className="dashboard-card" id="complaints-filter">
            <div className="card-heading">
              <div><span className="card-kicker">FILTER</span><h2>Filter complaints</h2></div>
            </div>
            <div className="toolbar">
              <div className="search-box">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" aria-hidden="true">
                  <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input type="search" placeholder="Search by title, ID or category…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search your complaints" />
              </div>
              <select className="toolbar-select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort complaints">
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
            <FilterChips options={FILTER_OPTIONS} value={activeFilter} onChange={setActiveFilter} counts={counts} label="Status filters" />
          </section>

          <section className="dashboard-card">
            <div className="card-heading">
              <div>
                <span className="card-kicker">ALL COMPLAINTS</span>
                <h2>Your submitted complaints</h2>
              </div>
            </div>
            <div className="complaint-list">
              {loading ? (
                <SkeletonList rows={3} label="Loading your complaints" />
              ) : visible.length === 0 ? (
                complaints.length === 0 ? (
                  <EmptyState icon="📝" title="No complaints yet" message="When something in your room or hostel needs fixing, report it here and track it to resolution.">
                    <Link className="button button-primary" to="/student/complaints/new">Submit your first complaint</Link>
                  </EmptyState>
                ) : (
                  <EmptyState icon="🔍" title="No matching complaints" message="Try a different status or clear your search.">
                    <button type="button" className="button button-secondary" onClick={() => { setActiveFilter('all'); setSearch(''); }}>Clear filters</button>
                  </EmptyState>
                )
              ) : (
                visible.map((c) => <ComplaintCard key={c.id} complaint={c} />)
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
