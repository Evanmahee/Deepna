"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { ChevronRight, Archive, Flame, Trash2, Wind, X } from "lucide-react";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import { useMounted } from "@/lib/use-mounted";
import {
  bestPeriodMs,
  counterFrozenElapsed,
  counterLiveStartIso,
  formatDurationMs,
  relapseCount,
  totalCleanMs,
} from "@/lib/quit-counter-utils";
import {
  counterDisplayEmoji,
  counterDisplayLabel,
} from "@/lib/quit-counter-templates";
import {
  counterAccentRgb,
  counterAccentTint,
  counterSheetStyle,
} from "@/lib/quit-counter-colors";
import type { QuitCounterWithPeriods } from "@/types/quit-counters";
import { LiveCounterDisplay } from "@/components/compteurs/LiveCounterDisplay";
import { CounterPeriodHistory } from "@/components/compteurs/CounterPeriodHistory";
import { UrgeSheet, triggerUrgeSheetOpenHaptic } from "@/components/compteurs/UrgeSheet";
import { RecoverySheet } from "@/components/compteurs/RecoverySheet";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { confirmDestructiveMessage } from "@/lib/confirm-destructive";
import { useFeedback } from "@/lib/use-feedback";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { authedFetch, formatApiError, toActionErrorMessage } from "@/lib/ensure-server-session";
import { syncNativeWidgets } from "@/lib/widget-native-token";

type CounterDetailSheetProps = {
  counter: QuitCounterWithPeriods | null;
  onClose: () => void;
  /** Après confirmation de rechute — ouvre Recovery côté page parent ou local. */
  onRelapseComplete?: (counterId: string) => void;
};

