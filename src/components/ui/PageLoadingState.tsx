type PageLoadingStateProps = {
  variant?: "counters" | "list" | "generic";
  label?: string;
};

function Shimmer({ className }: { className: string }) {
  return <div className={`page-state-shimmer ${className}`} aria-hidden />;
}

function CountersSkeleton() {
  return (
    <div className="space-y-7" aria-busy="true" aria-label="Chargement des compteurs">
      <div className="mx-auto max-w-sm space-y-2 text-center">
        <Shimmer className="mx-auto h-3.5 w-40 rounded-full" />
        <Shimmer className="mx-auto h-3 w-56 rounded-full" />
      </div>

      <div className="page-state-skeleton-card rounded-[1.75rem] p-6">
        <div className="flex flex-col items-center">
          <Shimmer className="h-[4.5rem] w-[4.5rem] rounded-full" />
          <Shimmer className="mt-5 h-4 w-36 rounded-full" />
          <div className="mt-6 grid w-full max-w-[20rem] grid-cols-4 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Shimmer key={i} className="h-[4.25rem] rounded-xl" />
            ))}
          </div>
          <Shimmer className="mt-5 h-2 w-40 rounded-full" />
          <Shimmer className="mt-4 h-7 w-28 rounded-full" />
        </div>
      </div>

      <div className="space-y-2.5">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="page-state-skeleton-card flex items-center gap-3 rounded-[1.25rem] p-4">
            <Shimmer className="h-11 w-11 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <Shimmer className="h-3.5 w-32 rounded-full" />
              <div className="grid grid-cols-4 gap-1.5">
                {Array.from({ length: 4 }).map((_, j) => (
                  <Shimmer key={j} className="h-12 rounded-lg" />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ListSkeleton() {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Chargement">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="page-state-skeleton-card rounded-2xl p-4">
          <div className="flex items-center gap-3">
            <Shimmer className="h-10 w-10 shrink-0 rounded-full" />
            <div className="min-w-0 flex-1 space-y-2">
              <Shimmer className="h-3.5 w-2/3 rounded-full" />
              <Shimmer className="h-3 w-1/2 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function GenericSkeleton({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center py-16" aria-busy="true" aria-label={label}>
      <div className="page-state-spinner" aria-hidden />
      <p className="mt-5 text-sm text-white/40">{label}</p>
    </div>
  );
}

export function PageLoadingState({ variant = "generic", label = "Chargement…" }: PageLoadingStateProps) {
  if (variant === "counters") return <CountersSkeleton />;
  if (variant === "list") return <ListSkeleton />;
  return <GenericSkeleton label={label} />;
}
