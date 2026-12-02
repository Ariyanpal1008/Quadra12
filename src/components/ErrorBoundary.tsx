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
        <div className="min-h-screen bg-[#F5F2EB] dark:bg-[#161412] text-[#1E1B18] dark:text-[#F5F2EB] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-3xl p-6 sm:p-7 space-y-4 shadow-[0_8px_30px_rgba(30,27,24,0.06)] dark:shadow-none">
            <h1
              className="text-lg font-bold"
              style={{fontFamily: 'var(--font-display)'}}
            >
              Something went wrong in Quadra 12
            </h1>
            <p className="text-sm text-[#575048] dark:text-[#CBC3B6]">
              Your study tracker progress is safely preserved in your browser.
              Reload the page to resume cleanly.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 text-xs font-semibold rounded-xl bg-[#A64B33] hover:bg-[#8D3E29] text-[#FAF8F3] dark:bg-[#D4785E] dark:hover:bg-[#E38A71] dark:text-[#161412] transition-colors"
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
