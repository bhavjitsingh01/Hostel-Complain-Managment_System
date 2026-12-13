import { useState, useEffect, useRef, useMemo } from 'react';
import { useAppContext } from '../../context/AppContext';
import { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from '../../utils/storage';
import { ANNOUNCEMENT_AUDIENCES, ANNOUNCEMENT_PRIORITIES, capitalize, formatDate } from '../../utils/constants';
import ConfirmDialog from '../../components/ConfirmDialog';
import FilterChips from '../../components/FilterChips';
import EmptyState from '../../components/EmptyState';
import { SkeletonList } from '../../components/Skeleton';
import { showToast } from '../../components/Toast';

const EMPTY_FORM = { title: '', message: '', audience: 'All residents', priority: 'normal' };
const TITLE_MAX = 100;
const MESSAGE_MAX = 600;

export default function WardenAnnouncements() {
  const { session: user } = useAppContext();
  const busy = useRef(false);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState('all');
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    let active = true;
    getAnnouncements()
      .then((data) => { if (active) setAnnouncements(data); })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }

  function startEdit(a) {
    setEditingId(a.id);
    setForm({ title: a.title, message: a.message || '', audience: ANNOUNCEMENT_AUDIENCES.includes(a.audience) ? a.audience : 'All residents', priority: a.priority || 'normal' });
    setErrors({});
    document.getElementById('ann-title')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('ann-title')?.focus();
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrors({});
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy.current) return;
    const found = {};
    if (!form.title.trim()) found.title = 'Enter a title.';
    if (!form.message.trim()) found.message = 'Enter the announcement message.';
    setErrors(found);
    if (found.title || found.message) {
      document.getElementById(found.title ? 'ann-title' : 'ann-message')?.focus();
      return;
    }

    busy.current = true;
    setSaving(true);
    try {
      if (editingId) {
        const updated = await updateAnnouncement(editingId, form);
        setAnnouncements((prev) => prev.map((a) => (a.id === editingId ? updated : a)));
        showToast('Announcement updated.', 'success');
      } else {
        const created = await createAnnouncement(form);
        setAnnouncements((prev) => [created, ...prev]);
        showToast('Announcement published.', 'success');
      }
      cancelEdit();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!toDelete || busy.current) return;
    busy.current = true;
    setSaving(true);
    try {
      await deleteAnnouncement(toDelete.id);
      setAnnouncements((prev) => prev.filter((a) => a.id !== toDelete.id));
      if (editingId === toDelete.id) cancelEdit();
      showToast('Announcement deleted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      busy.current = false;
      setSaving(false);
      setToDelete(null);
    }
  }

  const counts = useMemo(() => {
    const result = { all: announcements.length };
    announcements.forEach((a) => { result[a.priority] = (result[a.priority] || 0) + 1; });
    return result;
  }, [announcements]);

  const filtered = filter === 'all' ? announcements : announcements.filter((a) => a.priority === filter);
  const filterOptions = [{ value: 'all', label: 'All' }, ...ANNOUNCEMENT_PRIORITIES.map((p) => ({ value: p, label: capitalize(p) }))];

  return (
    <main className="management-shell">
      <section className="management-heading">
        <div>
          <p className="dash-eyebrow"><span className="eyebrow-dot"></span> WARDEN PORTAL · {user?.hostel || 'BLOCK B'}</p>
          <h1>Announcement <em>management.</em></h1>
          <p>Create, edit and remove announcements for hostel residents.</p>
        </div>
      </section>

      <section className="directory-kpis announcement-kpis">
        <div><span>Published</span><strong>{announcements.length}</strong></div>
        <div><span>Urgent</span><strong>{counts.urgent || 0}</strong></div>
        <div><span>Important</span><strong>{counts.important || 0}</strong></div>
      </section>

      <section className="announcement-layout">
        <article className="dashboard-card composer-card">
          <div className="card-heading">
            <div><span className="card-kicker">{editingId ? 'EDITING' : 'QUICK COMPOSER'}</span><h2>{editingId ? 'Edit announcement' : 'Create announcement'}</h2></div>
          </div>
          <form className="stacked-form" onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="ann-title">Title</label>
              <input id="ann-title" type="text" name="title" className="form-input" maxLength={TITLE_MAX} placeholder="e.g. Water supply maintenance on Saturday" value={form.title} onChange={handleChange}
                aria-invalid={errors.title ? 'true' : undefined} aria-describedby={errors.title ? 'ann-title-error' : undefined} />
              {errors.title && <span className="field-error" id="ann-title-error" role="alert">{errors.title}</span>}
            </div>
            <div className="field">
              <label htmlFor="ann-message">Message</label>
              <textarea id="ann-message" name="message" className="form-textarea" rows="5" maxLength={MESSAGE_MAX} placeholder="Write the announcement message…" value={form.message} onChange={handleChange}
                aria-invalid={errors.message ? 'true' : undefined} aria-describedby={errors.message ? 'ann-message-error' : undefined} />
              {errors.message ? <span className="field-error" id="ann-message-error" role="alert">{errors.message}</span> : <span className="field-hint">{form.message.length}/{MESSAGE_MAX}</span>}
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="ann-audience">Audience</label>
                <select id="ann-audience" name="audience" className="form-select" value={form.audience} onChange={handleChange}>
                  {ANNOUNCEMENT_AUDIENCES.map((a) => <option key={a}>{a}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="ann-priority">Priority</label>
                <select id="ann-priority" name="priority" className="form-select" value={form.priority} onChange={handleChange}>
                  {ANNOUNCEMENT_PRIORITIES.map((p) => <option key={p} value={p}>{capitalize(p)}</option>)}
                </select>
              </div>
            </div>
            <div className="composer-actions">
              {editingId && <button type="button" className="button button-secondary" onClick={cancelEdit} disabled={saving}>Cancel edit</button>}
              <button type="submit" className="button button-primary" disabled={saving}>
                {saving ? 'Saving…' : editingId ? 'Save changes' : 'Publish announcement'}
              </button>
            </div>
          </form>
        </article>

        <aside className="dashboard-card preview-card">
          <div className="card-heading"><div><span className="card-kicker">LIVE PREVIEW</span><h2>Student view</h2></div></div>
          <div className="notification-preview">
            <div className="preview-top">
              <span className="preview-icon">{form.priority === 'urgent' ? '!' : form.priority === 'important' ? '↑' : 'i'}</span>
              <div>
                <strong>{capitalize(form.priority)} announcement</strong>
                <small>{user?.name || 'Warden'} · Just now</small>
              </div>
            </div>
            <h3>{form.title || 'Announcement title'}</h3>
            <p>{form.message || 'Message will appear here…'}</p>
            <span className="preview-tag">{form.audience}</span>
          </div>
          <p className="preview-note">Students in the chosen audience will see this on their notice board.</p>
        </aside>
      </section>

      <section className="announcement-history">
        <div className="section-heading">
          <div><span className="card-kicker">COMMUNICATION HISTORY</span><h2>Recent announcements</h2></div>
          <FilterChips options={filterOptions} value={filter} onChange={setFilter} counts={counts} label="Priority filters" />
        </div>
        <div className="history-list">
          {loading ? (
            <SkeletonList rows={3} label="Loading announcements" />
          ) : filtered.length === 0 ? (
            <EmptyState icon="📢" title={announcements.length ? 'Nothing in this category' : 'No announcements yet'} message={announcements.length ? 'Try another priority filter.' : 'Use the composer above to publish your first announcement.'} />
          ) : filtered.map((a) => (
            <article key={a.id}>
              <span className={`priority-dot ${a.priority}`}></span>
              <div>
                <strong>{a.title}</strong>
                <small>{a.audience} · {formatDate(a.date)}{a.editedAt ? ' · edited' : ''}</small>
              </div>
              <div className="row-actions">
                <button type="button" className="button button-ghost button-sm" onClick={() => startEdit(a)} aria-label={`Edit ${a.title}`}>Edit</button>
                <button type="button" className="button button-ghost button-sm danger-text" onClick={() => setToDelete(a)} aria-label={`Delete ${a.title}`}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(toDelete)} danger busy={saving}
        title="Delete this announcement?"
        message={`“${toDelete?.title || ''}” will be removed from every student's notice board. This cannot be undone.`}
        confirmLabel="Delete announcement"
        onCancel={() => setToDelete(null)} onConfirm={confirmDelete}
      />
    </main>
  );
}
