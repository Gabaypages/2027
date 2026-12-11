import { AlertCircle, RefreshCw } from 'lucide-react';

export function LoadingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading budget datasets" className="space-y-8">
      <div className="space-y-3 border-b border-slate-200 pb-6">
        <div className="h-3.5 w-64 animate-pulse rounded bg-slate-200" />
        <div className="h-8 w-96 max-w-full animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-[32rem] max-w-full animate-pulse rounded bg-slate-200/80" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-52 animate-pulse rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="h-4 w-40 rounded bg-slate-200" />
            <div className="mt-2 h-3 w-32 rounded bg-slate-100" />
            <div className="mt-6 space-y-3">
              <div className="h-3 w-full rounded bg-slate-100" />
              <div className="h-3 w-full rounded bg-slate-100" />
              <div className="h-3 w-4/5 rounded bg-slate-100" />
            </div>
          </div>
        ))}
      </div>

      <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white p-6">
        <div className="h-5 w-72 rounded bg-slate-200" />
        <div className="mt-6 space-y-3">
          {[0, 1, 2, 3, 4, 5].map((r) => (
            <div key={r} className="h-8 w-full rounded bg-slate-100" />
          ))}
        </div>
      </div>
    </div>
  );
}

interface ErrorPanelProps {
  message: string;
  onRetry: () => void;
}

export function ErrorPanel({ message, onRetry }: ErrorPanelProps) {
  return (
    <div
      role="alert"
      className="mx-auto max-w-xl rounded-xl border border-rose-200 bg-white p-6 text-center"
    >
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-700">
        <AlertCircle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h2 className="mt-4 font-display text-lg font-semibold text-slate-950">
        Unable to load BetterGov.ph datasets
      </h2>
      <p className="mt-2 text-sm text-slate-600">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800"
      >
        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
        Retry fetching public data
      </button>
    </div>
  );
}
