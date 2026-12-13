import { useState, useEffect } from 'react';

let toastHandler = null;
let toastCounter = 0;

export function showToast(message, type = 'success') {
  if (toastHandler) toastHandler(message, type);
}

const ICONS = { success: '✓', error: '!', warning: '⚠', info: 'i' };
const LABELS = { success: 'Success', error: 'Error', warning: 'Warning', info: 'Info' };

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const timers = new Set();
    toastHandler = (message, type) => {
      toastCounter += 1;
      const id = toastCounter;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      const timer = setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
        timers.delete(timer);
      }, type === 'error' ? 5200 : 3200);
      timers.add(timer);
    };
    return () => {
      toastHandler = null;
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="toast-container" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type} show`} role={t.type === 'error' ? 'alert' : 'status'}>
          <div className="toast-icon" aria-hidden="true">{ICONS[t.type] || 'i'}</div>
          <div className="toast-message">
            <strong>{LABELS[t.type] || 'Info'}</strong>
            <span>{t.message}</span>
          </div>
          <button
            className="toast-close"
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
          >×</button>
        </div>
      ))}
    </div>
  );
}
