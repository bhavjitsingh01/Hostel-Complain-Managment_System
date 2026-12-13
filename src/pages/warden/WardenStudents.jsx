import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getStudents, getAllComplaints, setStudentResidency } from '../../utils/storage';
import { OPEN_STATUSES, formatDate, getInitials } from '../../utils/constants';
import EmptyState from '../../components/EmptyState';
import { SkeletonList } from '../../components/Skeleton';
import { showToast } from '../../components/Toast';

export default function WardenStudents() {
  const [students, setStudents] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getStudents(), getAllComplaints()])
      .then(([s, c]) => { if (active) { setStudents(s); setComplaints(c); } })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const stats = useMemo(() => {
    const map = {};
    complaints.forEach((c) => {
      const entry = map[c.studentId] || (map[c.studentId] = { total: 0, open: 0 });
      entry.total += 1;
      if (OPEN_STATUSES.includes(c.status)) entry.open += 1;
    });
    return map;
  }, [complaints]);

  const filtered = students.filter((s) => {
    const q = search.trim().toLowerCase();
    return !q || [s.name, s.email, s.room, s.id].some((v) => String(v || '').toLowerCase().includes(q));
  });

  const onLeave = students.filter((s) => s.residencyStatus === 'on-leave').length;
  const withOpen = students.filter((s) => stats[s.id]?.open > 0).length;

  async function changeResidency(student, value) {
    try {
      const updated = await setStudentResidency(student.id, value);
      setStudents((prev) => prev.map((s) => (s.id === student.id ? updated : s)));
      showToast(`${student.name} marked as ${value === 'on-leave' ? 'on leave' : 'active'}.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  return (
    <main className="management-shell">
      <section className="management-heading">
        <div>
          <p className="dash-eyebrow"><span className="eyebrow-dot"></span> WARDEN PORTAL</p>
          <h1>Resident <em>students.</em></h1>
          <p>See who lives in the hostel, their open complaints, and whether they are on leave.</p>
        </div>
      </section>

      <section className="directory-kpis">
        <article className="kpi-card"><span className="kpi-label">TOTAL RESIDENTS</span><strong className="kpi-value">{students.length}</strong></article>
        <article className="kpi-card"><span className="kpi-label">ACTIVE</span><strong className="kpi-value">{students.length - onLeave}</strong></article>
        <article className="kpi-card"><span className="kpi-label">ON LEAVE</span><strong className="kpi-value">{onLeave}</strong></article>
        <article className="kpi-card"><span className="kpi-label">WITH OPEN COMPLAINTS</span><strong className="kpi-value">{withOpen}</strong></article>
      </section>

      <section className="directory-card">
        <div className="directory-toolbar">
          <div className="search-box" style={{ flex: 1, maxWidth: '400px' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" aria-hidden="true">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input type="search" placeholder="Search by name, email or room…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search students" />
          </div>
        </div>

        {loading ? (
          <SkeletonList rows={4} label="Loading students" />
        ) : filtered.length === 0 ? (
          <EmptyState icon="👥" title={students.length === 0 ? 'No students yet' : 'No students match your search'} message={students.length === 0 ? 'Students appear here after they create an account.' : 'Check the spelling or try a room number.'} />
        ) : (
          <div className="table-wrap">
            <table className="student-table">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Room</th><th>Joined</th><th>Complaints</th><th>Status</th></tr>
              </thead>
              <tbody>
                {filtered.map((s) => {
                  const st = stats[s.id] || { total: 0, open: 0 };
                  return (
                    <tr key={s.id}>
                      <td>
                        <div className="person-cell">
                          <span className="table-avatar" style={{ background: 'var(--accent-light)', color: 'var(--accent)' }}>{getInitials(s.name)}</span>
                          <div><strong>{s.name}</strong><small>{s.id}</small></div>
                        </div>
                      </td>
                      <td>{s.email}</td>
                      <td>{s.hostel ? `${s.hostel} · ` : ''}{s.room || '—'}</td>
                      <td>{formatDate(s.createdAt)}</td>
                      <td>
                        {st.total === 0 ? '—' : <Link to={`/warden/complaints?student=${encodeURIComponent(s.id)}`}>{st.open} open / {st.total} total</Link>}
                      </td>
                      <td>
                        <select className="inline-select" value={s.residencyStatus === 'on-leave' ? 'on-leave' : 'active'} onChange={(e) => changeResidency(s, e.target.value)} aria-label={`Residency status for ${s.name}`}>
                          <option value="active">Active</option>
                          <option value="on-leave">On leave</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
