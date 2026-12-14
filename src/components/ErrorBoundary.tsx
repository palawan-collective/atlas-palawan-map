import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Optional label shown in the fallback, e.g. "the map". */
  label?: string;
  /** Rendered instead of the default fallback when a child throws. */
  fallback?: (reset: () => void, error: Error) => ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Stops a single bad record or third-party widget from blanking the page.
 * Wrap the app root and each risky island (map, admin) separately so one
 * failure never takes down the rest of the guide.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Keep this visible for debugging without crashing the host app.
    console.error('[PalawanEscape] render error', error, info.componentStack);
  }

  private reset = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback) return this.props.fallback(this.reset, error);

    const label = this.props.label ?? 'this section';

    return (
      <div
        role="alert"
        className="m-4 rounded-2xl border border-rose-400/40 bg-rose-950/40 p-5 text-rose-100"
      >
        <p className="font-display text-sm font-bold">Something went wrong in {label}.</p>
        <p className="mt-1 text-xs text-rose-200/90">
          The rest of the guide still works. You can try reloading this section.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={this.reset}
            className="rounded-full bg-rose-500/90 px-4 py-1.5 text-xs font-semibold text-white hover:bg-rose-500"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-full border border-rose-300/40 px-4 py-1.5 text-xs font-semibold text-rose-100 hover:bg-rose-500/20"
          >
            Reload page
          </button>
        </div>
      </div>
    );
  }
}
