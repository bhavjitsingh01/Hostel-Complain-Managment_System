import { STATUS_META, normalizeStatus } from '../utils/constants';

// compact → the small pill used on dashboards; default → the larger table/card badge.
export default function StatusBadge({ status, large = false, compact = false }) {
  const key = normalizeStatus(status);
  const { label, tone } = STATUS_META[key];
  if (compact) return <span className={`dash-badge tone-${tone}`}>{label}</span>;
  return <span className={`status status-${tone}${large ? ' large-status' : ''}`}>{label}</span>;
}
