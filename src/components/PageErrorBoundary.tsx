import React from 'react';

interface State {
  hasError: boolean;
  error?: Error;
}

export class PageErrorBoundary extends React.Component<
  { children?: React.ReactNode; pageName: string },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error(`[PageErrorBoundary:${this.props.pageName}]`, error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#0B0114] p-8 text-white">
          <div className="max-w-md text-center">
            <div className="mb-4 text-4xl text-amber-400">⚠</div>
            <h2 className="mb-2 text-xl font-semibold">
              {this.props.pageName} failed to load
            </h2>
            <p className="mb-6 text-white/50">
              We&apos;re showing you this instead of a blank screen. Your data is safe.
            </p>
            <button
              onClick={() => this.setState({ hasError: false })}
              className="mr-3 rounded-xl bg-[#C9FF3F] px-6 py-3 font-semibold text-[#0B0114]"
            >
              Try Again
            </button>
            <a href="/" className="rounded-xl border border-white/20 px-6 py-3">
              Go Home
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
