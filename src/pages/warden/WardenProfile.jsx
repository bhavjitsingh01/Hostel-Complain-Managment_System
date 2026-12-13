import { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../../context/AppContext';
import { getProfile, saveProfile, updateUser } from '../../utils/storage';
import { HOSTEL_BLOCKS, getInitials, isValidEmail } from '../../utils/constants';
import { showToast } from '../../components/Toast';

function validate(form) {
  const errors = {};
  if (!form.name.trim()) errors.name = 'Enter your full name.';
  if (!form.email.trim()) errors.email = 'Enter your email address.';
  else if (!isValidEmail(form.email)) errors.email = 'Enter a valid email, like name@university.edu.';
  if (form.phone.trim() && !/^[+\d][\d\s-]{6,17}$/.test(form.phone.trim())) errors.phone = 'Enter a valid phone number, like +91 98765 43210.';
  if (!form.designation.trim()) errors.designation = 'Enter your designation.';
  return errors;
}

export default function WardenProfile() {
  const { session: user, refreshSession } = useAppContext();
  const saving = useRef(false);
  const [form, setForm] = useState({
    name: user.name || '', email: user.email || '', phone: '', hostel: user.hostel || 'Block B', designation: 'Hostel Warden',
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getProfile().then((p) => { if (active && p) setForm((f) => ({ ...f, ...p })); }).catch(() => {});
    return () => { active = false; };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving.current) return;
    const found = validate(form);
    setErrors(found);
    const first = Object.keys(found).find((k) => found[k]);
    if (first) { document.getElementById(first)?.focus(); return; }

    saving.current = true;
    setBusy(true);
    try {
      await updateUser({ name: form.name, email: form.email, hostel: form.hostel });
      await saveProfile({ phone: form.phone.trim(), designation: form.designation.trim() });
      await refreshSession();
      showToast('Profile saved successfully.', 'success');
    } catch (err) {
      if (err.code === 'DUPLICATE') setErrors({ email: err.message });
      showToast(err.message || 'Could not save your profile.', 'error');
    } finally {
      saving.current = false;
      setBusy(false);
    }
  }

  const err = (name) => errors[name] && <span className="field-error" id={`${name}-error`} role="alert">{errors[name]}</span>;
  const inv = (name) => ({ 'aria-invalid': errors[name] ? 'true' : undefined, 'aria-describedby': errors[name] ? `${name}-error` : undefined });

  return (
    <main className="dash">
      <section className="dash-hero">
        <div>
          <p className="dash-eyebrow"><span className="eyebrow-dot"></span> WARDEN PORTAL · {user.hostel || 'BLOCK B'}</p>
          <h1>My <em>profile.</em></h1>
          <p>Manage your account details and the hostel block you look after.</p>
        </div>
      </section>

      <div className="student-layout">
        <div className="dashboard-main">
          <section className="dashboard-card" id="profile-main">
            <div className="card-heading">
              <div><span className="card-kicker">PERSONAL INFORMATION</span><h2>Account details</h2></div>
            </div>
            <form className="profile-form" onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="name">Full name</label>
                  <input id="name" name="name" type="text" maxLength={60} value={form.name} onChange={handleChange} {...inv('name')} />
                  {err('name')}
                </div>
                <div className="field">
                  <label htmlFor="employeeId">Employee ID</label>
                  <input id="employeeId" type="text" value={user.id} readOnly className="readonly-input" />
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="email">Email</label>
                  <input id="email" name="email" type="email" value={form.email} onChange={handleChange} {...inv('email')} />
                  {err('email')}
                </div>
                <div className="field">
                  <label htmlFor="phone">Phone number</label>
                  <input id="phone" name="phone" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={handleChange} {...inv('phone')} />
                  {err('phone')}
                </div>
              </div>
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="designation">Designation</label>
                  <input id="designation" name="designation" type="text" maxLength={60} value={form.designation} onChange={handleChange} {...inv('designation')} />
                  {err('designation')}
                </div>
                <div className="field">
                  <label htmlFor="hostel">Hostel block</label>
                  <select id="hostel" name="hostel" value={form.hostel} onChange={handleChange}>
                    {HOSTEL_BLOCKS.map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-submit">
                <button type="submit" className="button button-primary" disabled={busy}>
                  {busy ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </form>
          </section>
        </div>
        <aside className="dashboard-sidebar">
          <section className="dashboard-card">
            <div className="profile-summary">
              <div className="profile-avatar profile-avatar--warden">{getInitials(form.name)}</div>
              <div className="profile-summary-text">
                <strong>{form.name || 'Your name'}</strong>
                <span>{form.designation}</span>
              </div>
              <span className="status status-progress">Warden · {form.hostel}</span>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
