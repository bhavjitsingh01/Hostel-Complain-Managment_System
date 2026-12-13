export default function EmptyState({ icon = '📭', title, message, children }) {
  return (
    <div className="empty-state">
      <span className="empty-state-icon" aria-hidden="true">{icon}</span>
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {children && <div className="empty-state-actions">{children}</div>}
    </div>
  );
}
