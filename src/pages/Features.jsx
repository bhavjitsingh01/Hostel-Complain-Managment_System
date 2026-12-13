import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import FeatureIcon from '../components/FeatureIcon';
import { features, workflowSteps } from '../data/features';
import { ArrowRight } from '../utils/icons';

export default function Features() {
  const { hash } = useLocation();

  // Support /features#how-it-works (React Router does not scroll to hashes by itself).
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [hash]);

  return (
    <div className="pub-page">
      <Navbar />
      <main className="pub-main" id="main-content">
        <header className="pub-hero">
          <p className="eyebrow"><span className="eyebrow-dot" aria-hidden="true"></span> FEATURES</p>
          <h1>Everything a hostel needs to <em>stay on top.</em></h1>
          <p>One platform that connects students, wardens and maintenance teams, from the first report to the final fix.</p>
        </header>

        <section className="feature-grid" aria-label="HostelHub features">
          {features.map((f) => (
            <article key={f.title} className="feature-card">
              <span className="feature-icon"><FeatureIcon name={f.icon} /></span>
              <h2>{f.title}</h2>
              <p>{f.description}</p>
            </article>
          ))}
        </section>

        <section className="pub-section" id="how-it-works" aria-labelledby="how-title">
          <div className="pub-section-head">
            <p className="eyebrow">HOW IT WORKS</p>
            <h2 id="how-title">From report to resolution in <em>four steps.</em></h2>
          </div>
          <ol className="steps">
            {workflowSteps.map((s, i) => (
              <li key={s.title} className="step">
                <span className="step-number">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="pub-cta">
          <h2>Ready to <em>get started?</em></h2>
          <p>Create a free account as a student or a warden.</p>
          <Link className="button button-primary button-lg" to="/register">Get Started <ArrowRight /></Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
