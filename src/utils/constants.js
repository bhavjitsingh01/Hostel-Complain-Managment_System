// Shared constants and small pure helpers used across both portals.

// ─── Complaint statuses ──────────────────────────────────────────────────────
// `tone` maps to the CSS classes in ui.css (status-<tone> / tone-<tone>).
export const STATUS_META = {
  pending:        { label: 'Pending',      tone: 'pending'  },
  'under-review': { label: 'Under Review', tone: 'review'   },
  approved:       { label: 'Approved',     tone: 'approved' },
  'in-progress':  { label: 'In Progress',  tone: 'progress' },
  resolved:       { label: 'Resolved',     tone: 'resolved' },
  rejected:       { label: 'Rejected',     tone: 'rejected' },
};

export const STATUS_ORDER = ['pending', 'under-review', 'approved', 'in-progress', 'resolved', 'rejected'];
export const STATUS_OPTIONS = STATUS_ORDER.map((value) => ({ value, label: STATUS_META[value].label }));

// Statuses that still need somebody's attention.
export const OPEN_STATUSES = ['pending', 'under-review', 'approved', 'in-progress'];
// Statuses where the warden still has to decide something.
export const NEEDS_ACTION_STATUSES = ['pending', 'under-review'];

// Older versions of the app stored "new" and "closed". Map them on read.
export function normalizeStatus(status) {
  if (status === 'new') return 'pending';
  if (status === 'closed') return 'resolved';
  return STATUS_META[status] ? status : 'pending';
}

export function statusLabel(status) {
  return STATUS_META[normalizeStatus(status)].label;
}

// ─── Complaint metadata ──────────────────────────────────────────────────────
export const CATEGORIES = ['Electrical', 'Plumbing', 'Cleanliness', 'Furniture', 'Internet', 'Security', 'Water', 'Other'];
export const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
export const HOSTEL_BLOCKS = ['Block A', 'Block B', 'Block C'];

export const CATEGORY_ICON = {
  Electrical: '⚡', Plumbing: '🔧', Cleanliness: '🧹',
  Furniture: '🪑', Internet: '📶', Security: '🔒',
  Water: '💧', Other: '📌',
};

export const CATEGORY_TONE = {
  Electrical: 'orange', Plumbing: 'blue', Cleanliness: 'green', Furniture: 'gray',
  Internet: 'orange', Security: 'purple', Water: 'blue', Other: 'gray',
};

// Which maintenance trade normally handles each complaint category.
export const CATEGORY_TO_TRADE = {
  Electrical: 'Electrical', Plumbing: 'Plumbing', Water: 'Plumbing', Furniture: 'Carpentry',
  Cleanliness: 'General', Internet: 'General', Security: 'General', Other: 'General',
};

// ─── Maintenance ─────────────────────────────────────────────────────────────
export const MAINTENANCE_CATEGORIES = ['Plumbing', 'Electrical', 'Carpentry', 'HVAC', 'General'];
export const MAINTENANCE_STATUS = {
  assigned:      'Assigned',
  'in-progress': 'In Progress',
  'on-hold':     'On Hold',
  completed:     'Completed',
};

// ─── Announcements ───────────────────────────────────────────────────────────
export const ANNOUNCEMENT_PRIORITIES = ['normal', 'important', 'urgent'];
export const ANNOUNCEMENT_AUDIENCES = ['All residents', 'Block A', 'Block B', 'Block C', 'Maintenance staff'];

// ─── Helpers ─────────────────────────────────────────────────────────────────
export function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

// First usable name for greetings: skips titles such as "Dr." or "Prof." and never ends in a full stop.
export function getFirstName(name, fallback = '') {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  const isTitle = (w) => /^(dr|prof|mr|mrs|ms|miss|mx|sir|shri|smt)\.?$/i.test(w);
  const first = parts.find((w) => !isTitle(w)) || parts[0] || fallback;
  return first.replace(/\.+$/, '') || fallback;
}

export function getInitials(name) {
  if (!name) return '??';
  return String(name).trim().split(/\s+/).map((n) => n[0]).join('').toUpperCase().slice(0, 2) || '??';
}

export function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatDate(value, { year = true } = {}) {
  if (!value) return '—';
  // Plain yyyy-mm-dd values (from <input type="date">) are shown without timezone shifts.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
  if (Number.isNaN(date.getTime())) return typeof value === 'string' ? value : '—';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export function isValidEmail(email) {
  return EMAIL_PATTERN.test(String(email || '').trim());
}

const ROOM_PATTERN = /^[A-Za-z0-9][A-Za-z0-9\-/ ]{0,11}$/;
export function isValidRoom(room) {
  return ROOM_PATTERN.test(String(room || '').trim());
}

export function makeId(prefix) {
  const random = globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${random}`;
}

// Announcements saved by older versions used "Block B students" / "All Block B".
export function announcementVisibleTo(announcement, user) {
  if (!announcement || !user) return false;
  const audience = String(announcement.audience || 'All residents');
  if (user.role === 'warden') return true;
  if (audience === 'Maintenance staff') return false;
  if (audience === 'All residents') return true;
  if (/^Block [A-C]/.test(audience)) return audience.slice(0, 7) === (user.hostel || 'Block B');
  return true;
}
