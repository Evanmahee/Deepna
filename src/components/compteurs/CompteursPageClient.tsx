"use client";

import { useMemo, useState } from "react";
import {
  counterDisplayLabel,
  groupCountersBySection,
} from "@/lib/quit-counter-templates";
import type { QuitCounterWithPeriods } from "@/types/quit-counters";
import { PageHeader } from "@/components/nav/PageHeader";
import { CounterGroupSection } from "@/components/compteurs/CounterGroupSection";
import { CounterDetailSheet } from "@/components/compteurs/CounterDetailSheet";
import { CreateCounterModal } from "@/components/compteurs/CreateCounterModal";
import {
  UrgeSheet,
  triggerUrgeSheetOpenHaptic,
} from "@/components/compteurs/UrgeSheet";
import { RecoverySheet } from "@/components/compteurs/RecoverySheet";
import { PageEmptyState } from "@/components/ui/PageEmptyState";
import { PageErrorState } from "@/components/ui/PageErrorState";
import { LiquidGlassViewport } from "@/components/ui/apple-tahoe-liquid-glass-button";
import { CompteursSpotlightLayer } from "@/components/compteurs/CompteursSpotlightLayer";
import { useFeedback } from "@/lib/use-feedback";

const COMPTEURS_WALLPAPER = "/backgrounds/compteurs-wallpaper.png";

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
  const { showToast } = useFeedback();
  const [createOpen, setCreateOpen] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [urgeId, setUrgeId] = useState<string | null>(null);
  const [recoveryId, setRecoveryId] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);

  const allCounters = useMemo(
    () => [...counters, ...archivedCounters],
    [counters, archivedCounters],
  );
  const detailCounter = allCounters.find((c) => c.id === detailId) ?? null;
  const urgeCounter = counters.find((c) => c.id === urgeId) ?? null;
  const recoveryCounter = allCounters.find((c) => c.id === recoveryId) ?? null;
  const counterGroups = useMemo(() => groupCountersBySection(counters), [counters]);

  function handleRetry() {
    setRetrying(true);
    window.location.reload();
  }

  function openUrge(id: string) {
    triggerUrgeSheetOpenHaptic();
    setUrgeId(id);
  }

  return (
    <LiquidGlassViewport
      bgImage={COMPTEURS_WALLPAPER}
      forceMode="blur"
      className="compteurs-glass-viewport min-h-full flex flex-1 flex-col bg-transparent"
    >
      <CompteursSpotlightLayer />
      <div className="compteurs-page-content relative z-[1] w-full min-w-0">
        <PageHeader
          title="Compteurs"
          subtitle="Temps sans rechute"
          icon="compteurs"
          action="add"
          onAction={() => setCreateOpen(true)}
        />

        <div className="mx-auto w-full max-w-lg px-4 pb-28 pt-2">
          <p className="mx-auto max-w-sm text-center text-[0.8125rem] leading-relaxed tracking-wide text-[#14151a]">
            Chaque seconde compte.
            <span className="block text-[#14151a]/70">
              Tiens bon — tu construis une nouvelle habitude.
            </span>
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
                    onUrgeCounter={openUrge}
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
          onRelapseComplete={(id) => {
            setDetailId(null);
            setRecoveryId(id);
          }}
        />
        {urgeCounter ? (
          <UrgeSheet
            key={`urge-${urgeCounter.id}`}
            open
            counter={urgeCounter}
            counterLabel={counterDisplayLabel(urgeCounter)}
            onClose={() => setUrgeId(null)}
            onHeld={() => {
              showToast("Belle tenue — tu as géré l'envie", { type: "success" });
            }}
            onWantRelapse={() => {
              setUrgeId(null);
              setDetailId(urgeCounter.id);
            }}
          />
        ) : null}
        {recoveryCounter ? (
          <RecoverySheet
            key={`recovery-${recoveryCounter.id}`}
            open
            counterLabel={counterDisplayLabel(recoveryCounter)}
            onClose={() => setRecoveryId(null)}
            onRestartNow={() => {
              setRecoveryId(null);
              openUrge(recoveryCounter.id);
            }}
          />
        ) : null}
      </div>
    </LiquidGlassViewport>
  );
}
