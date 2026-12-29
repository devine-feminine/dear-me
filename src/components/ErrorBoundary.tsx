import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = error.message || 'Something unexpected happened.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed && typeof parsed.error === 'string') {
        readable = parsed.error.includes('Quota exceeded')
          ? 'Daily cloud storage quota reached. It resets tomorrow at midnight Pacific.'
          : parsed.error;
      }
    } catch {
      // plain error string
    }
    return { hasError: true, message: readable };
  }

  override componentDidCatch(error: Error): void {
    console.error('Dear Me ErrorBoundary caught error:', error);
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-db-canvas px-6 py-12 text-db-ink">
          <div className="max-w-md w-full bg-db-paper border border-db-hairline rounded-db-card p-8 text-center">
            <h1 className="font-display text-2xl font-medium mb-3">A small pause</h1>
            <p className="text-sm text-db-muted mb-6 leading-relaxed">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium rounded-db-control bg-db-accent text-db-accent-ink hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Reload Dear Me
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
