import { useRef } from 'react';

/** Gently tilts its child in 3D toward the mouse (mouse only; disabled by CSS for touch / reduced motion). */
export default function TiltCard({ children, className = '' }) {
  const ref = useRef(null);
  function onMove(e) {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const el = ref.current; const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5; const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
    el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
  }
  function reset() { ref.current.style.setProperty('--rx', '0deg'); ref.current.style.setProperty('--ry', '0deg'); }
  return (
    <div className={`tilt ${className}`.trim()} ref={ref} onPointerMove={onMove} onPointerLeave={reset}>
      {children}
    </div>
  );
}
