"use client";

import { useMemo, useState } from "react";
import { groupCountersBySection } from "@/lib/quit-counter-templates";
import type { QuitCounterWithPeriods } from "@/types/quit-counters";
import { PageHeader } from "@/components/nav/PageHeader";
import { CounterGroupSection } from "@/components/compteurs/CounterGroupSection";
import { CounterDetailSheet } from "@/components/compteurs/CounterDetailSheet";
import { CreateCounterModal } from "@/components/compteurs/CreateCounterModal";
import { PageEmptyState } from "@/components/ui/PageEmptyState";
import { PageErrorState } from "@/components/ui/PageErrorState";

type CompteursPageClientProps = {
  counters: QuitCounterWithPeriods[];
  archivedCounters?: QuitCounterWithPeriods[];
  loadError?: string | null;
};

export function CompteursPageClient({
  counters,
  archivedCounters = [],
  loadError = null,
}: CompteursPageClientProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);

  const detailCounter =
    [...counters, ...archivedCounters].find((c) => c.id === detailId) ?? null;
  const counterGroups = useMemo(() => groupCountersBySection(counters), [counters]);

  function handleRetry() {
    setRetrying(true);
    window.location.reload();
  }

  return (
    <>
      <PageHeader
        title="Compteurs"
        subtitle="Temps sans rechute"
        icon="compteurs"
        action="add"
        onAction={() => setCreateOpen(true)}
      />

      <div className="mx-auto max-w-lg px-4 pb-28 pt-2">
        <p className="mx-auto max-w-sm text-center text-[0.8125rem] leading-relaxed tracking-wide text-primary">
          Chaque seconde compte.
          <span className="block text-primary/75">Tiens bon — tu construis une nouvelle habitude.</span>
        </p>

        {loadError ? (
          <div className="mt-7">
            <PageErrorState
              message="Tes compteurs n'ont pas pu être chargés. Vérifie ta connexion et réessaie."
              onRetry={handleRetry}
              retrying={retrying}
            />
          </div>
        ) : counters.length === 0 && archivedCounters.length === 0 ? (
          <div className="mt-8">
            <PageEmptyState
              emoji="⏱️"
              title="Aucun compteur"
              description="Arrête de fumer, boire, scroller… Choisis dans la liste et démarre ton premier suivi."
              action={{
                label: "Créer mon premier compteur",
                onClick: () => setCreateOpen(true),
              }}
            />
          </div>
        ) : (
          <div className="compteurs-page-groups mt-7 space-y-2">
            {counters.length === 0 ? (
              <PageEmptyState
                emoji="📦"
                title="Aucun compteur actif"
                description="Tes compteurs sont archivés. Restaure-en un ou crée-en un nouveau."
                action={{
                  label: "Créer un compteur",
                  onClick: () => setCreateOpen(true),
                }}
              />
            ) : (
              counterGroups.map((group) => (
                <CounterGroupSection
                  key={group.section}
                  section={group.section}
                  emoji={group.emoji}
                  counters={group.counters}
                  onOpenCounter={setDetailId}
                />
              ))
            )}
            {archivedCounters.length > 0 ? (
              <CounterGroupSection
                section="Archivés"
                emoji="📦"
                counters={archivedCounters}
                onOpenCounter={setDetailId}
                defaultOpen={false}
              />
            ) : null}
          </div>
        )}
      </div>

      <CreateCounterModal
        key={createOpen ? "create-open" : "create-closed"}
        open={createOpen}
        onClose={() => setCreateOpen(false)}
      />
      <CounterDetailSheet
        key={detailId ?? "detail-closed"}
        counter={detailCounter}
        onClose={() => setDetailId(null)}
      />
    </>
  );
}
