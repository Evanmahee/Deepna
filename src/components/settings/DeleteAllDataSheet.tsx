"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Check, Trash2 } from "lucide-react";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { SheetOverlay } from "@/components/ui/SheetOverlay";
import { glassInputClass } from "@/lib/glass";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import { authedFetch, formatApiError, toActionErrorMessage } from "@/lib/ensure-server-session";
import {
  DELETE_ALL_DATA_CONFIRM,
  DELETE_ALL_DATA_ITEMS,
  DELETE_ALL_DATA_KEPT,
} from "@/lib/delete-all-user-data";

type DeleteAllDataSheetProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  onDismissSuccess?: () => void;
  onExport?: () => void;
};

type DeleteStep = "preview" | "loading" | "success" | "error";

export function DeleteAllDataSheet({
  open,
  onClose,
  onSuccess,
  onDismissSuccess,
  onExport,
}: DeleteAllDataSheetProps) {
  useHideBottomNav(open);

  const [step, setStep] = useState<DeleteStep>("preview");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStep("preview");
    setConfirm("");
    setError(null);
  }, [open]);

  if (!open) return null;

  const canConfirm = confirm === DELETE_ALL_DATA_CONFIRM;

  async function handleDelete() {
    if (!canConfirm) return;
    setStep("loading");
    setError(null);
    try {
      const res = await authedFetch("/api/data/delete-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: DELETE_ALL_DATA_CONFIRM }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(formatApiError(res, json.error, "Suppression impossible"));
      setStep("success");
      onSuccess?.();
    } catch (e) {
      setError(toActionErrorMessage(e));
      setStep("error");
    }
  }

  function handleClose() {
    onClose();
  }

  return (
    <SheetOverlay onClose={handleClose} placement="center">
      <AppSheetBody shader={false} className="delete-all-data-sheet w-full rounded-2xl p-5">
        {step === "success" ? (
          <>
            <div className="delete-all-data-sheet__success">
              <span className="delete-all-data-sheet__success-icon" aria-hidden>
                <Check size={22} strokeWidth={2.5} />
              </span>
              <h3 className="delete-all-data-sheet__success-title">Données effacées</h3>
              <p className="delete-all-data-sheet__success-text">
                Toutes tes données Deepna ont été supprimées. Ton compte reste actif — tu
                peux repartir de zéro.
              </p>
            </div>
            <div className="delete-all-data-sheet__actions">
              <button
                type="button"
                className="delete-all-data-sheet__btn delete-all-data-sheet__btn--primary"
                onClick={() => {
                  handleClose();
                  onDismissSuccess?.();
                }}
              >
                Fermer
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 className="text-lg font-semibold text-white">Supprimer toutes mes données</h3>
            <p className="delete-all-data-sheet__intro">
              Action irréversible. Tout ton contenu Deepna sera définitivement effacé de nos
              serveurs.
            </p>

            {onExport ? (
              <p className="delete-all-data-sheet__export-hint">
                Tu veux garder une copie ?{" "}
                <button type="button" className="delete-all-data-sheet__link" onClick={onExport}>
                  Exporter mes données
                </button>{" "}
                avant de continuer.
              </p>
            ) : null}

            <p className="delete-all-data-sheet__section-label">Sera supprimé</p>
            <ul className="delete-all-data-sheet__list">
              {DELETE_ALL_DATA_ITEMS.map((item) => (
                <li key={item} className="delete-all-data-sheet__list-item">
                  <Trash2
                    className="delete-all-data-sheet__list-icon h-3.5 w-3.5"
                    strokeWidth={2}
                    aria-hidden
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <p className="delete-all-data-sheet__section-label">Sera conservé</p>
            <ul className="delete-all-data-sheet__list delete-all-data-sheet__list--kept">
              {DELETE_ALL_DATA_KEPT.map((item) => (
                <li key={item} className="delete-all-data-sheet__list-item">
                  <Check
                    className="delete-all-data-sheet__list-icon delete-all-data-sheet__list-icon--kept h-3.5 w-3.5"
                    strokeWidth={2.5}
                    aria-hidden
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="delete-all-data-sheet__warning">
              <AlertTriangle
                className="delete-all-data-sheet__warning-icon h-4 w-4"
                strokeWidth={2}
                aria-hidden
              />
              <p className="delete-all-data-sheet__warning-text">
                Cette action ne supprime pas ton compte. Pour fermer définitivement ton compte,
                utilise « Supprimer mon compte ».
              </p>
            </div>

            <p className="delete-all-data-sheet__confirm-label">
              Tape <strong className="text-white">{DELETE_ALL_DATA_CONFIRM}</strong> pour
              confirmer :
            </p>
            <input
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder={DELETE_ALL_DATA_CONFIRM}
              className={`mt-2 ${glassInputClass}`}
              autoComplete="off"
              aria-label={`Confirmation : tape ${DELETE_ALL_DATA_CONFIRM}`}
            />

            {step === "error" && error ? (
              <p className="delete-all-data-sheet__error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="delete-all-data-sheet__actions">
              <button
                type="button"
                disabled={step === "loading"}
                className="delete-all-data-sheet__btn delete-all-data-sheet__btn--secondary"
                onClick={handleClose}
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={step === "loading" || !canConfirm}
                className="delete-all-data-sheet__btn delete-all-data-sheet__btn--danger"
                onClick={() => void handleDelete()}
              >
                {step === "loading" ? "Suppression…" : "Effacer toutes mes données"}
              </button>
            </div>
          </>
        )}
      </AppSheetBody>
    </SheetOverlay>
  );
}
