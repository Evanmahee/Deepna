import { PageHeader } from "@/components/nav/PageHeader";
import { PageLoadingState } from "@/components/ui/PageLoadingState";

export default function CompteursLoading() {
  return (
    <div className="compteurs-page min-h-full flex-1">
      <PageHeader
        title="Compteurs"
        subtitle="Temps sans rechute"
        icon="compteurs"
        action="add"
      />
      <div className="mx-auto max-w-lg px-4 pb-28 pt-2">
        <PageLoadingState variant="counters" />
      </div>
    </div>
  );
}
