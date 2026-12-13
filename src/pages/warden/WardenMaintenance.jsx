import { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getMaintenance, addMaintenanceJob, updateMaintenanceJob, deleteMaintenanceJob } from '../../utils/storage';
import { MAINTENANCE_CATEGORIES, MAINTENANCE_STATUS, formatDate } from '../../utils/constants';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { SkeletonList } from '../../components/Skeleton';
import { showToast } from '../../components/Toast';
import { Plus } from '../../utils/icons';

const EMPTY_JOB = { title: '', category: 'General', location: '', assigned: '', status: 'assigned', eta: '' };

export default function WardenMaintenance() {
  const busy = useRef(false);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  useEffect(() => {
    let active = true;
    getMaintenance()
      .then((data) => { if (active) setJobs(data); })
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }

  function openNew() {
    setEditingId(null);
    setForm(EMPTY_JOB);
    setErrors({});
    setShowForm(true);
  }

  function openEdit(job) {
    setEditingId(job.id);
    setForm({ title: job.title, category: job.category || 'General', location: job.location || '', assigned: job.assigned || '', status: job.status, eta: /^\d{4}-\d{2}-\d{2}$/.test(job.eta || '') ? job.eta : '' });
    setErrors({});
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_JOB);
    setErrors({});
  }

  async function handleSave(e) {
    e.preventDefault();
    if (busy.current) return;
    const found = {};
    if (!form.title.trim()) found.title = 'Enter a job title.';
    if (!form.location.trim()) found.location = 'Enter where the work is, for example B-204.';
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) { document.getElementById(`job-${first}`)?.focus(); return; }

    busy.current = true;
    setSaving(true);
    try {
      if (editingId) {
        const updated = await updateMaintenanceJob(editingId, form);
        setJobs((prev) => prev.map((j) => (j.id === editingId ? updated : j)));
        showToast('Maintenance job updated.', 'success');
      } else {
        const created = await addMaintenanceJob(form);
        setJobs((prev) => [created, ...prev]);
        showToast('Maintenance job added.', 'success');
      }
      closeForm();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  async function handleStatusChange(id, status) {
    try {
      const updated = await updateMaintenanceJob(id, { status });
      setJobs((prev) => prev.map((j) => (j.id === id ? updated : j)));
      showToast('Job status updated.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  async function confirmDelete() {
    if (!toDelete || busy.current) return;
    busy.current = true;
    setSaving(true);
    try {
      await deleteMaintenanceJob(toDelete.id);
      setJobs((prev) => prev.filter((j) => j.id !== toDelete.id));
      showToast('Maintenance job deleted.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      busy.current = false;
      setSaving(false);
      setToDelete(null);
    }
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return jobs.filter((j) => {
      const matchSearch = !q || [j.title, j.location, j.assigned, j.category].some((v) => String(v || '').toLowerCase().includes(q));
      return matchSearch && (statusFilter === 'all' || j.status === statusFilter);
    });
  }, [jobs, search, statusFilter]);

  const completed = jobs.filter((j) => j.status === 'completed').length;
  const active = jobs.length - completed;

  return (
    <main className="management-shell">
      <section className="management-heading">
        <div>
          <p className="dash-eyebrow"><span className="eyebrow-dot"></span> WARDEN PORTAL</p>
          <h1>Maintenance <em>jobs.</em></h1>
          <p>Track and coordinate maintenance work across the hostel.</p>
        </div>
        <button type="button" className="button button-primary" onClick={openNew}>
          New job <Plus />
        </button>
      </section>

      <section className="directory-kpis">
        <div><span>Active jobs</span><strong>{active}</strong></div>
        <div><span>Completed</span><strong>{completed}</strong></div>
        <div><span>Total</span><strong>{jobs.length}</strong></div>
      </section>

      {showForm && (
        <section className="dashboard-card" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="card-heading"><div><span className="card-kicker">{editingId ? 'EDIT JOB' : 'NEW JOB'}</span><h2>{editingId ? 'Edit maintenance job' : 'Add maintenance job'}</h2></div></div>
          <form onSubmit={handleSave} noValidate>
            <div className="job-form-grid">
              <div className="field">
                <label htmlFor="job-title">Job title</label>
                <input id="job-title" name="title" type="text" maxLength={80} placeholder="e.g. Fix pipe leak" value={form.title} onChange={handleChange} className="form-input"
                  aria-invalid={errors.title ? 'true' : undefined} aria-describedby={errors.title ? 'job-title-error' : undefined} />
                {errors.title && <span className="field-error" id="job-title-error" role="alert">{errors.title}</span>}
              </div>
              <div className="field">
                <label htmlFor="job-location">Location</label>
                <input id="job-location" name="location" type="text" maxLength={60} placeholder="e.g. B-204" value={form.location} onChange={handleChange} className="form-input"
                  aria-invalid={errors.location ? 'true' : undefined} aria-describedby={errors.location ? 'job-location-error' : undefined} />
                {errors.location && <span className="field-error" id="job-location-error" role="alert">{errors.location}</span>}
              </div>
              <div className="field">
                <label htmlFor="job-assigned">Assigned to</label>
                <input id="job-assigned" name="assigned" type="text" maxLength={60} placeholder="e.g. Plumbing Team 02" value={form.assigned} onChange={handleChange} className="form-input" />
              </div>
              <div className="field">
                <label htmlFor="job-eta">Expected completion</label>
                <input id="job-eta" name="eta" type="date" value={form.eta} onChange={handleChange} className="form-input" />
              </div>
              <div className="field">
                <label htmlFor="job-category">Category</label>
                <select id="job-category" name="category" value={form.category} onChange={handleChange} className="form-select">
                  {MAINTENANCE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="job-status">Status</label>
                <select id="job-status" name="status" value={form.status} onChange={handleChange} className="form-select">
                  {Object.entries(MAINTENANCE_STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
            </div>
            <div className="detail-actions-row" style={{ paddingTop: 'var(--space-4)' }}>
              <button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : editingId ? 'Save changes' : 'Add job'}</button>
              <button type="button" className="button button-secondary" onClick={closeForm} disabled={saving}>Cancel</button>
            </div>
          </form>
        </section>
      )}

      <section className="directory-card">
        <div className="directory-toolbar">
          <div className="search-box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" aria-hidden="true">
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input type="search" placeholder="Search jobs…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search maintenance jobs" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter by status">
            <option value="all">All statuses</option>
            {Object.entries(MAINTENANCE_STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>

        {loading ? (
          <SkeletonList rows={3} label="Loading maintenance jobs" />
        ) : filtered.length === 0 ? (
          <EmptyState icon="🔧" title={jobs.length ? 'No matching jobs' : 'No maintenance jobs yet'} message={jobs.length ? 'Try a different search or status.' : 'Add a job here, or assign one from a complaint’s review page.'}>
            {!jobs.length && <button type="button" className="button button-primary" onClick={openNew}>Add the first job</button>}
          </EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="student-table">
              <thead>
                <tr><th>Job</th><th>Category</th><th>Assigned to</th><th>Status</th><th>ETA</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map((j) => (
                  <tr key={j.id}>
                    <td>
                      <div className="person-cell">
                        <span className="table-avatar" style={{ background: 'var(--info-light)', color: 'var(--info)' }}>{j.category?.charAt(0) || 'G'}</span>
                        <div>
                          <strong>{j.title}</strong>
                          <small>{j.location}{j.complaintId && <> · <Link to={`/warden/complaints/${j.complaintId}`}>#{j.complaintId}</Link></>}</small>
                        </div>
                      </div>
                    </td>
                    <td>{j.category}</td>
                    <td>{j.assigned || '—'}</td>
                    <td>
                      <select className="inline-select" value={j.status} onChange={(e) => handleStatusChange(j.id, e.target.value)} aria-label={`Status for ${j.title}`}>
                        {Object.entries(MAINTENANCE_STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                      </select>
                    </td>
                    <td>{j.eta ? formatDate(j.eta) : '—'}</td>
                    <td>
                      <div className="row-actions">
                        <button type="button" className="button button-ghost button-sm" onClick={() => openEdit(j)} aria-label={`Edit ${j.title}`}>Edit</button>
                        <button type="button" className="button button-ghost button-sm danger-text" onClick={() => setToDelete(j)} aria-label={`Delete ${j.title}`}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(toDelete)} danger busy={saving}
        title="Delete this maintenance job?"
        message={`“${toDelete?.title || ''}” will be removed${toDelete?.complaintId ? ' and unlinked from its complaint' : ''}. This cannot be undone.`}
        confirmLabel="Delete job"
        onCancel={() => setToDelete(null)} onConfirm={confirmDelete}
      />
    </main>
  );
}
