import { PageHeader } from "@/components/nav/PageHeader";
import { PageLoadingState } from "@/components/ui/PageLoadingState";

export default function PartageLoading() {
  return (
    <div className="partage-screen min-h-full flex-1">
      <PageHeader
        title="Partage"
        subtitle="Équipes & motivation collective"
        icon="partage"
        action="search"
      />
      <div className="mx-auto flex max-w-lg flex-col gap-5 px-4 py-6 pb-28">
        <div className="page-state-skeleton-card rounded-2xl p-5">
          <div className="flex items-start gap-3">
            <div className="page-state-shimmer h-11 w-11 shrink-0 rounded-2xl" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="page-state-shimmer h-4 w-40 rounded-full" />
              <div className="page-state-shimmer h-3 w-full rounded-full" />
              <div className="page-state-shimmer h-3 w-4/5 rounded-full" />
            </div>
          </div>
        </div>
        <PageLoadingState variant="list" />
      </div>
    </div>
  );
}