function CounterDetailContent({
  counter,
  onClose,
  onRelapseComplete,
}: {
  counter: QuitCounterWithPeriods;
  onClose: () => void;
  onRelapseComplete?: (counterId: string) => void;
}) {
  const router = useRouter();
  const { showToast, showError } = useFeedback();
  const [urgeOpen, setUrgeOpen] = useState(false);
  const [recoveryOpen, setRecoveryOpen] = useState(false);
  const [relapseOpen, setRelapseOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const label = counterDisplayLabel(counter);
  const frozen = counterFrozenElapsed(counter, counter.periods);
  const startIso = counterLiveStartIso(counter, counter.periods);
  const record = bestPeriodMs(counter.periods);
  const total = totalCleanMs(counter.periods);
  const relapses = relapseCount(counter.periods);
  const accentColor = counterAccentRgb(counter);
  const progressCardStyle = {
    background: `linear-gradient(145deg, ${counterAccentTint(counter, 0.11)} 0%, ${counterAccentTint(counter, 0.04)} 55%, rgba(255,255,255,0.02) 100%)`,
    borderColor: counterAccentTint(counter, 0.14),
  };
  const primaryActionStyle = {
    background: `linear-gradient(135deg, color-mix(in srgb, ${accentColor} 18%, transparent), color-mix(in srgb, ${accentColor} 32%, transparent))`,
  };

  async function handleRelapse() {
    setBusy(true);
    setErr(null);
    try {
      const res = await authedFetch(`/api/quit-counters/${counter.id}/relapse`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: note.trim() || null }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(formatApiError(res, j.error, "Erreur"));
      showToast("Compteur remis à zéro — ton historique reste", { type: "warning" });
      syncNativeWidgets();
      if (onRelapseComplete) {
        onRelapseComplete(counter.id);
      } else {
        setRecoveryOpen(true);
        setRelapseOpen(false);
      }
      router.refresh();
    } catch (e) {
      setErr(toActionErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  function confirmRelapse() {
    if (busy) return;
    triggerMotionHaptic("warning");
    void handleRelapse();
  }

  async function handleDelete() {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/api/quit-counters/${counter.id}`, { method: "DELETE" });
      if (!res.ok) {
        const j = (await res.json()) as { error?: string };
        throw new Error(j.error ?? "Erreur");
      }
      onClose();
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  function confirmDelete() {
    if (busy) return;
    triggerMotionHaptic("warning");
    void handleDelete();
  }

  async function handleArchive(archived: boolean) {
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch(`/api/quit-counters/${counter.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(j.error ?? "Erreur");
      triggerMotionHaptic("medium");
      showToast(archived ? "Compteur archivé" : "Compteur restauré");
      onClose();
      router.refresh();
    } catch (e) {
      showError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div
        className="habit-detail-sheet-portal motion-sheet-host fixed inset-0 z-[220] flex flex-col justify-end"
        data-motion-phase="enter"
      >
        <button
          type="button"
          className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
          aria-label="Fermer"
          onClick={onClose}
        />

        <AppSheetBody
          scrollable
          className="habit-detail-sheet relative z-10 mx-auto w-full max-w-lg shrink-0 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1.5 [-webkit-overflow-scrolling:touch]"
          style={counterSheetStyle(counter)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="counter-detail-title"
        >
          <span className="habit-detail-accent-line" aria-hidden />
          <div className="habit-detail-grabber" aria-hidden />

          <div className="flex items-center justify-between pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Fermer"
            >
              <X className="h-5 w-5" strokeWidth={2} />
            </button>
            <span className="h-10 w-10" aria-hidden />
          </div>

          <div className="mt-5 flex items-start gap-3">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/8 text-[1.75rem] leading-none"
              aria-hidden
            >
              {counterDisplayEmoji(counter)}
            </div>
            <div className="min-w-0 flex-1 pt-0.5">
              <h2
                id="counter-detail-title"
                className="truncate text-xl font-bold tracking-tight text-white"
              >
                {label}
              </h2>
              <p className="mt-1.5 flex items-center gap-1.5 text-sm text-neutral-400">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${counter.archived ? "bg-neutral-500" : "bg-emerald-400"}`}
                  aria-hidden
                />
                {counter.archived
                  ? "Archivé · compteur en pause"
                  : counter.is_discrete
                    ? "Mode discret · série en cours"
                    : "Série en cours"}
              </p>
            </div>
          </div>

          <div
            className="habit-detail-progress-card mt-5 rounded-2xl border p-4"
            style={progressCardStyle}
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold" style={{ color: accentColor }}>
                Temps sans rechute
              </span>
              <span className="text-sm font-bold tabular-nums text-white">
                {formatDurationMs(record)}
              </span>
            </div>

            <LiveCounterDisplay
              frozen={frozen ?? undefined}
              startIso={startIso ?? undefined}
              size="hero"
            />

            <div className="mt-4 flex items-center justify-between gap-2 text-xs text-neutral-500">
              <span className="tabular-nums">Total {formatDurationMs(total)}</span>
              <span>
                {relapses === 0
                  ? "🎯 Aucune rechute"
                  : `🔁 ${relapses} rechute${relapses > 1 ? "s" : ""}`}
              </span>
            </div>
          </div>

          <CounterPeriodHistory periods={counter.periods} />

          <div className="mt-4 space-y-2.5">
            {!counter.archived ? (
              <button
                type="button"
                onClick={() => {
                  triggerUrgeSheetOpenHaptic();
                  setUrgeOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-2xl border border-white/10 p-4 text-left transition-opacity hover:opacity-95"
                style={primaryActionStyle}
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-white"
                  aria-hidden
                >
                  <Wind className="h-5 w-5" strokeWidth={2.5} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold text-white">Envie maintenant</span>
                  <span className="mt-0.5 block text-xs text-white/55">
                    Respire, tiens bon — tu gères
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-white/40" strokeWidth={2} />
              </button>
            ) : null}

            {!counter.archived ? (
              !relapseOpen ? (
                <button
                  type="button"
                  onClick={() => setRelapseOpen(true)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.05] p-4 text-left transition-colors hover:bg-white/[0.08]"
                >
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80"
                    aria-hidden
                  >
                    <Flame className="h-5 w-5" strokeWidth={2} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-base font-semibold text-white">J&apos;ai rechuté</span>
                    <span className="mt-0.5 block text-xs text-neutral-500">
                      Repartir de zéro, sans jugement
                    </span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-neutral-600" strokeWidth={2} />
                </button>
              ) : (
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
                  <p className="text-sm font-medium text-white">Confirmer la rechute ?</p>
                  <p className="mt-1 text-xs text-neutral-400">
                    La période actuelle sera archivée. Tu repars de zéro — sans jugement.
                  </p>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Note optionnelle (déclencheur, contexte…)"
                    rows={2}
                    className="mt-3 w-full resize-none rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-white placeholder:text-neutral-500 outline-none"
                  />
                  {err ? <InlineAlert message={err} /> : null}
                  <div className="mt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setRelapseOpen(false)}
                      className="flex-1 rounded-xl border border-white/12 py-2 text-sm text-neutral-400"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={confirmRelapse}
                      className="flex-1 rounded-xl bg-red-500/80 py-2 text-sm font-medium text-white disabled:opacity-50"
                    >
                      {busy ? "…" : "Confirmer"}
                    </button>
                  </div>
                </div>
              )
            ) : null}

            {counter.archived ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleArchive(false)}
                className="flex w-full items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.05] p-4 text-left transition-colors hover:bg-white/[0.08] disabled:opacity-50"
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400"
                  aria-hidden
                >
                  <Archive className="h-5 w-5" strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold text-white">Restaurer le compteur</span>
                  <span className="mt-0.5 block text-xs text-neutral-500">
                    Réafficher dans ta liste active
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-neutral-600" strokeWidth={2} />
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleArchive(true)}
                className="flex w-full items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.05] p-4 text-left transition-colors hover:bg-white/[0.08] disabled:opacity-50"
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-300"
                  aria-hidden
                >
                  <Archive className="h-5 w-5" strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold text-white">Archiver le compteur</span>
                  <span className="mt-0.5 block text-xs text-neutral-500">
                    Masquer sans supprimer l&apos;historique
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-neutral-600" strokeWidth={2} />
              </button>
            )}

            {!deleteOpen ? (
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                disabled={busy}
                className="flex w-full items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.05] p-4 text-left transition-colors hover:bg-white/[0.08] disabled:opacity-50"
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-red-400"
                  aria-hidden
                >
                  <Trash2 className="h-5 w-5" strokeWidth={2} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold text-red-300">
                    Supprimer le compteur
                  </span>
                  <span className="mt-0.5 block text-xs text-neutral-500">
                    Efface tout l&apos;historique définitivement
                  </span>
                </span>
                <ChevronRight className="h-5 w-5 shrink-0 text-neutral-600" strokeWidth={2} />
              </button>
            ) : (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
                <p className="text-sm font-medium text-white">
                  {confirmDestructiveMessage("supprimer", "ce compteur")}
                </p>
                <p className="mt-1 text-xs text-neutral-400">
                  « {label} » et tout son historique seront effacés sans possibilité de
                  récupération.
                </p>
                {err ? <InlineAlert message={err} /> : null}
                <div className="mt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteOpen(false);
                      setErr(null);
                    }}
                    className="flex-1 rounded-xl border border-white/12 py-2 text-sm text-neutral-400"
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={confirmDelete}
                    className="flex-1 rounded-xl bg-red-500/80 py-2 text-sm font-medium text-white disabled:opacity-50"
                  >
                    {busy ? "…" : "Supprimer"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </AppSheetBody>
      </div>

      <UrgeSheet
        key={urgeOpen ? "open" : "closed"}
        open={urgeOpen}
        counter={counter}
        counterLabel={label}
        onClose={() => setUrgeOpen(false)}
        onHeld={() => {
          showToast("Belle tenue — tu as géré l'envie", { type: "success" });
        }}
        onWantRelapse={() => {
          setUrgeOpen(false);
          setRelapseOpen(true);
        }}
      />
      {!onRelapseComplete ? (
        <RecoverySheet
          open={recoveryOpen}
          counterLabel={label}
          onClose={() => {
            setRecoveryOpen(false);
            onClose();
          }}
          onRestartNow={() => {
            setRecoveryOpen(false);
            triggerUrgeSheetOpenHaptic();
            setUrgeOpen(true);
          }}
        />
      ) : null}
    </>
  );
}

export function CounterDetailSheet({
  counter,
  onClose,
  onRelapseComplete,
}: CounterDetailSheetProps) {
  const mounted = useMounted();

  useHideBottomNav(Boolean(counter));

  useEffect(() => {
    if (!counter) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [counter]);

  if (!counter || !mounted) return null;

  return createPortal(
    <CounterDetailContent
      key={counter.id}
      counter={counter}
      onClose={onClose}
      onRelapseComplete={onRelapseComplete}
    />,
    document.body,
  );
}
