import { Component } from 'react';

// Catches unexpected render errors so a bug shows a recovery screen, not a blank page.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('HostelHub render error:', error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="empty-state error-screen" role="alert">
        <span className="empty-state-icon" aria-hidden="true">⚠️</span>
        <h3>Something went wrong</h3>
        <p>This page hit an unexpected error. Your saved data is safe — reload to continue.</p>
        <div className="empty-state-actions">
          <button type="button" className="button button-primary" onClick={() => window.location.reload()}>Reload page</button>
          <a className="button button-secondary" href="/">Go to home</a>
        </div>
      </div>
    );
  }
}
