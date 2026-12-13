import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-left">
          <span className="footer-brand">HostelHub</span>
          <span className="footer-divider" aria-hidden="true">•</span>
          <span>Hostel Complaint Management System</span>
          <span className="footer-divider" aria-hidden="true">•</span>
          <span>© 2026 HostelHub</span>
        </div>
        <div className="footer-right">
          <Link className="footer-link" to="/features">Features</Link>
          <Link className="footer-link" to="/about">About</Link>
        </div>
      </div>
    </footer>
  );
}
