/**
 * Storage layer — wraps localStorage behind a small async API.
 *
 * IMPORTANT — this is demonstration-grade, not production-grade:
 *   - Everything lives in the visitor's own browser. There is no server, so
 *     there is no real multi-user security. Anyone with access to the browser
 *     (or its dev tools) can read or edit the data.
 *   - Passwords are salted and hashed (PBKDF2 where the browser allows it) so
 *     they are never kept as readable text, but this does NOT make browser-only
 *     login secure. A real deployment needs a backend with proper authentication.
 *   - The role checks below stop the UI from loading another person's data by
 *     accident (and keep the code honest), but they can be bypassed by anyone
 *     who edits localStorage directly.
 */

import { STATUS_META, normalizeStatus, makeId } from './constants';

export const KEYS = {
  THEME: 'hostelhub-theme-preference',
  SESSION: 'hostelhub-session',
  USERS: 'hostelhub-users',
  COMPLAINTS: 'hostelhub-complaints',
  ANNOUNCEMENTS: 'hostelhub-announcements',
  MAINTENANCE: 'hostelhub-maintenance',
};

export class StorageError extends Error {
  constructor(message, code = 'STORAGE') {
    super(message);
    this.name = 'StorageError';
    this.code = code;
  }
}

// ─── Low-level helpers (synchronous so read-modify-write is atomic) ──────────

function isQuotaError(e) {
  return e && (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014 || /quota/i.test(e.message || ''));
}

function readRaw(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

// Reads and validates JSON. Corrupted or wrongly-shaped data is copied to
// "<key>.corrupt" (best effort) and the fallback is returned instead of crashing.
function readJSON(key, fallback, isValid = () => true) {
  const raw = readRaw(key);
  if (raw == null) return fallback;
  try {
    const value = JSON.parse(raw);
    if (isValid(value)) return value;
  } catch {
    // fall through to quarantine
  }
  try {
    localStorage.setItem(`${key}.corrupt`, raw);
  } catch {
    // ignore: nothing more we can do
  }
  return fallback;
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    if (isQuotaError(e)) {
      throw new StorageError('Browser storage is full. Remove a photo or delete old complaints, then try again.', 'QUOTA');
    }
    throw new StorageError('Could not save to this browser. Check that storage is not blocked.');
  }
}

function removeKey(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

const isArray = Array.isArray;
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

// ─── Password hashing (demo-grade) ───────────────────────────────────────────

const PBKDF2_ITERATIONS = 100000;

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function randomSalt() {
  const bytes = new Uint8Array(16);
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return toHex(bytes);
}

// Non-cryptographic fallback for browsers without Web Crypto (e.g. plain http on a LAN IP).
function fallbackHash(text) {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < text.length; i += 1) {
    h1 = Math.imul(h1 ^ text.charCodeAt(i), 16777619) >>> 0;
    h2 = Math.imul(h2 + text.charCodeAt(i), 2246822519) >>> 0;
  }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}

