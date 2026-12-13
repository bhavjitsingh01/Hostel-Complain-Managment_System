import { useCallback, useEffect, useRef } from 'react';
import SafeImage from './SafeImage';

/**
 * Full-screen image viewer for complaint photos.
 * items: [{ id, src, alt, title, description? }]
 */
export default function Lightbox({ items, index, onClose, onIndexChange, label = 'Image viewer' }) {
  const boxRef = useRef(null);
  const closeRef = useRef(null);
  const touchStart = useRef(null);
  const count = items.length;
  const item = items[index];

  const go = useCallback(
    (dir) => onIndexChange((index + dir + count) % count),
    [index, count, onIndexChange],
  );

  // Lock page scroll, move focus into the dialog, and restore focus on close.
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused && previouslyFocused.focus) previouslyFocused.focus();
    };
  }, []);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key === 'ArrowRight' && count > 1) { go(1); return; }
      if (e.key === 'ArrowLeft' && count > 1) { go(-1); return; }
      if (e.key === 'Tab' && boxRef.current) {
        const focusable = boxRef.current.querySelectorAll('button:not([disabled])');
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, onClose, count]);

  if (!item) return null;

  function onTouchStart(e) { touchStart.current = e.touches[0].clientX; }
  function onTouchEnd(e) {
    if (touchStart.current == null || count < 2) return;
    const dx = e.changedTouches[0].clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  }

  return (
    <div className="lightbox-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label={label}>
      <div className="lightbox-box" ref={boxRef} onClick={(e) => e.stopPropagation()} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
        <button ref={closeRef} type="button" className="lightbox-close" onClick={onClose} aria-label="Close preview">×</button>
        {count > 1 && (
          <button type="button" className="lightbox-nav lightbox-prev" onClick={() => go(-1)} aria-label="Previous image">‹</button>
        )}
        <SafeImage key={item.id} src={item.src} alt={item.alt} className="lightbox-img" />
        {count > 1 && (
          <button type="button" className="lightbox-nav lightbox-next" onClick={() => go(1)} aria-label="Next image">›</button>
        )}
        <div className="lightbox-footer">
          <div className="lightbox-caption">
            <strong>{item.title}</strong>
            {item.description && <span>{item.description}</span>}
          </div>
          <span className="lightbox-count" aria-live="polite">{index + 1} / {count}</span>
        </div>
        {count > 1 && (
          <div className="lightbox-thumbs" role="group" aria-label="Choose an image">
            {items.map((it, i) => (
              <button
                key={it.id}
                type="button"
                className={`lightbox-thumb${i === index ? ' active' : ''}`}
                onClick={() => onIndexChange(i)}
                aria-label={`Show image ${i + 1}: ${it.title}`}
                aria-current={i === index ? 'true' : undefined}
              >
                <SafeImage src={it.src} alt="" />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
