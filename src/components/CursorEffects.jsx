import { useEffect, useRef } from 'react';

// Elements that get a soft "spotlight" under the pointer (see cursor.css).
const SPOT = [
  '.dash-card', '.dashboard-card', '.dash-stat', '.warden-stat', '.kpi-card',
  '.directory-kpis > div', '.directory-card', '.student-complaint', '.announcement',
  '.carousel', '.profile-card', '.warden-profile', '.detail-card',
].join(',');

/**
 * Cursor effects for the whole site (landing, student and warden pages):
 *  1. a soft accent glow that follows the mouse with an easing lag;
 *  2. a spotlight that lights up the card under the pointer;
 *  3. a slight parallax drift of the big background circles (--px / --py on <html>).
 * Only runs for a real mouse. Phones/tablets and "reduce motion" users get nothing.
 * The animation loop stops by itself when the glow has caught up with the pointer.
 */
export default function CursorEffects() {
  const glowRef = useRef(null);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!canHover.matches || reduced.matches) return undefined;

    const glow = glowRef.current;
    const root = document.documentElement;
    const half = glow.offsetWidth / 2;
    let tx = window.innerWidth / 2; let ty = window.innerHeight / 2;
    let x = tx; let y = ty;
    let frame = 0;
    let spotEl = null;

    function tick() {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      glow.style.transform = `translate3d(${x - half}px, ${y - half}px, 0)`;
      root.style.setProperty('--px', ((x / window.innerWidth) * 2 - 1).toFixed(3));
      root.style.setProperty('--py', ((y / window.innerHeight) * 2 - 1).toFixed(3));
      if (Math.abs(tx - x) < 0.4 && Math.abs(ty - y) < 0.4) { frame = 0; return; } // caught up: stop
      frame = requestAnimationFrame(tick);
    }

    function onMove(e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      tx = e.clientX; ty = e.clientY;
      glow.classList.add('on');
      if (!frame) frame = requestAnimationFrame(tick);

      const card = e.target instanceof Element ? e.target.closest(SPOT) : null;
      if (card !== spotEl) { spotEl?.classList.remove('spot-on'); spotEl = card; spotEl?.classList.add('spot-on'); }
      if (card) {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      }
    }
    function onLeave() {
      glow.classList.remove('on');
      spotEl?.classList.remove('spot-on'); spotEl = null;
    }

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
      cancelAnimationFrame(frame);
      root.style.removeProperty('--px'); root.style.removeProperty('--py');
    };
  }, []);

  return <div className="cursor-glow" ref={glowRef} aria-hidden="true" />;
}
