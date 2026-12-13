import { useRef, useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ArrowRight } from '../utils/icons';
import { loginUser, registerUser } from '../utils/storage';
import { HOSTEL_BLOCKS, isValidEmail, isValidRoom } from '../utils/constants';
import { useAppContext } from '../context/AppContext';
import { showToast } from '../components/Toast';

const INITIAL_FORM = { name: '', email: '', password: '', confirm: '', room: '', hostel: 'Block B' };

function validate(form, { isSignup, isStudent }) {
  const errors = {};
  const email = form.email.trim();

  if (isSignup) {
    const name = form.name.trim();
    if (!name) errors.name = 'Enter your full name.';
    else if (name.length < 2) errors.name = 'Your name must be at least 2 characters.';
    else if (name.length > 60) errors.name = 'Your name must be 60 characters or fewer.';
  }

  if (!email) errors.email = 'Enter your email address.';
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email, like name@university.edu.';

  if (!form.password) errors.password = 'Enter your password.';
  else if (isSignup && form.password.length < 6) errors.password = 'Password must be at least 6 characters.';

  if (isSignup) {
    if (!form.confirm) errors.confirm = 'Confirm your password.';
    else if (form.password !== form.confirm) errors.confirm = 'Passwords do not match.';

    if (isStudent) {
      if (!form.room.trim()) errors.room = 'Enter your room number, for example B-204.';
      else if (!isValidRoom(form.room)) errors.room = 'Use letters, numbers and dashes only (up to 12 characters).';
    }
  }
  return errors;
}

export default function AuthPage() {
  const location = useLocation();
  const { session, login } = useAppContext();
  const submitting = useRef(false);

  const [role, action] = location.pathname.split('/').filter(Boolean); // e.g. ['student', 'login']
  const isSignup = action === 'signup';
  const isStudent = role === 'student';
  const roleLabel = isStudent ? 'Student' : 'Warden';

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [loading, setLoading] = useState(false);

  // Signed in (including right after a successful submit)? Leave the form,
  // returning to the page the visitor originally asked for when there is one.
  if (session) {
    const from = location.state?.from;
    const destination = session.role === role && from && from.startsWith(`/${role}/`) ? from : `/${session.role}/dashboard`;
    return <Navigate to={destination} replace />;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
    setFormError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting.current) return; // ignore repeated clicks while a request is running

    const found = validate(form, { isSignup, isStudent });
    setErrors(found);
    setFormError('');
    const firstField = Object.keys(found).find((k) => found[k]);
    if (firstField) {
      document.getElementById(firstField)?.focus();
      return;
    }

    submitting.current = true;
    setLoading(true);
    try {
      const user = isSignup
        ? await registerUser({
          name: form.name,
          email: form.email,
          password: form.password,
          role,
          room: isStudent ? form.room : null,
          hostel: form.hostel,
        })
        : await loginUser(form.email, form.password, role);

      if (!user) {
        setFormError('Incorrect email or password.');
        return;
      }

      await login(user);
      showToast(isSignup ? 'Account created successfully!' : `Welcome back, ${user.name.split(' ')[0]}!`, 'success');
    } catch (err) {
      setFormError(err.message || 'Something went wrong. Please try again.');
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  }

  // Shared props for each input so errors are announced to screen readers.
  const fieldProps = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: handleChange,
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });
  const fieldError = (name) => errors[name] && <span className="field-error" id={`${name}-error`} role="alert">{errors[name]}</span>;

  return (
    <div className="page-layout">
      <Navbar />
      <main className="login-page" id="main-content">
        <section className="login-card glass-strong" aria-labelledby="auth-title">
          <h1 id="auth-title">{roleLabel} sign <em>{isSignup ? 'up.' : 'in.'}</em></h1>
          <p className="login-subtitle">
            {isSignup
              ? `Join HostelHub as a ${roleLabel.toLowerCase()} to manage hostel complaints.`
              : `Sign in with your ${roleLabel.toLowerCase()} credentials to continue.`}
          </p>

          {formError && <div className="form-alert" role="alert">{formError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            {isSignup && (
              <div className="form-group">
                <label htmlFor="name">Full name</label>
                <div className="input-wrapper">
                  <input type="text" placeholder="Your full name" autoComplete="name" maxLength={60} {...fieldProps('name')} />
                </div>
                {fieldError('name')}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <div className="input-wrapper">
                <input type="email" placeholder="you@university.edu" autoComplete="email" {...fieldProps('email')} />
              </div>
              {fieldError('email')}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <div className="input-wrapper">
                <input type="password" placeholder={isSignup ? 'Create a password' : 'Enter your password'} autoComplete={isSignup ? 'new-password' : 'current-password'} {...fieldProps('password')} />
              </div>
              {fieldError('password')}
              {isSignup && !errors.password && <span className="field-hint">At least 6 characters</span>}
            </div>

            {isSignup && (
              <>
                <div className="form-group">
                  <label htmlFor="confirm">Confirm password</label>
                  <div className="input-wrapper">
                    <input type="password" placeholder="Confirm your password" autoComplete="new-password" {...fieldProps('confirm')} />
                  </div>
                  {fieldError('confirm')}
                </div>

                <div className="form-group">
                  <label htmlFor="hostel">Hostel block</label>
                  <div className="input-wrapper">
                    <select {...fieldProps('hostel')}>
                      {HOSTEL_BLOCKS.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                </div>

                {isStudent && (
                  <div className="form-group">
                    <label htmlFor="room">Room number</label>
                    <div className="input-wrapper">
                      <input type="text" placeholder="e.g. B-204" maxLength={12} {...fieldProps('room')} />
                    </div>
                    {fieldError('room')}
                  </div>
                )}
              </>
            )}

            <button type="submit" className="button button-primary button-lg button-full" disabled={loading}>
              <span className="btn-text">{loading ? 'Please wait…' : (isSignup ? 'Create account' : 'Sign in')}</span>
              {!loading && <ArrowRight />}
            </button>
          </form>

          <p className="demo-note">
            Demo build: accounts and complaints are saved only in this browser, so this sign-in is for demonstration and is not secure multi-user authentication.
          </p>

          <p className="back-home">
            <Link to={isSignup ? '/register' : '/login'}>← Back to role selection</Link>
          </p>

          {isSignup ? (
            <p className="signup-link">Already have an account? <Link to={`/${role}/login`}>Sign in</Link></p>
          ) : (
            <p className="signup-link">Don't have an account? <Link to={`/${role}/signup`}>Create account</Link></p>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
