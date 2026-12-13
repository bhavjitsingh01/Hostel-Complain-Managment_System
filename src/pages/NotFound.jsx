import { Link } from 'react-router-dom';
import BrandMark from '../components/BrandMark';

export default function NotFound() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 'var(--space-6)',
      padding: 'var(--space-8)',
      textAlign: 'center',
      background: 'var(--surface)',
    }}>
      <Link className="brand" to="/" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', textDecoration: 'none', marginBottom: 'var(--space-4)' }}>
        <BrandMark />
        <span style={{ fontWeight: 700, fontSize: 'var(--text-xl)', color: 'var(--text-primary)' }}>HostelHub</span>
      </Link>

      <p className="eyebrow"><span className="eyebrow-dot"></span> ERROR 404</p>
      <h1 style={{ fontSize: 'clamp(3rem, 10vw, 7rem)', fontWeight: 700, lineHeight: 1, letterSpacing: '-0.04em', color: 'var(--text-primary)' }}>
        Page not <em>found.</em>
      </h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', fontSize: 'var(--text-lg)' }}>
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', justifyContent: 'center' }}>
        <Link to="/" className="button button-primary">← Back to Home</Link>
        <Link to="/login" className="button button-secondary">Sign In</Link>
      </div>
    </div>
  );
}
