"use client";

import { WidgetSlotPreviewContent } from "@/components/settings/WidgetSlotPreviewContent";
import type { WidgetSlotKey, WidgetSnapshot } from "@/types/widgets";

const FAMILIES: {
  id: string;
  emoji: string;
  title: string;
  description: string;
  slots: WidgetSlotKey[];
}[] = [
  {
    id: "today",
    emoji: "📅",
    title: "Aujourd'hui",
    description: "Progression du jour, prochaine habitude, validation rapide",
    slots: ["today_small", "today_medium", "today_large"],
  },
  {
    id: "counter",
    emoji: "⏱️",
    title: "Compteur",
    description: "Temps sans rechute, record, bouton « J'ai rechuté »",
    slots: ["counter_small", "counter_medium", "counter_large"],
  },
  {
    id: "focus",
    emoji: "🎯",
    title: "Focus",
    description: "Une habitude en cours — style minimaliste",
    slots: ["focus_small"],
  },
  {
    id: "mantra",
    emoji: "✨",
    title: "Mantra",
    description: "Ta phrase du jour sur fond doux",
    slots: ["mantra_small"],
  },
];

const SIZE_LABELS: Record<string, string> = {
  small: "Petit",
  medium: "Moyen",
  large: "Grand",
};

function slotSize(slot: WidgetSlotKey): string {
  if (slot.endsWith("_small")) return "small";
  if (slot.endsWith("_medium")) return "medium";
  return "large";
}

export function WidgetPreviewGallery({
  snapshot,
  onConfigure,
}: {
  snapshot: WidgetSnapshot;
  onConfigure: (slot: WidgetSlotKey) => void;
}) {
  const slots = snapshot.slots ?? {};

  return (
    <div className="flex w-full flex-col gap-5">
      {FAMILIES.map((family) => {
        const familySlots = family.slots.filter((slot) => slots[slot]);
        if (familySlots.length === 0) return null;

        return (
          <section
            key={family.id}
            className="flex w-full flex-col gap-3 rounded-2xl border border-neutral-200/80 bg-white/95 p-4 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl"
                aria-hidden
              >
                {family.emoji}
              </span>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-neutral-900">{family.title}</h3>
                <p className="mt-0.5 text-xs leading-relaxed text-neutral-500">
                  {family.description}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {familySlots.map((slot) => {
                const preview = slots[slot];
                if (!preview) return null;
                const size = slotSize(slot);

                return (
                  <button
                    key={slot}
                    type="button"
                    className="flex w-full flex-col gap-3 rounded-xl border border-neutral-200/70 bg-neutral-50/90 p-3 text-left shadow-sm transition active:scale-[0.99]"
                    onClick={() => onConfigure(slot)}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-neutral-900">
                        {SIZE_LABELS[size]}
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-blue-600">
                        Configurer →
                      </span>
                    </div>

                    <div className="flex w-full justify-center">
                      <WidgetSlotPreviewContent slot={slot} preview={preview} framed />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
