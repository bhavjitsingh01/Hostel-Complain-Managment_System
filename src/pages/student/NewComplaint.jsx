import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { createComplaint } from '../../utils/storage';
import { CATEGORIES, PRIORITIES, HOSTEL_BLOCKS, capitalize, isValidRoom } from '../../utils/constants';
import { MAX_PHOTOS } from '../../utils/images';
import PhotoUploader from '../../components/PhotoUploader';
import { showToast } from '../../components/Toast';

const TITLE_MAX = 100;
const DESCRIPTION_MIN = 10;
const DESCRIPTION_MAX = 1000;

function validate(form) {
  const errors = {};
  if (!form.category) errors.category = 'Choose a complaint category.';
  if (!form.title.trim()) errors.title = 'Enter a short title for the problem.';
  const description = form.description.trim();
  if (!description) errors.description = 'Describe the problem so the warden knows what to fix.';
  else if (description.length < DESCRIPTION_MIN) errors.description = `Add a little more detail (at least ${DESCRIPTION_MIN} characters).`;
  if (form.hostel !== 'Common Area') {
    if (!form.room.trim()) errors.room = 'Enter your room number, for example B-204.';
    else if (!isValidRoom(form.room)) errors.room = 'Use letters, numbers and dashes only (up to 12 characters).';
  }
  return errors;
}

