import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ArrowRight } from '../utils/icons';

// mode is 'signup' (/register) or 'signin' (/login)
export default function RoleSelection({ mode }) {
  const isSignup = mode === 'signup';

  return (
    <div className="page-layout">
      <Navbar />
      <main className="login-page" id="main-content">
        <section className="login-card glass-strong" style={{ maxWidth: '480px' }}>
          <h1>{isSignup ? 'Create your' : 'Welcome'} <em>account.</em></h1>
          <p className="login-subtitle">
            {isSignup ? 'Choose your role to get started.' : 'Select your role to sign in.'}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', marginTop: 'var(--space-6)' }}>
            <Link
              to={`/${isSignup ? 'student/signup' : 'student/login'}`}
              className="button button-primary button-lg"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <span>
                <strong style={{ display: 'block' }}>Student</strong>
                <small style={{ fontWeight: 400, opacity: 0.8 }}>Report and track hostel complaints</small>
              </span>
              <ArrowRight />
            </Link>

            <Link
              to={`/${isSignup ? 'warden/signup' : 'warden/login'}`}
              className="button button-secondary button-lg"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <span>
                <strong style={{ display: 'block' }}>Warden</strong>
                <small style={{ fontWeight: 400, opacity: 0.8 }}>Manage residents and complaints</small>
              </span>
              <ArrowRight />
            </Link>
          </div>

          <p className="back-home" style={{ marginTop: 'var(--space-6)' }}>
            <Link to="/">← Back to home</Link>
          </p>

          {isSignup ? (
            <p className="signup-link">Already have an account? <Link to="/login">Sign in</Link></p>
          ) : (
            <p className="signup-link">Don't have an account? <Link to="/register">Create account</Link></p>
          )}
        </section>
      </main>
      <Footer />
    </div>
  );
}
