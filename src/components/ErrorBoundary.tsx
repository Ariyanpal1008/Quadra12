import {Component, ErrorInfo, ReactNode} from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Quadra 12 ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-q12-canvas text-q12-ink flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-q12-surface border border-q12-border q12-card-radius p-6 sm:p-7 space-y-4 apple-surface">
            <h1
              className="text-lg font-bold"
              style={{fontFamily: 'var(--font-display)'}}
            >
              Something went wrong in Quadra 12
            </h1>
            <p className="text-sm text-q12-secondary">
              Your study tracker progress is safely preserved in your browser.
              Reload the page to resume cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 text-xs font-semibold q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink transition-colors"
            >
              Reload Quadra 12
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