export default function NewComplaint() {
  const { session: user } = useAppContext();
  const navigate = useNavigate();
  const submitting = useRef(false);
  const [form, setForm] = useState({
    category: '', title: '', description: '', hostel: user?.hostel || 'Block B',
    room: user?.room || '', location: '', priority: 'medium',
  });
  const [photos, setPhotos] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }

  const review = {
    category: form.category || '—',
    title: form.title.trim() || '—',
    location: `${form.hostel}${form.room ? ' · ' + form.room : ''}`,
    priority: capitalize(form.priority),
    photos: photos.length ? `${photos.length} attached` : 'None',
  };

  const errorFor = (name) => errors[name] && <span className="field-error" id={`${name}-error`} role="alert">{errors[name]}</span>;
  const invalidProps = (name) => ({
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting.current) return; // block double clicks / repeated Enter presses

    const found = validate(form);
    setErrors(found);
    const firstField = Object.keys(found).find((k) => found[k]);
    if (firstField) {
      document.getElementById(firstField)?.focus();
      showToast(found[firstField], 'error');
      return;
    }

    submitting.current = true;
    setLoading(true);
    try {
      const complaint = await createComplaint({ ...form, images: photos });
      showToast(`"${complaint.title}" submitted successfully.`, 'success');
      navigate(`/student/complaints/${complaint.id}`);
    } catch (err) {
      showToast(err.message || 'Could not submit your complaint. Please try again.', 'error');
      if (err.code === 'DUPLICATE') setErrors({ title: 'You already have an open complaint with this title.' });
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  return (
    <main className="complaint-shell" style={{ maxWidth: '900px' }}>
      <div className="complaint-header" style={{ paddingBottom: 'var(--space-6)', borderBottom: '1px solid var(--border)', marginBottom: 'var(--space-8)' }}>
        <p className="dash-eyebrow"><span className="eyebrow-dot"></span> NEW COMPLAINT</p>
        <h1>Tell us what's <em>wrong.</em></h1>
        <p className="complaint-subtitle">Give us a few details and your complaint will be routed to the right hostel team.</p>
      </div>

      <form className="complaint-form" onSubmit={handleSubmit} noValidate>
        {/* Section 1 */}
        <section className="complaint-section" style={{ padding: 'var(--space-7)' }}>
          <div className="section-header">
            <span className="section-number">01</span>
            <div className="section-titles"><h2>What happened?</h2><p>Choose a category and describe the issue.</p></div>
          </div>
          <div className="section-grid" style={{ gap: 'var(--space-6)' }}>
            <div className="field">
              <label htmlFor="category">Complaint category</label>
              <select id="category" name="category" className="form-select" value={form.category} onChange={handleChange} {...invalidProps('category')}>
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              {errorFor('category')}
            </div>
            <div className="field">
              <label htmlFor="title">Complaint title</label>
              <input id="title" name="title" type="text" maxLength={TITLE_MAX} placeholder="e.g. Water leaking from bathroom ceiling" className="form-input" value={form.title} onChange={handleChange} {...invalidProps('title')} />
              {errorFor('title') || <span className="field-hint">A brief, descriptive title · {form.title.length}/{TITLE_MAX}</span>}
            </div>
          </div>
          <div className="field" style={{ marginTop: 'var(--space-6)' }}>
            <label htmlFor="description">Describe the issue</label>
            <textarea id="description" name="description" className="form-textarea" rows="5" maxLength={DESCRIPTION_MAX} placeholder="Provide details about the problem, when it started, and how it affects you…" value={form.description} onChange={handleChange} {...invalidProps('description')} />
            {errorFor('description') || <span className="field-hint">{form.description.length}/{DESCRIPTION_MAX}</span>}
          </div>
        </section>

        {/* Section 2 */}
        <section className="complaint-section" style={{ padding: 'var(--space-7)' }}>
          <div className="section-header">
            <span className="section-number">02</span>
            <div className="section-titles"><h2>Where is it?</h2><p>Help us locate the problem.</p></div>
          </div>
          <div className="section-grid" style={{ gap: 'var(--space-6)' }}>
            <div className="field">
              <label htmlFor="hostel">Hostel block</label>
              <select id="hostel" name="hostel" className="form-select" value={form.hostel} onChange={handleChange}>
                {[...HOSTEL_BLOCKS, 'Common Area'].map((b) => <option key={b} value={b}>{b}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="room">Room number{form.hostel === 'Common Area' ? ' (optional)' : ''}</label>
              <input id="room" name="room" type="text" maxLength={12} className="form-input" placeholder="e.g. B-204" value={form.room} onChange={handleChange} {...invalidProps('room')} />
              {errorFor('room')}
            </div>
          </div>
          <div className="field" style={{ marginTop: 'var(--space-4)' }}>
            <label htmlFor="location">Specific location (optional)</label>
            <input id="location" name="location" type="text" maxLength={80} className="form-input" placeholder="e.g. Bathroom, corridor outside room, common room" value={form.location} onChange={handleChange} />
          </div>
        </section>

        {/* Section 3 - Priority */}
        <section className="complaint-section" style={{ padding: 'var(--space-7)' }}>
          <div className="section-header">
            <span className="section-number">03</span>
            <div className="section-titles"><h2>How urgent is it?</h2><p>Set the priority level.</p></div>
          </div>
          <div className="priority-grid" role="radiogroup" aria-label="Priority">
            {PRIORITIES.map((p) => (
              <label key={p} className={`priority-option${form.priority === p ? ' priority-selected' : ''}`}>
                <input type="radio" name="priority" value={p} checked={form.priority === p} onChange={handleChange} />
                <span>{capitalize(p)}</span>
              </label>
            ))}
          </div>
        </section>

        {/* Section 4 - Photos */}
        <section className="complaint-section" style={{ padding: 'var(--space-7)' }}>
          <div className="section-header">
            <span className="section-number">04</span>
            <div className="section-titles"><h2>Add photos as evidence</h2><p>Optional — attach up to {MAX_PHOTOS} photos of the problem, such as broken furniture, leaks or damage.</p></div>
          </div>
          <PhotoUploader photos={photos} onChange={setPhotos} disabled={loading} />
        </section>

        {/* Review Panel */}
        <section className="complaint-section review-section" style={{ padding: 'var(--space-7)', background: 'var(--surface-secondary)', borderRadius: 'var(--radius-lg)' }}>
          <div className="section-header" style={{ marginBottom: 'var(--space-6)' }}>
            <span className="section-number" style={{ background: 'var(--success)', color: '#fff' }}>✓</span>
            <div className="section-titles"><h2>Review your complaint</h2></div>
          </div>
          <div className="review-summary">
            {[['Category', 'category'], ['Title', 'title'], ['Location', 'location'], ['Priority', 'priority'], ['Photos', 'photos']].map(([label, key]) => (
              <div key={key} className="review-summary-item">
                <span className="review-summary-label">{label}</span>
                <p className="review-value" data-review={key}>{review[key]}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="form-actions">
          <button type="button" className="button button-secondary" onClick={() => navigate('/student/complaints')} disabled={loading}>Cancel</button>
          <button type="submit" className="button button-primary" disabled={loading}>
            {loading ? 'Submitting…' : 'Submit complaint'}
          </button>
        </div>
      </form>
    </main>
  );
}
