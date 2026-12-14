import { useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ImageCarousel from '../components/ImageCarousel';
import Reveal from '../components/Reveal';
import CountUp from '../components/CountUp';
import TiltCard from '../components/TiltCard';
import { hostelImages } from '../data/hostelImages';
import { workflowSteps } from '../data/features';
import { ArrowRight } from '../utils/icons';

const CHIPS = [
  { label: 'Students', tone: 'blue' },
  { label: 'Wardens', tone: 'orange' },
  { label: 'Live Tracking', tone: 'green' },
];

const ROLES = [
  { title: 'For students', text: 'Report an issue with photos in under a minute and follow every status change live.', points: ['Photo evidence', 'Live status timeline', 'Notice board'], to: '/student' },
  { title: 'For wardens', text: 'One queue to review, accept, assign and close complaints, with notices and maintenance jobs alongside.', points: ['Action queue', 'Maintenance jobs', 'Resident directory'], to: '/warden' },
];

export default function Landing() {
  const [slide, setSlide] = useState(0);
  const current = hostelImages[slide] || hostelImages[0];

  return (
    <div className="lp">
      <div className="lp-orbs" aria-hidden="true"><i></i><i></i><i></i></div>
      <Navbar />
      <main className="lp-main" id="main-content">
        <section className="lp-hero" aria-labelledby="hero-title">
          <div className="lp-copy">
            <p className="eyebrow in-1"><span className="eyebrow-dot" aria-hidden="true"></span> SMART HOSTEL MANAGEMENT</p>
            <h1 id="hero-title" className="in-2">Hostel complaints shouldn&rsquo;t get <em>lost.</em></h1>
            <p className="lp-description in-3">
              Report, track and resolve{' '}
              <span className="swap-word" aria-live="polite"><b key={current.category}>{current.category.toLowerCase()}</b></span>{' '}
              issues through one connected platform. Built for students and wardens.
            </p>
            <div className="lp-actions in-4">
              <Link className="button button-primary button-lg" to="/register">Get Started <ArrowRight /></Link>
              <a className="text-link" href="#how">How It Works ↓</a>
            </div>
            <ul className="lp-chips in-5" aria-label="Who it is for">
              {CHIPS.map((c) => <li key={c.label} className={`lp-chip lp-chip-${c.tone}`}>{c.label}</li>)}
            </ul>
            <dl className="lp-stats in-6">
              <div className="lp-stat"><dt><CountUp to={7} /></dt><dd>Issue Categories</dd></div>
              <div className="lp-stat"><dt><CountUp to={2} /></dt><dd>Connected Roles</dd></div>
              <div className="lp-stat"><dt>24/7</dt><dd>Complaint Visibility</dd></div>
            </dl>
          </div>

          <div className="lp-visual in-7">
            <TiltCard className="lp-tilt">
              <ImageCarousel onChange={setSlide} />
              <div className="float-card float-a" key={`r-${slide}`} aria-hidden="true">
                <span className="fc-dot fc-new"></span>
                <div><small>New complaint</small><strong>{current.reported}</strong></div>
              </div>
              <div className="float-card float-b" key={`d-${slide}`} aria-hidden="true">
                <span className="fc-dot fc-done"></span>
                <div><small>Resolved</small><strong>{current.resolved}</strong></div>
              </div>
            </TiltCard>
          </div>
        </section>

        <a className="scroll-cue" href="#how" aria-label="Scroll to how it works"><span></span></a>

        <section className="lp-section" id="how" aria-labelledby="how-title">
          <Reveal className="lp-section-head">
            <p className="eyebrow"><span className="eyebrow-dot" aria-hidden="true"></span> HOW IT WORKS</p>
            <h2 id="how-title">From report to resolution in <em>four steps.</em></h2>
          </Reveal>
          <ol className="lp-steps">
            {workflowSteps.map((s, i) => (
              <Reveal as="li" key={s.title} className="lp-step" delay={i * 110}>
                <span className="lp-step-num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.title}</h3>
                <p>{s.description}</p>
              </Reveal>
            ))}
          </ol>
        </section>

        <section className="lp-section" aria-labelledby="roles-title">
          <Reveal className="lp-section-head">
            <p className="eyebrow"><span className="eyebrow-dot" aria-hidden="true"></span> BUILT FOR BOTH SIDES</p>
            <h2 id="roles-title">One platform, <em>two views.</em></h2>
          </Reveal>
          <div className="lp-roles">
            {ROLES.map((r, i) => (
              <Reveal key={r.title} className="lp-role" delay={i * 130}>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
                <ul>{r.points.map((p) => <li key={p}>{p}</li>)}</ul>
                <Link className="text-link" to={r.to}>Learn more →</Link>
              </Reveal>
            ))}
          </div>
        </section>

        <Reveal as="section" className="lp-cta" aria-labelledby="cta-title">
          <h2 id="cta-title">Ready to fix things <em>faster?</em></h2>
          <p>Create a free account as a student or a warden.</p>
          <Link className="button button-primary button-lg" to="/register">Get Started <ArrowRight /></Link>
        </Reveal>
      </main>
      <Footer />
    </div>
  );
}
