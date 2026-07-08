import { AlertCircle, RefreshCw } from "lucide-react";

type PageErrorStateProps = {
  title?: string;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
};

export function PageErrorState({
  title = "Impossible de charger",
  message,
  onRetry,
  retrying = false,
}: PageErrorStateProps) {
  return (
    <div
      className="page-state-error glass rounded-[1.75rem] border border-red-400/15 px-5 py-10 text-center"
      role="alert"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 ring-1 ring-red-400/20">
        <AlertCircle className="h-5 w-5 text-red-300/90" strokeWidth={2} aria-hidden />
      </div>
      <p className="mt-4 text-base font-semibold tracking-tight text-white">{title}</p>
      <p className="mx-auto mt-2 max-w-[18rem] text-sm leading-relaxed text-white/45">{message}</p>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="btn-primary mt-7 inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${retrying ? "animate-spin" : ""}`} strokeWidth={2} aria-hidden />
          {retrying ? "Nouvelle tentative…" : "Réessayer"}
        </button>
      ) : null}
    </div>
  );
}
