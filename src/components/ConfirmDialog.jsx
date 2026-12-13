import { useEffect, useRef } from 'react';

/**
 * Confirmation dialog for destructive or hard-to-undo actions.
 * Renders nothing while `open` is false.
 */
export default function ConfirmDialog({
  open, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel',
  danger = false, busy = false, onConfirm, onCancel,
}) {
  const cancelRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    cancelRef.current?.focus(); // default focus on the safe choice
    function onKey(e) { if (e.key === 'Escape' && !busy) onCancel(); }
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (previouslyFocused && previouslyFocused.focus) previouslyFocused.focus();
    };
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div className="confirm-modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message">
      <div className="modal-backdrop" onClick={busy ? undefined : onCancel} />
      <div className="modal-content confirm-card">
        <div className="modal-header">
          <h3 id="confirm-title">{title}</h3>
          <button type="button" className="modal-close" onClick={onCancel} disabled={busy} aria-label="Close">×</button>
        </div>
        <div className="modal-body"><p id="confirm-message">{message}</p></div>
        <div className="modal-footer">
          <button ref={cancelRef} type="button" className="button button-secondary" onClick={onCancel} disabled={busy}>{cancelLabel}</button>
          <button type="button" className={`button ${danger ? 'button-danger' : 'button-primary'}`} onClick={onConfirm} disabled={busy}>
            {busy ? 'Working…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
