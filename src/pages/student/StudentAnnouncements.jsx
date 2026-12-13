import { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import AnnouncementCard from '../../components/AnnouncementCard';
import FilterChips from '../../components/FilterChips';
import EmptyState from '../../components/EmptyState';
import { SkeletonList } from '../../components/Skeleton';
import { showToast } from '../../components/Toast';
import { getAnnouncements } from '../../utils/storage';
import { announcementVisibleTo } from '../../utils/constants';

const PRIORITY_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'important', label: 'Important' },
  { value: 'normal', label: 'Normal' },
];

export default function StudentAnnouncements() {
  const { session: user } = useAppContext();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    let active = true;
    getAnnouncements()
      .then((data) => { if (active) setAnnouncements(data.filter((a) => announcementVisibleTo(a, user))); })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user]);

  const counts = useMemo(() => {
    const result = { all: announcements.length };
    announcements.forEach((a) => { result[a.priority] = (result[a.priority] || 0) + 1; });
    return result;
  }, [announcements]);

  const filtered = filter === 'all' ? announcements : announcements.filter((a) => a.priority === filter);

  return (
    <div className="dash">
      <section className="dash-hero">
        <div className="dash-hero-text">
          <p className="dash-eyebrow">NOTICE BOARD</p>
          <h1 className="dash-title">Hostel <em>announcements.</em></h1>
          <p className="dash-subtitle">Stay informed about hostel events, maintenance schedules, and important notices.</p>
        </div>
        <ul className="lp-chips dash-chips" aria-label="Notice summary">
          <li className="lp-chip">{counts.urgent || 0} Urgent</li>
          <li className="lp-chip">{counts.important || 0} Important</li>
          <li className="lp-chip">{counts.normal || 0} Normal</li>
        </ul>
      </section>

      <FilterChips options={PRIORITY_FILTERS} value={filter} onChange={setFilter} counts={counts} label="Priority filters" />

      <section className="dash-card">
        <div className="dash-card-head">
          <div>
            <p className="dash-card-kicker">LATEST</p>
            <h2 className="dash-card-title">All announcements</h2>
          </div>
        </div>
        <div className="announcement-list">
          {loading ? (
            <SkeletonList rows={3} label="Loading announcements" />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon="🔔"
              title={announcements.length === 0 ? 'No announcements yet' : 'Nothing in this category'}
              message={announcements.length === 0 ? 'Notices from the warden will appear here as soon as they are published.' : 'Try another priority filter.'}
            />
          ) : (
            filtered.map((a) => <AnnouncementCard key={a.id} announcement={a} />)
          )}
        </div>
      </section>
    </div>
  );
}
