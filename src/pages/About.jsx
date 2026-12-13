import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { ArrowRight } from '../utils/icons';

const OBJECTIVES = [
  'Give every complaint a clear owner and a visible status.',
  'Replace paper registers and word-of-mouth with one shared record.',
  'Help wardens prioritise urgent problems and plan maintenance work.',
  'Keep students informed with timely announcements and updates.',
];

const STUDENT_BENEFITS = [
  'Report a problem in minutes, with photos as proof.',
  'Know exactly where each complaint stands.',
  'Keep a history of everything you have reported.',
];

const WARDEN_BENEFITS = [
  'See every complaint in one organised queue.',
  'Assign and follow up maintenance tasks.',
  'Reach residents instantly with announcements.',
];

export default function About() {
  return (
    <div className="pub-page">
      <Navbar />
      <main className="pub-main" id="main-content">
        <header className="pub-hero">
          <p className="eyebrow"><span className="eyebrow-dot" aria-hidden="true"></span> ABOUT HOSTELHUB</p>
          <h1>Making hostel life <em>run smoothly.</em></h1>
          <p>HostelHub is a complaint management system that connects students and wardens, so hostel problems are reported, tracked and resolved in the open.</p>
        </header>

        <section className="about-grid">
          <article className="about-card">
            <h2>What is HostelHub?</h2>
            <p>A web platform with a student portal and a warden portal. Students file complaints with photo evidence; wardens review them, assign maintenance and publish announcements.</p>
          </article>
          <article className="about-card">
            <h2>The problem it solves</h2>
            <p>In many hostels complaints travel by word of mouth, paper registers or messaging groups. They get forgotten, nobody knows who is responsible, and students cannot see progress.</p>
          </article>
          <article className="about-card">
            <h2>Why it is useful</h2>
            <p>Every complaint gets a unique ID, a status and a history. Students stay informed, wardens stay organised, and repeated problems become easy to spot.</p>
          </article>
        </section>

        <section className="pub-section" aria-labelledby="objectives-title">
          <div className="pub-section-head">
            <p className="eyebrow">OBJECTIVES</p>
            <h2 id="objectives-title">What we are <em>aiming for.</em></h2>
          </div>
          <ul className="objective-list">
            {OBJECTIVES.map((o) => <li key={o}><span aria-hidden="true">✓</span>{o}</li>)}
          </ul>
        </section>

        <section className="about-grid about-grid-two" aria-label="Benefits">
          <article className="about-card">
            <p className="card-kicker">FOR STUDENTS</p>
            <h2>Be heard, and stay informed.</h2>
            <ul className="benefit-list">{STUDENT_BENEFITS.map((b) => <li key={b}>{b}</li>)}</ul>
          </article>
          <article className="about-card">
            <p className="card-kicker">FOR WARDENS</p>
            <h2>Stay organised, and in control.</h2>
            <ul className="benefit-list">{WARDEN_BENEFITS.map((b) => <li key={b}>{b}</li>)}</ul>
          </article>
        </section>

        <section className="pub-cta">
          <p className="eyebrow">OUR VISION</p>
          <h2>Smarter hostels, <em>fewer lost complaints.</em></h2>
          <p>We want every hostel to be a place where problems are fixed quickly, communication is transparent and residents feel looked after.</p>
          <Link className="button button-primary button-lg" to="/register">Get Started <ArrowRight /></Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
