import { Component, type ErrorInfo, type ReactNode } from "react";
import {
  clearChunkReloadFlag,
  isChunkLoadError,
  reloadOnceForStaleChunk,
} from "@/features/shared/utils/chunkLoadRecovery";

type ErrorBoundaryProps = {
  children: ReactNode;
};

type ErrorBoundaryState = {
  error: Error | null;
};

/** Why: route chunk failures must not white-screen the ops portal (ES-01 §18). */
export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("UI error boundary", error, info.componentStack);
    if (isChunkLoadError(error)) {
      reloadOnceForStaleChunk();
    }
  }

  render() {
    const { error } = this.state;
    if (!error) {
      return this.props.children;
    }

    const chunkError = isChunkLoadError(error);
    return (
      <div className="flex min-h-[24rem] flex-col items-center justify-center px-6 py-14 text-center">
        <p className="text-section text-foreground">
          {chunkError
            ? "A newer version of the app is available"
            : "Something went wrong"}
        </p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {chunkError
            ? "Reload to pick up the latest files."
            : "Reload the page to try again."}
        </p>
        <button
          type="button"
          className="btn-primary mt-4"
          onClick={() => {
            clearChunkReloadFlag();
            window.location.reload();
          }}
        >
          Reload
        </button>
      </div>
    );
  }
}
