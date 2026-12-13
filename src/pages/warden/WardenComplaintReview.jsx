import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import StatusBadge from '../../components/StatusBadge';
import TitleAccent from '../../components/TitleAccent';
import EvidenceGallery from '../../components/EvidenceGallery';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import { SkeletonList } from '../../components/Skeleton';
import { showToast } from '../../components/Toast';
import { getComplaintById, updateComplaintStatus, getMaintenance, assignComplaintToJob } from '../../utils/storage';
import {
  STATUS_OPTIONS, MAINTENANCE_CATEGORIES, MAINTENANCE_STATUS, CATEGORY_TO_TRADE,
  NEEDS_ACTION_STATUSES, capitalize, formatDate, formatDateTime, statusLabel,
} from '../../utils/constants';

export default function WardenComplaintReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const busyRef = useRef(false);
  const [complaint, setComplaint] = useState(null);
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newStatus, setNewStatus] = useState('');
  const [remarks, setRemarks] = useState('');
  const [remarksError, setRemarksError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmReject, setConfirmReject] = useState(false);
  const [assign, setAssign] = useState({ category: 'General', assigned: '', eta: '' });
  const [assignError, setAssignError] = useState('');

  const load = useCallback(async () => {
    const c = await getComplaintById(id);
    setComplaint(c);
    if (c) {
      setNewStatus(c.status);
      setAssign((a) => ({ ...a, category: CATEGORY_TO_TRADE[c.category] || 'General' }));
      const jobs = await getMaintenance();
      setJob(jobs.find((j) => j.complaintId === c.id) || null);
    }
  }, [id]);

  useEffect(() => {
    let active = true;
    load()
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [load]);

  async function applyStatus(status) {
    if (busyRef.current) return;
    if (status === 'rejected' && !remarks.trim()) {
      setRemarksError('Add a short reason so the student knows why the complaint was rejected.');
      document.getElementById('warden-remarks')?.focus();
      setConfirmReject(false);
      return;
    }
    busyRef.current = true;
    setSaving(true);
    try {
      const updated = await updateComplaintStatus(id, { status, remarks });
      setComplaint(updated);
      setNewStatus(updated.status);
      setRemarks('');
      setRemarksError('');
      showToast(`Status updated to “${statusLabel(updated.status)}”.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      busyRef.current = false;
      setSaving(false);
      setConfirmReject(false);
    }
  }

  async function handleAssign(e) {
    e.preventDefault();
    if (busyRef.current) return;
    if (!assign.assigned.trim()) {
      setAssignError('Enter who is responsible, for example “Plumbing Team 02”.');
      return;
    }
    busyRef.current = true;
    setSaving(true);
    try {
      const result = await assignComplaintToJob(id, assign);
      setComplaint(result.complaint);
      setJob(result.job);
      setAssignError('');
      showToast('Maintenance task assigned.', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      busyRef.current = false;
      setSaving(false);
    }
  }

  if (loading) return <main className="dash"><SkeletonList rows={3} label="Loading complaint" /></main>;
  if (!complaint) return (
    <main className="dash">
      <EmptyState icon="🔎" title="Complaint not found" message="This complaint may have been removed or the link is incorrect.">
        <Link to="/warden/complaints" className="button button-primary">← Back to complaints</Link>
      </EmptyState>
    </main>
  );

  const needsDecision = NEEDS_ACTION_STATUSES.includes(complaint.status);
  const unchanged = newStatus === complaint.status && !remarks.trim();

  return (
    <main className="dash">
      <Link className="back-link" to="/warden/complaints">← Back to action queue</Link>

      <section className="review-heading">
        <div>
          <p className="dash-eyebrow"><span className="eyebrow-dot"></span> REVIEW · #{complaint.id}</p>
          <h1><TitleAccent title={complaint.title} /></h1>
          <p>Reported by {complaint.studentName} · Room {complaint.room || '—'} · {formatDate(complaint.date)}</p>
        </div>
        <StatusBadge status={complaint.status} large />
      </section>

      <div className="review-grid">
        <section className="review-main">
          <div className="detail-card">
            <div className="detail-card-title"><span>DESCRIPTION</span><strong>Student's report</strong></div>
            <p className="detail-text">{complaint.description}</p>
          </div>

          <div className="detail-card">
            <div className="detail-card-title">
              <span>PHOTO EVIDENCE</span>
              <strong>{complaint.images.length ? `${complaint.images.length} attached photo${complaint.images.length === 1 ? '' : 's'}` : 'No photos attached'}</strong>
            </div>
            {complaint.images.length > 0
              ? <EvidenceGallery images={complaint.images} complaintTitle={complaint.title} />
              : <p className="detail-text muted">The student did not attach any photographs.</p>}
          </div>

          <div className="detail-card">
            <div className="detail-card-title"><span>DECISION</span><strong>Review and update this complaint</strong></div>

            {needsDecision && (
              <div className="decision-actions" role="group" aria-label="Quick decision">
                <button type="button" className="button button-primary" disabled={saving} onClick={() => applyStatus('approved')}>Accept complaint</button>
                <button type="button" className="button button-danger-outline" disabled={saving} onClick={() => {
                  if (!remarks.trim()) { setRemarksError('Add a short reason so the student knows why the complaint was rejected.'); document.getElementById('warden-remarks')?.focus(); return; }
                  setConfirmReject(true);
                }}>Reject complaint</button>
              </div>
            )}

            <div className="stacked-form">
              <div className="field">
                <label htmlFor="status-select">Status</label>
                <select id="status-select" className="form-select" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
                  {STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="warden-remarks">Remarks for the student {newStatus === 'rejected' ? '(required)' : '(optional)'}</label>
                <textarea
                  id="warden-remarks" className="form-textarea" rows="3" maxLength={500}
                  placeholder="Explain the decision or what happens next. The student can read this."
                  value={remarks}
                  aria-invalid={remarksError ? 'true' : undefined}
                  aria-describedby={remarksError ? 'remarks-error' : undefined}
                  onChange={(e) => { setRemarks(e.target.value); setRemarksError(''); }}
                />
                {remarksError && <span className="field-error" id="remarks-error" role="alert">{remarksError}</span>}
              </div>
              <div className="detail-actions-row">
                <button
                  type="button" className="button button-primary" disabled={saving || unchanged}
                  onClick={() => (newStatus === 'rejected' ? (remarks.trim() ? setConfirmReject(true) : setRemarksError('Add a short reason so the student knows why the complaint was rejected.')) : applyStatus(newStatus))}
                >
                  {saving ? 'Saving…' : 'Update status'}
                </button>
                <button type="button" className="button button-secondary" onClick={() => navigate('/warden/complaints')}>Back to list</button>
              </div>
            </div>
          </div>

          <div className="detail-card">
            <div className="detail-card-title"><span>MAINTENANCE</span><strong>{job ? 'Task assigned' : 'Assign a maintenance task'}</strong></div>
            {job ? (
              <dl className="detail-list">
                {[['Task', job.title], ['Assigned to', job.assigned], ['Trade', job.category], ['Job status', MAINTENANCE_STATUS[job.status] || job.status], ['ETA', formatDate(job.eta)]].map(([k, v]) => (
                  <div key={k} className="detail-row"><dt>{k}</dt><dd>{v}</dd></div>
                ))}
              </dl>
            ) : (
              <form className="stacked-form" onSubmit={handleAssign} noValidate>
                <div className="form-grid">
                  <div className="field">
                    <label htmlFor="assign-category">Trade</label>
                    <select id="assign-category" className="form-select" value={assign.category} onChange={(e) => setAssign((a) => ({ ...a, category: e.target.value }))}>
                      {MAINTENANCE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="assign-eta">Expected completion</label>
                    <input id="assign-eta" type="date" className="form-input" value={assign.eta} onChange={(e) => setAssign((a) => ({ ...a, eta: e.target.value }))} />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="assign-to">Assign to</label>
                  <input
                    id="assign-to" type="text" maxLength={60} className="form-input" placeholder="e.g. Plumbing Team 02" value={assign.assigned}
                    aria-invalid={assignError ? 'true' : undefined} aria-describedby={assignError ? 'assign-error' : undefined}
                    onChange={(e) => { setAssign((a) => ({ ...a, assigned: e.target.value })); setAssignError(''); }}
                  />
                  {assignError && <span className="field-error" id="assign-error" role="alert">{assignError}</span>}
                </div>
                <div className="detail-actions-row">
                  <button type="submit" className="button button-secondary" disabled={saving}>Assign task</button>
                </div>
              </form>
            )}
          </div>
        </section>

        <aside className="review-side">
          <div className="detail-card">
            <div className="detail-card-title"><span>COMPLAINT DETAILS</span></div>
            <dl className="detail-list">
              {[
                ['Category', complaint.category],
                ['Priority', capitalize(complaint.priority)],
                ['Student', complaint.studentName],
                ['Room', complaint.room || '—'],
                ['Block', complaint.hostel],
                ['Location', complaint.location || '—'],
                ['Submitted', formatDate(complaint.date)],
                ['Status', statusLabel(complaint.status)],
              ].map(([k, v]) => (
                <div key={k} className="detail-row"><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </div>

          <div className="detail-card">
            <div className="detail-card-title"><span>HISTORY</span><strong>Status changes</strong></div>
            <ol className="status-history">
              {[...complaint.statusHistory].reverse().map((h) => (
                <li key={`${h.at}-${h.status}`}>
                  <strong>{statusLabel(h.status)}</strong>
                  <span>{formatDateTime(h.at)} · {h.by || '—'}</span>
                  {h.note && <p>{h.note}</p>}
                </li>
              ))}
            </ol>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmReject}
        danger
        busy={saving}
        title="Reject this complaint?"
        message="The student will see the status “Rejected” along with your remarks. You can change the status later if you need to."
        confirmLabel="Reject complaint"
        onCancel={() => setConfirmReject(false)}
        onConfirm={() => applyStatus('rejected')}
      />
    </main>
  );
}
