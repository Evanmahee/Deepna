"use client";

import { useEffect, useState } from "react";
import { Archive, Check, RotateCcw } from "lucide-react";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { AppLink } from "@/components/ui/AppLink";
import { SheetOverlay } from "@/components/ui/SheetOverlay";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import { authedFetch, formatApiError, toActionErrorMessage } from "@/lib/ensure-server-session";

type FreshStartSheetProps = {
  open: boolean;
  archivedHref: string;
  onClose: () => void;
  onSuccess?: (archivedCount: number) => void;
};

type FreshStartStep = "preview" | "loading" | "success" | "error";

const FRESH_START_POINTS = [
  "Tes habitudes actives seront archivées — elles disparaissent d'Aujourd'hui",
  "Aucune donnée historique n'est supprimée (journaux, séries, statistiques)",
  "Tu pourras les restaurer à tout moment depuis Habitudes archivées",
] as const;

function habitCountLabel(count: number | null, loading: boolean, loadFailed: boolean): string {
  if (loadFailed) return "Impossible de charger le nombre d'habitudes";
  if (loading || count === null) return "Chargement…";
  if (count === 0) return "Aucune habitude active";
  if (count === 1) return "1 habitude active concernée";
  return `${count} habitudes actives concernées`;
}

export function FreshStartSheet({
  open,
  archivedHref,
  onClose,
  onSuccess,
}: FreshStartSheetProps) {
  useHideBottomNav(open);

  const [step, setStep] = useState<FreshStartStep>("preview");
  const [activeCount, setActiveCount] = useState<number | null>(null);
  const [countLoading, setCountLoading] = useState(false);
  const [countLoadFailed, setCountLoadFailed] = useState(false);
  const [archivedCount, setArchivedCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStep("preview");
    setError(null);
    setArchivedCount(0);
    setCountLoading(true);
    setCountLoadFailed(false);
    setActiveCount(null);

    void (async () => {
      try {
        const res = await authedFetch("/api/habits");
        const json = (await res.json()) as { habits?: unknown[]; error?: string };
        if (!res.ok) throw new Error(formatApiError(res, json.error, "Chargement impossible"));
        setActiveCount(json.habits?.length ?? 0);
      } catch (e) {
        setActiveCount(null);
        setCountLoadFailed(true);
        setError(toActionErrorMessage(e, "Impossible de charger tes habitudes"));
      } finally {
        setCountLoading(false);
      }
    })();
  }, [open]);

  if (!open) return null;

  async function handleArchive() {
    setStep("loading");
    setError(null);
    try {
      const res = await authedFetch("/api/habits/archive-all", { method: "POST" });
      const json = (await res.json()) as { archived_count?: number; error?: string };
      if (!res.ok) throw new Error(formatApiError(res, json.error, "Archivage impossible"));
      const count = json.archived_count ?? 0;
      setArchivedCount(count);
      setStep("success");
      onSuccess?.(count);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
      setStep("error");
    }
  }

  function handleClose() {
    onClose();
  }

  const countLabel = habitCountLabel(activeCount, countLoading, countLoadFailed);
  const canArchive = !countLoading && !countLoadFailed && activeCount !== null && activeCount > 0;

  return (
    <SheetOverlay onClose={handleClose} placement="center">
      <AppSheetBody shader={false} className="fresh-start-sheet w-full rounded-2xl p-5">
        {step === "success" ? (
          <>
            <div className="fresh-start-sheet__success">
              <span className="fresh-start-sheet__success-icon" aria-hidden>
                <Check size={22} strokeWidth={2.5} />
              </span>
              <h3 className="fresh-start-sheet__success-title">
                {archivedCount > 0
                  ? `${archivedCount} habitude${archivedCount > 1 ? "s" : ""} archivée${archivedCount > 1 ? "s" : ""}`
                  : "Aucune habitude à archiver"}
              </h3>
              <p className="fresh-start-sheet__success-text">
                {archivedCount > 0
                  ? "Tes habitudes sont en sécurité. Tu peux les restaurer quand tu veux depuis Habitudes archivées."
                  : "Tu n'avais aucune habitude active — rien n'a changé."}
              </p>
              {archivedCount > 0 ? (
                <AppLink href={archivedHref} className="fresh-start-sheet__archived-link">
                  Voir les habitudes archivées
                </AppLink>
              ) : null}
            </div>
            <div className="fresh-start-sheet__actions">
              <button
                type="button"
                className="fresh-start-sheet__btn fresh-start-sheet__btn--close"
                onClick={handleClose}
              >
                Fermer
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 className="text-lg font-semibold text-white">Archiver toutes mes habitudes</h3>
            <p className="fresh-start-sheet__intro">
              Repartir sur une base propre sans perdre ton historique. Cette action est réversible.
            </p>

            <span
              className={[
                "fresh-start-sheet__count",
                activeCount === 0 ? "fresh-start-sheet__count--none" : "",
              ].join(" ")}
            >
              <Archive size={13} strokeWidth={2.2} aria-hidden />
              {countLabel}
            </span>

            <ul className="fresh-start-sheet__list">
              {FRESH_START_POINTS.map((point) => (
                <li key={point} className="fresh-start-sheet__list-item">
                  <RotateCcw
                    className="fresh-start-sheet__list-icon h-3.5 w-3.5"
                    strokeWidth={2.2}
                    aria-hidden
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <p className="fresh-start-sheet__note">
              Les compteurs d&apos;arrêt et le reste de ton compte ne sont pas affectés par cette
              action.
            </p>

            {step === "error" && error ? (
              <p className="fresh-start-sheet__error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="fresh-start-sheet__actions">
              <button
                type="button"
                disabled={step === "loading"}
                className="fresh-start-sheet__btn fresh-start-sheet__btn--secondary"
                onClick={handleClose}
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={step === "loading" || !canArchive}
                className="fresh-start-sheet__btn fresh-start-sheet__btn--primary"
                onClick={() => void handleArchive()}
              >
                {step === "loading" ? "Archivage…" : "Archiver les habitudes"}
              </button>
            </div>
          </>
        )}
      </AppSheetBody>
    </SheetOverlay>
  );
}