async function derivePasswordHash(password, salt) {
  const subtle = globalThis.crypto?.subtle;
  if (subtle) {
    const encoder = new TextEncoder();
    const keyMaterial = await subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await subtle.deriveBits(
      { name: 'PBKDF2', salt: encoder.encode(salt), iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
      keyMaterial,
      256,
    );
    return `pbkdf2$${toHex(bits)}`;
  }
  return `fallback$${fallbackHash(`${salt}:${password}`)}`;
}

// ─── Users ───────────────────────────────────────────────────────────────────

function readUsers() {
  return readJSON(KEYS.USERS, [], isArray).filter((u) => isObject(u) && u.id && u.email && u.role);
}

// Never hand credentials to UI code.
function publicUser(user) {
  if (!user) return null;
  const copy = { ...user };
  delete copy.password;
  delete copy.passwordHash;
  delete copy.salt;
  return copy;
}

function currentUser() {
  const session = readJSON(KEYS.SESSION, null, isObject);
  if (!session || !session.id) return null;
  return readUsers().find((u) => u.id === session.id && u.role === session.role) || null;
}

function requireUser() {
  const user = currentUser();
  if (!user) throw new StorageError('Your session has expired. Please sign in again.', 'AUTH');
  return user;
}

function requireRole(role) {
  const user = requireUser();
  if (user.role !== role) throw new StorageError('You do not have permission to do that.', 'FORBIDDEN');
  return user;
}

export async function registerUser({ name, email, password, role, room = null, hostel = 'Block B' }) {
  if (role !== 'student' && role !== 'warden') throw new StorageError('Unknown account type.');
  const cleanEmail = String(email).trim().toLowerCase();
  const users = readUsers();
  if (users.some((u) => u.email === cleanEmail && u.role === role)) {
    throw new StorageError('An account with this email already exists. Try signing in instead.', 'DUPLICATE');
  }
  let id = `${role.toUpperCase()}-${Date.now()}`;
  while (users.some((u) => u.id === id)) id = `${role.toUpperCase()}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const salt = randomSalt();
  const user = {
    id,
    name: String(name).trim(),
    email: cleanEmail,
    role,
    room: role === 'student' ? String(room || '').trim() : null,
    hostel,
    residencyStatus: 'active',
    salt,
    passwordHash: await derivePasswordHash(password, salt),
    createdAt: new Date().toISOString(),
  };
  // Re-read after the async hash so two quick registrations cannot overwrite each other.
  const latest = readUsers();
  if (latest.some((u) => u.email === cleanEmail && u.role === role)) {
    throw new StorageError('An account with this email already exists. Try signing in instead.', 'DUPLICATE');
  }
  writeJSON(KEYS.USERS, [...latest, user]);
  return publicUser(user);
}

export async function loginUser(email, password, role) {
  const cleanEmail = String(email).trim().toLowerCase();
  const user = readUsers().find((u) => u.email === cleanEmail && u.role === role);
  if (!user) return null;

  if (user.passwordHash) {
    const hash = await derivePasswordHash(password, user.salt || '');
    return hash === user.passwordHash ? publicUser(user) : null;
  }
  // Legacy account that still has a plain-text password: verify, then upgrade it.
  if (typeof user.password === 'string' && user.password === password) {
    await migrateLegacyData();
    return publicUser(readUsers().find((u) => u.id === user.id));
  }
  return null;
}

export async function getStudents() {
  requireRole('warden');
  return readUsers().filter((u) => u.role === 'student').map(publicUser);
}

export async function setStudentResidency(studentId, residencyStatus) {
  requireRole('warden');
  if (!['active', 'on-leave'].includes(residencyStatus)) throw new StorageError('Unknown residency status.');
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === studentId && u.role === 'student');
  if (idx === -1) throw new StorageError('Student not found.');
  users[idx] = { ...users[idx], residencyStatus };
  writeJSON(KEYS.USERS, users);
  return publicUser(users[idx]);
}

// Updates ONLY the signed-in user's own record (there is deliberately no way to
// pass a different user id), so a warden cannot edit a student's profile.
export async function updateUser(patch) {
  const me = requireUser();
  const allowed = ['name', 'email', 'room', 'hostel', 'rollNo'];
  const clean = {};
  allowed.forEach((field) => {
    if (patch[field] !== undefined) clean[field] = typeof patch[field] === 'string' ? patch[field].trim() : patch[field];
  });
  if (clean.email) {
    clean.email = clean.email.toLowerCase();
    if (readUsers().some((u) => u.id !== me.id && u.role === me.role && u.email === clean.email)) {
      throw new StorageError('Another account already uses this email.', 'DUPLICATE');
    }
  }
  const users = readUsers();
  const idx = users.findIndex((u) => u.id === me.id);
  users[idx] = { ...users[idx], ...clean };
  writeJSON(KEYS.USERS, users);

  if (me.role === 'student' && clean.name && clean.name !== me.name) {
    const complaints = readComplaints();
    if (complaints.some((c) => c.studentId === me.id)) {
      writeJSON(KEYS.COMPLAINTS, complaints.map((c) => (c.studentId === me.id ? { ...c, studentName: clean.name } : c)));
    }
  }
  return publicUser(users[idx]);
}

// ─── Session ─────────────────────────────────────────────────────────────────

export async function getSession() {
  const session = readJSON(KEYS.SESSION, null, isObject);
  if (!session || !session.id) return null;
  const user = readUsers().find((u) => u.id === session.id && u.role === session.role);
  if (!user) {
    removeKey(KEYS.SESSION);
    return null;
  }
  return publicUser(user);
}

// Only the id and role are kept in the session — never credentials.
export async function saveSession(user) {
  writeJSON(KEYS.SESSION, { id: user.id, role: user.role });
}

export async function clearSession() {
  removeKey(KEYS.SESSION);
}

// ─── Theme ───────────────────────────────────────────────────────────────────

export function getThemeSync() {
  const t = readJSON(KEYS.THEME, 'light', (v) => v === 'light' || v === 'dark');
  return t;
}

export async function getTheme() {
  return getThemeSync();
}

export async function saveTheme(theme) {
  writeJSON(KEYS.THEME, theme === 'dark' ? 'dark' : 'light');
}

// ─── Profile (extra, non-credential fields) ──────────────────────────────────

export async function getProfile() {
  const me = requireUser();
  return readJSON(`hostelhub-profile-${me.id}`, null, isObject);
}

export async function saveProfile(profile) {
  const me = requireUser();
  writeJSON(`hostelhub-profile-${me.id}`, profile);
}

// ─── Complaints ──────────────────────────────────────────────────────────────

function normalizeComplaint(raw) {
  if (!isObject(raw) || !raw.id) return null;
  const date = raw.date || raw.updatedAt || new Date().toISOString();
  const images = isArray(raw.images)
    ? raw.images.filter((img) => isObject(img) && typeof img.dataUrl === 'string')
    : (typeof raw.image === 'string' && raw.image
      ? [{ id: `${raw.id}-photo-1`, name: 'Photo 1', dataUrl: raw.image }]
      : []);
  const history = isArray(raw.statusHistory) && raw.statusHistory.length
    ? raw.statusHistory.filter((h) => isObject(h))
    : [{ status: 'pending', at: date, by: raw.studentName || 'Student' }];
  const complaint = {
    ...raw,
    id: String(raw.id),
    title: String(raw.title || 'Untitled complaint'),
    description: String(raw.description || ''),
    status: normalizeStatus(raw.status),
    priority: raw.priority || 'medium',
    date,
    images,
    statusHistory: history,
  };
  delete complaint.image; // legacy single-photo field, migrated into `images`
  return complaint;
}

function readComplaints() {
  return readJSON(KEYS.COMPLAINTS, [], isArray).map(normalizeComplaint).filter(Boolean);
}

function generateComplaintId(existing) {
  const year = new Date().getFullYear();
  for (let attempt = 0; attempt < 25; attempt += 1) {
    const id = `HC-${year}-${String(Math.floor(Math.random() * 90000) + 10000)}`;
    if (!existing.some((c) => c.id === id)) return id;
  }
  return `HC-${year}-${Date.now()}`;
}

const normText = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');

// Warden only: every complaint in the hostel.
export async function getAllComplaints() {
  requireRole('warden');
  return readComplaints();
}

// Student only: just the signed-in student's own complaints.
export async function getMyComplaints() {
  const me = requireRole('student');
  return readComplaints().filter((c) => c.studentId === me.id);
}

// A student gets their own complaint or null; a warden can open any.
export async function getComplaintById(id) {
  const me = requireUser();
  const complaint = readComplaints().find((c) => c.id === id) || null;
  if (!complaint) return null;
  if (me.role === 'student' && complaint.studentId !== me.id) return null;
  return complaint;
}

export async function createComplaint(data) {
  const me = requireRole('student');
  const complaints = readComplaints();

  const duplicate = complaints.find((c) =>
    c.studentId === me.id
    && !['resolved', 'rejected'].includes(c.status)
    && normText(c.title) === normText(data.title)
    && c.category === data.category);
  if (duplicate) {
    const err = new StorageError(`You already have an open complaint with this title (#${duplicate.id}). Check its status before filing it again.`, 'DUPLICATE');
    err.complaintId = duplicate.id;
    throw err;
  }

  const now = new Date().toISOString();
  const complaint = {
    id: generateComplaintId(complaints),
    studentId: me.id,
    studentName: me.name,
    category: data.category,
    title: String(data.title).trim(),
    description: String(data.description).trim(),
    hostel: data.hostel,
    room: String(data.room || '').trim(),
    location: String(data.location || '').trim(),
    priority: data.priority || 'medium',
    images: isArray(data.images) ? data.images : [],
    status: 'pending',
    date: now,
    updatedAt: now,
    wardenNotes: '',
    statusHistory: [{ status: 'pending', at: now, by: me.name }],
  };
  writeJSON(KEYS.COMPLAINTS, [complaint, ...complaints]);
  return complaint;
}

export async function updateComplaintStatus(id, { status, remarks = '' }) {
  const me = requireRole('warden');
  if (!STATUS_META[status]) throw new StorageError('Unknown status.');
  const complaints = readComplaints();
  const idx = complaints.findIndex((c) => c.id === id);
  if (idx === -1) throw new StorageError('Complaint not found.', 'NOT_FOUND');

  const current = complaints[idx];
  const note = String(remarks || '').trim();
  const changed = status !== current.status;
  if (!changed && !note) return current;

  const now = new Date().toISOString();
  const updated = {
    ...current,
    status,
    updatedAt: now,
    reviewedBy: me.name,
    wardenNotes: note || current.wardenNotes || '',
    statusHistory: [...current.statusHistory, { status, at: now, by: me.name, note }],
  };
  complaints[idx] = updated;
  writeJSON(KEYS.COMPLAINTS, complaints);
  return updated;
}

// ─── Announcements ───────────────────────────────────────────────────────────

function readAnnouncements() {
  return readJSON(KEYS.ANNOUNCEMENTS, [], isArray).filter((a) => isObject(a) && a.id && a.title);
}

export async function getAnnouncements() {
  requireUser();
  return readAnnouncements();
}

export async function createAnnouncement({ title, message, audience, priority }) {
  const me = requireRole('warden');
  const announcement = {
    id: makeId('ANN'),
    title: String(title).trim(),
    message: String(message).trim(),
    audience,
    priority,
    authorId: me.id,
    authorName: me.name,
    date: new Date().toISOString(),
    status: 'published',
  };
  writeJSON(KEYS.ANNOUNCEMENTS, [announcement, ...readAnnouncements()]);
  return announcement;
}

export async function updateAnnouncement(id, { title, message, audience, priority }) {
  requireRole('warden');
  const list = readAnnouncements();
  const idx = list.findIndex((a) => a.id === id);
  if (idx === -1) throw new StorageError('Announcement not found.', 'NOT_FOUND');
  list[idx] = {
    ...list[idx],
    title: String(title).trim(),
    message: String(message).trim(),
    audience,
    priority,
    editedAt: new Date().toISOString(),
  };
  writeJSON(KEYS.ANNOUNCEMENTS, list);
  return list[idx];
}

export async function deleteAnnouncement(id) {
  requireRole('warden');
  writeJSON(KEYS.ANNOUNCEMENTS, readAnnouncements().filter((a) => a.id !== id));
}

// ─── Maintenance ─────────────────────────────────────────────────────────────

function readJobs() {
  return readJSON(KEYS.MAINTENANCE, [], isArray).filter((j) => isObject(j) && j.id);
}

export async function getMaintenance() {
  requireRole('warden');
  return readJobs();
}

function buildJob(input) {
  const now = new Date().toISOString();
  return {
    id: makeId('MJ'),
    title: String(input.title).trim(),
    category: input.category || 'General',
    location: String(input.location || '').trim(),
    assigned: String(input.assigned || '').trim(),
    status: input.status || 'assigned',
    eta: input.eta || '',
    complaintId: input.complaintId || null,
    createdAt: now,
    updatedAt: now,
  };
}

export async function addMaintenanceJob(input) {
  requireRole('warden');
  const job = buildJob(input);
  writeJSON(KEYS.MAINTENANCE, [job, ...readJobs()]);
  return job;
}

export async function updateMaintenanceJob(id, updates) {
  requireRole('warden');
  const jobs = readJobs();
  const idx = jobs.findIndex((j) => j.id === id);
  if (idx === -1) throw new StorageError('Maintenance job not found.', 'NOT_FOUND');
  jobs[idx] = { ...jobs[idx], ...updates, updatedAt: new Date().toISOString() };
  writeJSON(KEYS.MAINTENANCE, jobs);

  // Keep the linked complaint's "assigned to" in step with the job.
  const job = jobs[idx];
  if (job.complaintId && updates.assigned !== undefined) {
    const complaints = readComplaints();
    if (complaints.some((c) => c.id === job.complaintId)) {
      writeJSON(KEYS.COMPLAINTS, complaints.map((c) => (c.id === job.complaintId ? { ...c, assignedTo: job.assigned } : c)));
    }
  }
  return job;
}

export async function deleteMaintenanceJob(id) {
  requireRole('warden');
  const jobs = readJobs();
  const job = jobs.find((j) => j.id === id);
  writeJSON(KEYS.MAINTENANCE, jobs.filter((j) => j.id !== id));
  if (job?.complaintId) {
    const complaints = readComplaints();
    if (complaints.some((c) => c.maintenanceJobId === id)) {
      writeJSON(KEYS.COMPLAINTS, complaints.map((c) => {
        if (c.maintenanceJobId !== id) return c;
        const copy = { ...c, assignedTo: '' };
        delete copy.maintenanceJobId;
        return copy;
      }));
    }
  }
}

// Creates a maintenance job for a complaint and records the assignment on the
// complaint so the student can see who is handling it.
export async function assignComplaintToJob(complaintId, input) {
  requireRole('warden');
  const complaints = readComplaints();
  const idx = complaints.findIndex((c) => c.id === complaintId);
  if (idx === -1) throw new StorageError('Complaint not found.', 'NOT_FOUND');
  const complaint = complaints[idx];
  if (readJobs().some((j) => j.complaintId === complaintId)) {
    throw new StorageError('A maintenance task is already assigned to this complaint.', 'DUPLICATE');
  }
  const job = buildJob({
    ...input,
    title: input.title || complaint.title,
    location: input.location || [complaint.hostel, complaint.room].filter(Boolean).join(' · '),
    complaintId,
  });
  writeJSON(KEYS.MAINTENANCE, [job, ...readJobs()]);
  complaints[idx] = { ...complaint, assignedTo: job.assigned, maintenanceJobId: job.id, updatedAt: job.createdAt };
  writeJSON(KEYS.COMPLAINTS, complaints);
  return { job, complaint: complaints[idx] };
}

// ─── One-off migration of data saved by earlier versions ─────────────────────

export async function migrateLegacyData() {
  try {
    const users = readJSON(KEYS.USERS, null, isArray);
    if (users) {
      let changed = false;
      for (const user of users) {
        if (isObject(user) && typeof user.password === 'string' && !user.passwordHash) {
          user.salt = randomSalt();
          user.passwordHash = await derivePasswordHash(user.password, user.salt);
          delete user.password;
          changed = true;
        }
      }
      if (changed) writeJSON(KEYS.USERS, users);
    }
    const session = readJSON(KEYS.SESSION, null, isObject);
    if (session && (session.password !== undefined || session.name !== undefined)) {
      writeJSON(KEYS.SESSION, { id: session.id, role: session.role });
    }
  } catch {
    // Migration is best effort; never block the app from starting.
  }
}
