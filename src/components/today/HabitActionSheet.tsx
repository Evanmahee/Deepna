"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Archive,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  Copy,
  Eraser,
  FastForward,
  Flag,
  Hash,
  LineChart,
  MoreHorizontal,
  NotebookPen,
  Repeat,
  RotateCcw,
  SquarePen,
  StickyNote,
  Trash2,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import type { HabitRowData } from "@/types/today";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import { useToast } from "@/components/ui/ToastProvider";
import { toActionErrorMessage } from "@/lib/ensure-server-session";

type HabitActionSheetProps = {
  habit: HabitRowData | null;
  logDate: string;
  completed: boolean;
  onClose: () => void;
  onBack?: () => void;
  onComplete: () => Promise<void>;
  onFail: () => Promise<void>;
  onSkip: () => Promise<void>;
  onResetToday: () => Promise<void>;
  onEdit: () => void;
  onEditValue: () => void;
  onAddNote: () => void;
  onInspect: () => void;
  onDuplicate: () => Promise<void>;
  onResetHistory: () => Promise<void>;
  onArchive: () => Promise<void>;
  onDelete: () => Promise<void>;
};

type GridAction = {
  id: string;
  label: string;
  icon: LucideIcon;
  danger?: boolean;
  onClick: () => void | Promise<void>;
};

function ActionGridItem({
  label,
  icon: Icon,
  danger,
  onClick,
}: Omit<GridAction, "id">) {
  return (
    <button
      type="button"
      onClick={() => void onClick()}
      className="flex flex-col items-center gap-2 border-b border-white/5 px-1 py-3 text-center transition active:opacity-70"
    >
      <Icon
        className={`h-6 w-6 ${danger ? "text-red-400" : "text-emerald-300"}`}
        strokeWidth={1.75}
      />
      <span
        className={`text-[11px] leading-tight ${
          danger ? "text-red-400" : "text-neutral-300"
        }`}
      >
        {label}
      </span>
    </button>
  );
}

function ListRow({
  label,
  icon: Icon,
  onClick,
  chevron = false,
}: {
  label: string;
  icon: LucideIcon;
  onClick?: () => void;
  chevron?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 px-1 py-3 text-left transition active:opacity-70"
    >
      <Icon className="h-5 w-5 shrink-0 text-emerald-300" strokeWidth={1.75} />
      <span className="flex-1 text-sm text-white">{label}</span>
      {chevron ? (
        <ChevronDown className="h-4 w-4 text-neutral-500" strokeWidth={2} />
      ) : null}
    </button>
  );
}

