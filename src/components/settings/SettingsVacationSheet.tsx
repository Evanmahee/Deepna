"use client";

import { useEffect, useState } from "react";
import { Check, Palmtree, X } from "lucide-react";
import {
  readVacationModeEnabled,
  writeVacationModeEnabled,
} from "@/lib/vacation-mode-prefs";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type SettingsVacationSheetProps = {
  open: boolean;
  onClose: () => void;
  onChange?: (enabled: boolean) => void;
};

const PAUSED_ITEMS = [
  "Rappels visuels et pression sur l'écran Aujourd'hui",
  "Suivi actif du jour — tu consultes sans obligation",
];

const KEPT_ITEMS = [
  "Toutes tes habitudes restent enregistrées",
  "Tes séries et compteurs ne sont pas réinitialisés",
  "Ton historique et tes statistiques sont conservés",
  "Tu réactives manuellement quand tu es prêt",
];

function VacationBulletList({
  items,
  icon,
  variant,
}: {
  items: string[];
  icon: string;
  variant: "pause" | "keep";
}) {
  return (
    <ul className="vacation-sheet__list">
      {items.map((item) => (
        <li
          key={item}
          className={[
            "vacation-sheet__list-item",
            variant === "keep" ? "vacation-sheet__list-item--kept" : "",
          ].join(" ")}
        >
          <span className="vacation-sheet__list-icon" aria-hidden>
            {icon}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function SettingsVacationSheet({
  open,
  onClose,
  onChange,
}: SettingsVacationSheetProps) {
  useHideBottomNav(open);
  const [enabled, setEnabled] = useState(false);
  const [step, setStep] = useState<"main" | "confirmed">("main");

  useEffect(() => {
    if (!open) return;
    setEnabled(readVacationModeEnabled());
    setStep("main");
  }, [open]);

  if (!open) return null;

  function activate() {
    writeVacationModeEnabled(true);
    setEnabled(true);
    onChange?.(true);
    setStep("confirmed");
  }

  function deactivate() {
    writeVacationModeEnabled(false);
    setEnabled(false);
    onChange?.(false);
    onClose();
  }

  return (
    <div className="vacation-sheet motion-sheet-host fixed inset-0 z-[240] flex flex-col justify-end" data-motion-phase="enter">
      <button
        type="button"
        className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
        aria-label="Fermer"
        onClick={onClose}
      />
      <AppSheetBody
        shader={false}
        className="w-full rounded-t-[36px] px-4 pb-8 pt-3"
        role="dialog"
        aria-modal="true"
        aria-labelledby="vacation-sheet-title"
      >
        <div className="sheet-drag-handle" aria-hidden />

        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-amber-400/20 bg-amber-400/10 text-amber-300/90"
              aria-hidden
            >
              <Palmtree className="h-[18px] w-[18px]" strokeWidth={2} />
            </span>
            <h2
              id="vacation-sheet-title"
              className="truncate text-lg font-semibold text-white"
            >
              Mode vacances
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/8 text-neutral-300 hover:bg-white/12 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {step === "confirmed" ? (
          <div className="vacation-sheet__confirm">
            <span className="vacation-sheet__confirm-icon" aria-hidden>
              <Check className="h-6 w-6" strokeWidth={2.5} />
            </span>
            <p className="vacation-sheet__confirm-title">Mode vacances activé</p>
            <p className="vacation-sheet__confirm-text">
              Tes séries et ton historique sont intacts. Reprends quand tu veux
              en désactivant le mode depuis ici ou les Réglages.
            </p>
            <button
              type="button"
              className="vacation-sheet__btn vacation-sheet__btn--primary"
              onClick={onClose}
            >
              Compris
            </button>
          </div>
        ) : enabled ? (
          <>
            <div className="vacation-sheet__status">
              <span className="vacation-sheet__status-dot" aria-hidden />
              <p className="vacation-sheet__status-label">Mode vacances actif</p>
            </div>
            <p className="vacation-sheet__intro mt-3">
              Tu es en pause bienveillante sur Aujourd&apos;hui. Rien n&apos;est
              supprimé — tu reprends à ton rythme.
            </p>

            <div className="vacation-sheet__block">
              <p className="vacation-sheet__block-title">En pause</p>
              <VacationBulletList items={PAUSED_ITEMS} icon="◦" variant="pause" />
            </div>

            <div className="vacation-sheet__block">
              <p className="vacation-sheet__block-title">Toujours conservé</p>
              <VacationBulletList items={KEPT_ITEMS} icon="✓" variant="keep" />
            </div>

            <button
              type="button"
              className="vacation-sheet__btn vacation-sheet__btn--deactivate"
              onClick={deactivate}
            >
              Désactiver le mode vacances
            </button>
            <button
              type="button"
              className="vacation-sheet__btn vacation-sheet__btn--ghost"
              onClick={onClose}
            >
              Fermer
            </button>
          </>
        ) : (
          <>
            <p className="vacation-sheet__intro">
              Mets Aujourd&apos;hui en pause sans perdre ta progression. Idéal
              pour les vacances, un week-end ou une pause volontaire.
            </p>

            <div className="vacation-sheet__summary">
              <p className="vacation-sheet__summary-title">Avant d&apos;activer</p>
              <p className="vacation-sheet__summary-text">
                Les rappels visuels seront suspendus. Tes habitudes, séries et
                historique restent exactement où tu les as laissés.
              </p>
            </div>

            <div className="vacation-sheet__block">
              <p className="vacation-sheet__block-title">Ce qui est mis en pause</p>
              <VacationBulletList items={PAUSED_ITEMS} icon="◦" variant="pause" />
            </div>

            <div className="vacation-sheet__block">
              <p className="vacation-sheet__block-title">Ce qui est conservé</p>
              <VacationBulletList items={KEPT_ITEMS} icon="✓" variant="keep" />
            </div>

            <button
              type="button"
              className="vacation-sheet__btn vacation-sheet__btn--primary"
              onClick={activate}
            >
              Activer le mode vacances
            </button>
            <p className="mt-3 text-center text-xs leading-relaxed text-neutral-500">
              Réactivation manuelle uniquement — aucune date de fin automatique.
            </p>
            <button
              type="button"
              className="vacation-sheet__btn vacation-sheet__btn--ghost"
              onClick={onClose}
            >
              Pas maintenant
            </button>
          </>
        )}
      </AppSheetBody>
    </div>
  );
}
