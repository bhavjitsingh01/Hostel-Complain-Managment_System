import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import BrandMark from './BrandMark';
import ThemeToggle from './ThemeToggle';
import { ArrowRight } from '../utils/icons';

// Public site navigation. Every item is its own page (no in-page scrolling).
const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/features', label: 'Features' },
  { to: '/student', label: 'For Students' },
  { to: '/warden', label: 'For Wardens' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const { session, theme, toggleTheme } = useAppContext();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const linkClass = ({ isActive }) => (isActive ? 'pub-link active' : 'pub-link');

  return (
    <header className="pub-header">
      <nav className="pub-nav" aria-label="Primary navigation">
        <Link className="brand" to="/" aria-label="HostelHub home" onClick={close}>
          <BrandMark /><span>HostelHub</span>
        </Link>

        <ul className="pub-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}><NavLink to={item.to} end={item.end} className={linkClass}>{item.label}</NavLink></li>
          ))}
        </ul>

        <div className="pub-actions">
          {session ? (
            <Link className="button button-primary button-sm" to={`/${session.role}/dashboard`}>
              Dashboard <ArrowRight />
            </Link>
          ) : (
            <>
              <Link className="pub-login" to="/login">Log In</Link>
              <Link className="button button-primary button-sm" to="/register">Get Started <ArrowRight /></Link>
            </>
          )}
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>

        <div className="pub-mobile-controls">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <button
            type="button" className={`pub-burger${open ? ' open' : ''}`}
            aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="pub-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span></span><span></span>
          </button>
        </div>

        {open && (
          <div className="pub-menu" id="pub-menu">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass} onClick={close}>{item.label}</NavLink>
            ))}
            <div className="pub-menu-actions">
              {session ? (
                <Link className="button button-primary" to={`/${session.role}/dashboard`} onClick={close}>Dashboard <ArrowRight /></Link>
              ) : (
                <>
                  <Link className="button button-secondary" to="/login" onClick={close}>Log In</Link>
                  <Link className="button button-primary" to="/register" onClick={close}>Get Started <ArrowRight /></Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
