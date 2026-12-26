import {Component, type ErrorInfo, type ReactNode} from 'react';
import {RefreshCw} from 'lucide-react';

interface ChunkErrorBoundaryProps {
  children: ReactNode;
  fallbackLabel?: string;
}

interface ChunkErrorBoundaryState {
  hasError: boolean;
}

export class ChunkErrorBoundary extends Component<
  ChunkErrorBoundaryProps,
  ChunkErrorBoundaryState
> {
  constructor(props: ChunkErrorBoundaryProps) {
    super(props);
    this.state = {hasError: false};
  }

  static getDerivedStateFromError(): ChunkErrorBoundaryState {
    return {hasError: true};
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled gracefully by reload/retry UI below
  }

  handleRetry = (): void => {
    this.setState({hasError: false});
  };

  handleReload = (): void => {
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="q12-card-radius border border-q12-border bg-q12-surface p-6 sm:p-8 text-center space-y-4 max-w-lg mx-auto my-8">
        <p className="text-xs font-mono uppercase tracking-wider text-q12-accent">
          Module Unavailable Offline
        </p>
        <h3
          className="text-lg font-semibold text-q12-ink"
          style={{fontFamily: 'var(--font-display)'}}
        >
          Could not load {this.props.fallbackLabel || 'this section'}
        </h3>
        <p className="text-xs sm:text-sm text-q12-secondary leading-relaxed">
          A recent app update may have refreshed cached files. Retry loading this screen or reload Quadra 12 to sync the latest offline modules.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={this.handleRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent transition-colors"
          >
            <span>Try Again</span>
          </button>
          <button
            type="button"
            onClick={this.handleReload}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold q12-control-radius bg-q12-btn text-q12-btn-ink hover:opacity-90 transition-opacity"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reload App</span>
          </button>
        </div>
      </div>
    );
  }
}
