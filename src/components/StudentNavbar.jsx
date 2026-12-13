import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import BrandMark from './BrandMark';
import ThemeToggle from './ThemeToggle';
import { SignOut } from '../utils/icons';
import { getInitials } from '../utils/constants';
import { showToast } from './Toast';

export default function StudentNavbar() {
  const { session: user, theme, toggleTheme, logout } = useAppContext();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleSignOut() {
    setMenuOpen(false);
    await logout();
    showToast('You have been signed out.', 'info');
    navigate('/');
  }

  const firstName = user?.name?.split(' ')[0] || 'Student';

  return (
    <header className="app-header">
      <nav className="app-nav" aria-label="Student navigation">
        {/* Brand */}
        <NavLink className="brand" to="/student/dashboard" aria-label="Go to dashboard">
          <BrandMark />
          <span>HostelHub</span>
        </NavLink>

        {/* Center nav links */}
        <div className="app-nav-links">
          <NavLink to="/student/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            Home
          </NavLink>
          <NavLink to="/student/complaints" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            Complaints
          </NavLink>
          <NavLink to="/student/announcements" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 17H2a3 3 0 0 0 3-3V9a7 7 0 0 1 14 0v5a3 3 0 0 0 3 3zm-8.27 4a2 2 0 0 1-3.46 0"/></svg>
            Notices
          </NavLink>
        </div>

        {/* Right actions */}
        <div className="app-nav-actions">
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <NavLink to="/student/profile" className="nav-avatar" title={`Profile — ${firstName}`}>
            <span>{getInitials(user?.name)}</span>
          </NavLink>
          <button className="nav-signout" onClick={handleSignOut} title="Sign out" aria-label="Sign out">
            <SignOut />
          </button>
        </div>

        {/* Mobile hamburger */}
        <input className="menu-toggle" type="checkbox" id="student-menu" checked={menuOpen} onChange={() => setMenuOpen(!menuOpen)} />
        <label className="menu-button" htmlFor="student-menu" aria-label="Open menu">
          <span></span><span></span>
        </label>
        <div className="app-mobile-menu">
          <NavLink to="/student/dashboard" onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/student/complaints" onClick={() => setMenuOpen(false)}>Complaints</NavLink>
          <NavLink to="/student/announcements" onClick={() => setMenuOpen(false)}>Notices</NavLink>
          <NavLink to="/student/profile" onClick={() => setMenuOpen(false)}>Profile</NavLink>
          <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <button className="button button-primary" style={{ flex: 1 }} onClick={handleSignOut}>Sign out</button>
          </div>
        </div>
      </nav>
    </header>
  );
}
