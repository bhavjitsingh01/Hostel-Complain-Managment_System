import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import BrandMark from './BrandMark';
import ThemeToggle from './ThemeToggle';
import { SignOut } from '../utils/icons';
import { getInitials } from '../utils/constants';
import { showToast } from './Toast';

export default function WardenNavbar() {
  const { session: user, theme, toggleTheme, logout } = useAppContext();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleSignOut() {
    setMenuOpen(false);
    await logout();
    showToast('You have been signed out.', 'info');
    navigate('/');
  }

  const displayName = user?.name || 'Warden';

  return (
    <header className="app-header">
      <nav className="app-nav" aria-label="Warden navigation">
        <NavLink className="brand" to="/warden/dashboard" aria-label="Go to dashboard">
          <BrandMark />
          <span>HostelHub</span>
        </NavLink>

        <div className="app-nav-links">
          <NavLink to="/warden/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            Home
          </NavLink>
          <NavLink to="/warden/complaints" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            Complaints
          </NavLink>
          <NavLink to="/warden/students" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            Students
          </NavLink>
          <NavLink to="/warden/announcements" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3zm-8.27 4a2 2 0 0 1-3.46 0"/></svg>
            Notices
          </NavLink>
          <NavLink to="/warden/maintenance" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
            Maintenance
          </NavLink>
        </div>

        <div className="app-nav-actions">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <NavLink to="/warden/profile" className="nav-avatar nav-avatar-warden" title={`Profile — ${displayName}`}>
            <span>{getInitials(displayName)}</span>
          </NavLink>
          <button className="nav-signout" onClick={handleSignOut} title="Sign out" aria-label="Sign out">
            <SignOut />
          </button>
        </div>

        <input className="menu-toggle" type="checkbox" id="warden-menu" checked={menuOpen} onChange={() => setMenuOpen(!menuOpen)} />
        <label className="menu-button" htmlFor="warden-menu" aria-label="Open menu">
          <span></span><span></span>
        </label>
        <div className="app-mobile-menu">
          <NavLink to="/warden/dashboard" onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/warden/complaints" onClick={() => setMenuOpen(false)}>Complaints</NavLink>
          <NavLink to="/warden/students" onClick={() => setMenuOpen(false)}>Students</NavLink>
          <NavLink to="/warden/announcements" onClick={() => setMenuOpen(false)}>Notices</NavLink>
          <NavLink to="/warden/maintenance" onClick={() => setMenuOpen(false)}>Maintenance</NavLink>
          <NavLink to="/warden/profile" onClick={() => setMenuOpen(false)}>Profile</NavLink>
          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <button className="button button-primary" style={{ flex: 1 }} onClick={handleSignOut}>Sign out</button>
          </div>
        </div>
      </nav>
    </header>
  );
}
