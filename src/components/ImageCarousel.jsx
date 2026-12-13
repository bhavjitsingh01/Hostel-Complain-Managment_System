import { useEffect, useState } from 'react';
import { hostelImages } from '../data/hostelImages';
import SafeImage from './SafeImage';

const AUTO_ADVANCE_MS = 3500;

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Automatic image carousel for the landing page.
 * - renders the hostelImages array with map(), one visible slide at a time (cross-fade)
 * - advances every 3.5 s, pauses while hovered or focused, resumes afterwards
 * - indicator dots switch slides manually
 * - the timer is cleared whenever the slide changes, the pointer enters, or the component unmounts
 */
export default function ImageCarousel({ images = hostelImages, interval = AUTO_ADVANCE_MS, onChange }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion] = useState(prefersReducedMotion);

  useEffect(() => { onChange?.(active); }, [active, onChange]);

  useEffect(() => {
    if (paused || reduceMotion || images.length < 2) return undefined;
    const timer = setTimeout(() => setActive((i) => (i + 1) % images.length), interval);
    return () => clearTimeout(timer); // cleaned up on change, pause and unmount
  }, [active, paused, reduceMotion, interval, images.length]);

  return (
    <div
      className="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Hostel photo carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="carousel-stage" aria-live={paused ? 'polite' : 'off'}>
        {images.map((img, i) => (
          <figure key={img.id} className={`carousel-slide${i === active ? ' is-active' : ''}`} aria-hidden={i !== active}>
            <SafeImage src={img.src} alt={img.alt || img.title} className="carousel-img" />
            <figcaption className="carousel-caption">
              <span className="carousel-category">{img.category}</span>
              <strong>{img.title}</strong>
            </figcaption>
          </figure>
        ))}
      </div>

      <div className="carousel-dots" role="group" aria-label="Choose a photo">
        {images.map((img, i) => (
          <button
            key={img.id}
            type="button"
            className={`carousel-dot${i === active ? ' active' : ''}`}
            aria-label={`Show photo ${i + 1} of ${images.length}: ${img.title}`}
            aria-current={i === active ? 'true' : undefined}
            onClick={() => setActive(i)}
          />
        ))}
      </div>
    </div>
  );
}
