"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { hardNavigate } from "@/lib/auth-session";
import { authedFetch, formatApiError, toActionErrorMessage } from "@/lib/ensure-server-session";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { SheetOverlay } from "@/components/ui/SheetOverlay";
import { glassInputClass } from "@/lib/glass";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import {
  ACCOUNT_DELETE_CONFIRM,
  ACCOUNT_DELETE_CONSEQUENCES,
} from "@/lib/delete-account";

type DeleteAccountSheetProps = {
  open: boolean;
  onClose: () => void;
  onExport?: () => void;
};

type DeleteAccountStep = "explain" | "confirm";

export function DeleteAccountSheet({ open, onClose, onExport }: DeleteAccountSheetProps) {
  useHideBottomNav(open);

  const titleId = useId();
  const descId = useId();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<DeleteAccountStep>("explain");
  const [confirm, setConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStep("explain");
    setConfirm("");
    setDeleting(false);
    setError(null);
  }, [open]);

  useEffect(() => {
    if (!open || step !== "confirm") return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => window.clearTimeout(timer);
  }, [open, step]);

  if (!open) return null;

  const canDelete = confirm === ACCOUNT_DELETE_CONFIRM;
  const backdropDismissible = step === "explain" && !deleting;

  function handleBackdropClose() {
    if (!backdropDismissible) return;
    onClose();
  }

  async function handleDelete() {
    if (!canDelete || deleting) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await authedFetch("/api/profile", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: ACCOUNT_DELETE_CONFIRM }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(formatApiError(res, json.error, "Suppression impossible"));
      }
      await createClient().auth.signOut();
      hardNavigate("/");
    } catch (e) {
      setError(toActionErrorMessage(e, "Erreur lors de la suppression"));
      setDeleting(false);
    }
  }

  return (
    <SheetOverlay
      onClose={handleBackdropClose}
      placement="center"
      backdropClassName={backdropDismissible ? undefined : "pointer-events-none"}
    >
      <AppSheetBody
        shader={false}
        className="delete-account-sheet w-full rounded-2xl p-5"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        {step === "explain" ? (
          <>
            <h3 id={titleId} className="text-lg font-semibold text-white">
              Supprimer définitivement mon compte
            </h3>
            <p id={descId} className="delete-account-sheet__intro">
              Cette action supprime ton compte Deepna et toutes les données qui y sont liées.
              Tu ne pourras plus te connecter avec cette adresse email.
            </p>

            <p className="delete-account-sheet__section-label">Conséquences</p>
            <ul className="delete-account-sheet__list">
              {ACCOUNT_DELETE_CONSEQUENCES.map((item) => (
                <li key={item} className="delete-account-sheet__list-item">
                  <Trash2
                    className="delete-account-sheet__list-icon h-3.5 w-3.5"
                    strokeWidth={2}
                    aria-hidden
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="delete-account-sheet__warning">
              <AlertTriangle
                className="delete-account-sheet__warning-icon h-4 w-4"
                strokeWidth={2}
                aria-hidden
              />
              <p className="delete-account-sheet__warning-text">
                Action définitive et irréversible — aucune récupération possible après
                confirmation.
              </p>
            </div>

            {onExport ? (
              <p className="delete-account-sheet__export-hint">
                Tu veux garder une copie ?{" "}
                <button type="button" className="delete-account-sheet__link" onClick={onExport}>
                  Exporter mes données avant de continuer
                </button>
              </p>
            ) : null}

            <div className="delete-account-sheet__actions">
              <button
                type="button"
                className="delete-account-sheet__btn delete-account-sheet__btn--secondary"
                onClick={onClose}
              >
                Annuler
              </button>
              <button
                type="button"
                className="delete-account-sheet__btn delete-account-sheet__btn--primary"
                onClick={() => setStep("confirm")}
              >
                Continuer
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 id={titleId} className="text-lg font-semibold text-white">
              Confirmation finale
            </h3>
            <p id={descId} className="delete-account-sheet__confirm-label">
              Pour supprimer définitivement ton compte, tape{" "}
              <span className="delete-account-sheet__confirm-code">{ACCOUNT_DELETE_CONFIRM}</span>{" "}
              ci-dessous.
            </p>

            <label className="sr-only" htmlFor={inputId}>
              Confirmation : tape {ACCOUNT_DELETE_CONFIRM}
            </label>
            <input
              ref={inputRef}
              id={inputId}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder={ACCOUNT_DELETE_CONFIRM}
              className={`delete-account-sheet__input ${glassInputClass}`}
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              inputMode="text"
              disabled={deleting}
              aria-invalid={confirm.length > 0 && !canDelete}
            />

            {error ? (
              <p className="delete-account-sheet__error" role="alert">
                {error}
              </p>
            ) : null}

            <div className="delete-account-sheet__actions">
              <button
                type="button"
                disabled={deleting}
                className="delete-account-sheet__btn delete-account-sheet__btn--secondary delete-account-sheet__btn--back"
                onClick={() => {
                  setError(null);
                  setConfirm("");
                  setStep("explain");
                }}
              >
                Retour
              </button>
              <button
                type="button"
                disabled={deleting || !canDelete}
                className="delete-account-sheet__btn delete-account-sheet__btn--danger"
                onClick={() => void handleDelete()}
              >
                {deleting ? "Suppression…" : "Supprimer définitivement"}
              </button>
            </div>
          </>
        )}
      </AppSheetBody>
    </SheetOverlay>
  );
}