export function HabitActionSheet({
  habit,
  logDate,
  completed,
  onClose,
  onBack,
  onComplete,
  onFail,
  onSkip,
  onResetToday,
  onEdit,
  onEditValue,
  onAddNote,
  onInspect,
  onDuplicate,
  onResetHistory,
  onArchive,
  onDelete,
}: HabitActionSheetProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [moreOpen, setMoreOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  useHideBottomNav(Boolean(habit));

  if (!habit) {
    return null;
  }

  const handleBack = onBack ?? onClose;

  async function run(action: () => void | Promise<void>, options?: { closeSheet?: boolean }) {
    if (busy) {
      return;
    }
    setBusy(true);
    try {
      await action();
      if (options?.closeSheet !== false) {
        handleBack();
      }
    } catch (e) {
      showToast(toActionErrorMessage(e), { type: "error" });
    } finally {
      setBusy(false);
    }
  }

  const todayActions: GridAction[] = [
    {
      id: "skip",
      label: "Sauter",
      icon: FastForward,
      onClick: () => run(() => onSkip()),
    },
    {
      id: "fail",
      label: "Défaire",
      icon: Undo2,
      onClick: () => run(() => onFail()),
    },
    {
      id: "reset-today",
      label: "Réinitialiser",
      icon: RotateCcw,
      onClick: () => run(() => onResetToday()),
    },
    {
      id: "duplicate",
      label: "Dupliquer",
      icon: Copy,
      onClick: () =>
        run(async () => {
          await onDuplicate();
        }),
    },
    {
      id: "note",
      label: "Ajouter une note",
      icon: NotebookPen,
      onClick: () => {
        onClose();
        onAddNote();
      },
    },
    {
      id: "reset-history",
      label: "Réinitialiser l'historique",
      icon: Eraser,
      onClick: () =>
        run(async () => {
          await onResetHistory();
        }),
    },
    {
      id: "edit-value",
      label: "Modifier la valeur",
      icon: Hash,
      onClick: () => {
        onClose();
        onEditValue();
      },
    },
    {
      id: "edit",
      label: "Modifier",
      icon: SquarePen,
      onClick: () => {
        onClose();
        onEdit();
      },
    },
    {
      id: "archive",
      label: "Archiver",
      icon: Archive,
      onClick: () =>
        run(async () => {
          await onArchive();
          onClose();
        }, { closeSheet: false }),
    },
    {
      id: "delete",
      label: "Supprimer",
      icon: Trash2,
      danger: true,
      onClick: () =>
        run(async () => {
          await onDelete();
          onClose();
        }, { closeSheet: false }),
    },
  ];

  return (
    <div className="motion-sheet-host fixed inset-0 z-[260] flex flex-col justify-end" data-motion-phase="enter">
      <button
        type="button"
        className="flex-1 bg-black/60"
        aria-label="Retour à la fiche"
        onClick={handleBack}
      />
      <AppSheetBody expanded className="w-full overflow-y-auto rounded-t-[32px] px-4 pb-8 pt-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleBack}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Retour à la fiche"
          >
            <ChevronLeft className="h-5 w-5" strokeWidth={2} />
          </button>
          <button
            type="button"
            disabled={busy || completed}
            onClick={() =>
              void run(async () => {
                if (!completed) {
                  await onComplete();
                }
              })
            }
            className="flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-sm font-semibold text-emerald-300 transition active:opacity-70 disabled:opacity-40"
          >
            <Check className="h-4 w-4" strokeWidth={2.25} />
            Terminer
          </button>
        </div>

        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-white/20" />

        <p className="mb-3 text-sm font-medium text-neutral-400">Aujourd&apos;hui</p>

        <div className="grid grid-cols-3 border-b border-white/10">
          {todayActions.map((action) => (
            <ActionGridItem key={action.id} {...action} />
          ))}
        </div>

        <ListRow
          label="Statistiques"
          icon={LineChart}
          onClick={() => {
            onClose();
            router.push("/stats");
          }}
        />

        <button
          type="button"
          onClick={() => setMoreOpen((o) => !o)}
          className="flex w-full items-center gap-3 border-b border-white/10 px-1 py-3 text-left"
        >
          <MoreHorizontal className="h-5 w-5 shrink-0 text-emerald-300" strokeWidth={1.75} />
          <span className="flex-1 text-sm text-white">Plus</span>
          <ChevronDown
            className={`h-4 w-4 text-neutral-500 transition ${moreOpen ? "rotate-180" : ""}`}
            strokeWidth={2}
          />
        </button>

        {moreOpen ? (
          <div className="border-b border-white/10 pb-2 pl-2">
            <ListRow
              label="Historique"
              icon={BookOpen}
              onClick={() => {
                onClose();
                router.push("/stats");
              }}
            />
            <ListRow
              label="Plan d'objectifs"
              icon={Flag}
              onClick={() => {
                onClose();
                router.push("/profile#goals");
              }}
            />
            <ListRow
              label="Plan de Répétition"
              icon={Repeat}
              onClick={() => {
                onClose();
                onEdit();
              }}
            />
            <ListRow
              label="Notes"
              icon={StickyNote}
              onClick={() => {
                onClose();
                onInspect();
              }}
            />
          </div>
        ) : null}

        <p className="mt-4 text-center text-xs text-neutral-600">{logDate}</p>
      </AppSheetBody>
    </div>
  );
}
