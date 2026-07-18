"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { WidgetSlotPreviewContent } from "@/components/settings/WidgetSlotPreviewContent";
import { allowedSourceKinds, WIDGET_SLOT_LABELS } from "@/lib/widget-config";
import { glassInputClass } from "@/lib/glass";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import { useMounted } from "@/lib/use-mounted";
import type {
  WidgetChoiceItem,
  WidgetSlotKey,
  WidgetSlotPreview,
  WidgetSourceKind,
} from "@/types/widgets";

const selectClass = `${glassInputClass} w-full rounded-xl px-3 py-2 text-base`;

const SOURCE_LABELS: Record<WidgetSourceKind, string> = {
  auto: "Automatique",
  habit: "Habitude",
  group: "Groupe du jour",
  counter: "Compteur",
  team_share: "Partage équipe",
};

type WidgetConfigSheetProps = {
  open: boolean;
  slot: WidgetSlotKey | null;
  preview: WidgetSlotPreview | null;
  meta: {
    habit_options: WidgetChoiceItem[];
    group_options: WidgetChoiceItem[];
    counter_options: WidgetChoiceItem[];
    team_share_options: WidgetChoiceItem[];
  };
  saving: boolean;
  onClose: () => void;
  onSave: (payload: {
    slot: WidgetSlotKey;
    source_kind: WidgetSourceKind;
    source_id: string | null;
  }) => void;
};

function optionsForKind(
  kind: WidgetSourceKind,
  meta: WidgetConfigSheetProps["meta"],
): WidgetChoiceItem[] {
  switch (kind) {
    case "habit":
      return meta.habit_options;
    case "group":
      return meta.group_options;
    case "counter":
      return meta.counter_options;
    case "team_share":
      return meta.team_share_options;
    default:
      return [];
  }
}

export function WidgetConfigSheet({
  open,
  slot,
  preview,
  meta,
  saving,
  onClose,
  onSave,
}: WidgetConfigSheetProps) {
  const mounted = useMounted();
  const [sourceKind, setSourceKind] = useState<WidgetSourceKind>("auto");
  const [sourceId, setSourceId] = useState<string>("");

  useHideBottomNav(open);

  useEffect(() => {
    if (!preview) return;
    setSourceKind(preview.config.source_kind);
    setSourceId(preview.config.source_id ?? "");
  }, [preview, slot]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const allowedKinds = useMemo(
    () => (slot ? allowedSourceKinds(slot) : ["auto" as const]),
    [slot],
  );

  const sourceOptions = optionsForKind(sourceKind, meta);
  const needsSource = sourceKind !== "auto";

  if (!mounted || !open || !slot || !preview) return null;

  return createPortal(
    <div
      className="habit-detail-sheet-portal motion-sheet-host fixed inset-0 z-[300] flex flex-col justify-end"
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
        expanded
        shader={false}
        className="habit-detail-sheet relative z-10 mx-auto w-full max-w-lg shrink-0 overflow-y-auto rounded-t-2xl px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 [-webkit-overflow-scrolling:touch]"
        role="dialog"
        aria-modal="true"
        aria-labelledby="widget-config-title"
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" aria-hidden />
        <h2 id="widget-config-title" className="text-lg font-semibold text-white">
          {WIDGET_SLOT_LABELS[slot]}
        </h2>
        <p className="mt-1 text-sm text-white/45">
          Choisis ce que ce widget affiche. L&apos;aperçu ci-dessous correspond à la taille
          réelle sur l&apos;écran d&apos;accueil.
        </p>

        <div className="widget-size-frame-wrap mt-4">
          <WidgetSlotPreviewContent slot={slot} preview={preview} framed />
        </div>

        <div className="mt-5 space-y-3">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-white">Source</span>
            <select
              className={selectClass}
              value={sourceKind}
              onChange={(e) => {
                const next = e.target.value as WidgetSourceKind;
                setSourceKind(next);
                setSourceId("");
              }}
            >
              {allowedKinds.map((kind) => (
                <option key={kind} value={kind}>
                  {SOURCE_LABELS[kind]}
                </option>
              ))}
            </select>
          </label>

          {needsSource ? (
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-white">
                {SOURCE_LABELS[sourceKind]}
              </span>
              <select
                className={selectClass}
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
              >
                <option value="">Sélectionner…</option>
                {sourceOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.emoji} {option.name}
                    {option.subtitle ? ` — ${option.subtitle}` : ""}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>

        <div className="mt-6 flex gap-2">
          <button
            type="button"
            className="flex-1 rounded-xl border border-white/15 px-4 py-2.5 text-sm font-medium text-white"
            onClick={onClose}
          >
            Annuler
          </button>
          <button
            type="button"
            className="flex-1 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
            disabled={saving || (needsSource && !sourceId)}
            onClick={() =>
              onSave({
                slot,
                source_kind: sourceKind,
                source_id: needsSource ? sourceId : null,
              })
            }
          >
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </AppSheetBody>
    </div>,
    document.body,
  );
}
