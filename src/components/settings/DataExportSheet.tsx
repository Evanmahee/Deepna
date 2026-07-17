"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Check, FileJson, Shield } from "lucide-react";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { SheetOverlay } from "@/components/ui/SheetOverlay";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import {
  DATA_EXPORT_CONTENT_ITEMS,
  downloadDataExport,
  formatLastExportLabel,
  readLastExportAt,
} from "@/lib/data-export";

type DataExportSheetProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

type ExportStep = "preview" | "loading" | "success" | "error";

export function DataExportSheet({ open, onClose, onSuccess }: DataExportSheetProps) {
  useHideBottomNav(open);

  const [step, setStep] = useState<ExportStep>("preview");
  const [error, setError] = useState<string | null>(null);
  const [lastExportLabel, setLastExportLabel] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setStep("preview");
    setError(null);
    setLastExportLabel(formatLastExportLabel(readLastExportAt()));
  }, [open]);

  if (!open) return null;

  async function handleDownload() {
    setStep("loading");
    setError(null);
    try {
      await downloadDataExport();
      setLastExportLabel(formatLastExportLabel(readLastExportAt()));
      setStep("success");
      onSuccess?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
      setStep("error");
    }
  }

  function handleClose() {
    onClose();
  }

  return (
    <SheetOverlay onClose={handleClose} placement="center">
      <AppSheetBody shader={false} className="data-export-sheet w-full rounded-2xl p-5">
        {step === "success" ? (
          <>
            <div className="data-export-sheet__success">
              <span className="data-export-sheet__success-icon" aria-hidden>
                <Check size={22} strokeWidth={2.5} />
              </span>
              <h3 className="data-export-sheet__success-title">Export téléchargé</h3>
              <p className="data-export-sheet__success-text">
                Ton fichier JSON a été enregistré sur cet appareil. Conserve-le en lieu sûr.
              </p>
              {lastExportLabel ? (
                <p className="data-export-sheet__last-export">
                  Dernier export : {lastExportLabel}
                </p>
              ) : null}
            </div>
            <div className="data-export-sheet__actions">
              <button
                type="button"
                className="data-export-sheet__btn data-export-sheet__btn--success"
                onClick={handleClose}
              >
                Fermer
              </button>
            </div>
          </>
        ) : (
          <>
            <h3 className="text-lg font-semibold text-white">Exporter mes données</h3>
            <p className="data-export-sheet__intro">
              Télécharge une copie complète de tes données Deepna. Le fichier reste sur ton
              appareil — rien n&apos;est envoyé vers un service externe.
            </p>

            <p className="data-export-sheet__section-label">Contenu de l&apos;export</p>
            <ul className="data-export-sheet__list">
              {DATA_EXPORT_CONTENT_ITEMS.map((item) => (
                <li key={item} className="data-export-sheet__list-item">
                  <Check
                    className="data-export-sheet__list-icon h-3.5 w-3.5"
                    strokeWidth={2.5}
                    aria-hidden
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <span className="data-export-sheet__format">
              <FileJson size={14} strokeWidth={2} aria-hidden />
              Format JSON (.json)
            </span>

            <div className="data-export-sheet__warning">
              <Shield
                className="data-export-sheet__warning-icon h-4 w-4"
                strokeWidth={2}
                aria-hidden
              />
              <p className="data-export-sheet__warning-text">
                Ce fichier peut contenir des informations personnelles (email, habitudes,
                historique). Ne le partage qu&apos;avec des personnes ou outils de confiance.
              </p>
            </div>

            {lastExportLabel ? (
              <p className="data-export-sheet__last-export">
                Dernier export sur cet appareil : {lastExportLabel}
              </p>
            ) : null}

            {step === "error" && error ? (
              <p className="data-export-sheet__error" role="alert">
                <AlertTriangle
                  className="mr-1.5 inline h-3.5 w-3.5 align-text-bottom"
                  strokeWidth={2}
                  aria-hidden
                />
                {error}
              </p>
            ) : null}

            <div className="data-export-sheet__actions">
              <button
                type="button"
                disabled={step === "loading"}
                className="data-export-sheet__btn data-export-sheet__btn--secondary"
                onClick={handleClose}
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={step === "loading"}
                className="data-export-sheet__btn data-export-sheet__btn--primary"
                onClick={() => void handleDownload()}
              >
                {step === "loading" ? "Préparation…" : "Télécharger l'export"}
              </button>
            </div>
          </>
        )}
      </AppSheetBody>
    </SheetOverlay>
  );
}
