import { Link, Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import Navbar from './Navbar';
import Footer from './Footer';
import { ArrowRight } from '../utils/icons';

/**
 * Shared layout for the Student and Warden portal landing pages.
 * Signed-in users of the matching role go straight to their dashboard;
 * everyone else sees what the portal offers plus log in / register buttons.
 */
export default function PortalPage({ role, eyebrow, heading, accent, intro, capabilities, note }) {
  const { session } = useAppContext();
  if (session && session.role === role) return <Navigate to={`/${role}/dashboard`} replace />;

  const label = role === 'student' ? 'student' : 'warden';
  return (
    <div className="pub-page">
      <Navbar />
      <main className="pub-main" id="main-content">
        <section className="portal-layout">
          <div className="portal-copy">
            <p className="eyebrow"><span className="eyebrow-dot" aria-hidden="true"></span> {eyebrow}</p>
            <h1>{heading} <em>{accent}</em></h1>
            <p className="portal-intro">{intro}</p>

            <div className="portal-actions">
              <Link className="button button-primary button-lg" to={`/${role}/login`}>Log in as {label} <ArrowRight /></Link>
              <Link className="button button-secondary button-lg" to={`/${role}/signup`}>Create account</Link>
            </div>
            <p className="portal-note">{note}</p>
          </div>

          <div className="portal-card">
            <p className="card-kicker">WHAT YOU CAN DO</p>
            <ul className="capability-list">
              {capabilities.map((c) => (
                <li key={c.title}>
                  <span className="capability-tick" aria-hidden="true">✓</span>
                  <div><strong>{c.title}</strong><span>{c.description}</span></div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
