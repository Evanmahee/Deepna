"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, FolderPlus, Plus, X } from "lucide-react";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { CreateHabitModal } from "@/components/today/CreateHabitModal";
import { CreateGroupModal } from "@/components/today/CreateGroupModal";
import type { TemplateCategory } from "@/lib/habit-templates";
import { showTodoSection } from "@/lib/todo-section-groups";
import { useMounted } from "@/lib/use-mounted";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type TodayAddMenuProps = {
  open: boolean;
  onClose: () => void;
  habitInitialView?: "templates" | "custom";
};

function TodayAddMenuSheet({
  onClose,
  onPickHabit,
  onPickTask,
  onPickGroup,
}: {
  onClose: () => void;
  onPickHabit: () => void;
  onPickTask: () => void;
  onPickGroup: () => void;
}) {
  useHideBottomNav();

  return (
    <div className="motion-sheet-host fixed inset-0 z-[200] flex flex-col justify-end" data-motion-phase="enter">
      <button
        type="button"
        className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
        aria-label="Fermer"
        onClick={onClose}
      />
      <AppSheetBody className="w-full rounded-t-[32px] px-4 pb-8 pt-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Ajouter</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full text-neutral-400 hover:text-white"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" strokeWidth={2} />
          </button>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={onPickHabit}
            className="glass-dark-subtle flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors hover:bg-white/10"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
              <Plus className="h-5 w-5" strokeWidth={2.5} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-medium text-white">Nouvelle habitude</span>
              <span className="mt-0.5 block text-xs text-neutral-500">
                Modèles ou création personnalisée
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onPickTask}
            className="glass-dark-subtle flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors hover:bg-white/10"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-300">
              <CheckCircle2 className="h-5 w-5" strokeWidth={2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-medium text-white">Tâche ponctuelle</span>
              <span className="mt-0.5 block text-xs text-neutral-500">
                Impôts, courses, rendez-vous… à cocher une fois
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onPickGroup}
            className="glass-dark-subtle flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-left transition-colors hover:bg-white/10"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-300">
              <FolderPlus className="h-5 w-5" strokeWidth={2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-medium text-white">Nouveau groupe d&apos;habitudes</span>
              <span className="mt-0.5 block text-xs text-neutral-500">
                Matin, soir, travail… sans limite d&apos;habitudes
              </span>
            </span>
          </button>
        </div>
      </AppSheetBody>
    </div>
  );
}

export function TodayAddMenu({
  open,
  onClose,
  habitInitialView = "templates",
}: TodayAddMenuProps) {
  const mounted = useMounted();
  const [menuOpen, setMenuOpen] = useState(false);
  const [habitOpen, setHabitOpen] = useState(false);
  const [groupOpen, setGroupOpen] = useState(false);
  const [habitCategory, setHabitCategory] = useState<TemplateCategory>("bonnes");
  const [habitModalView, setHabitModalView] = useState<"templates" | "custom">(
    habitInitialView,
  );

  useEffect(() => {
    if (!open) {
      setMenuOpen(false);
      setHabitOpen(false);
      setGroupOpen(false);
      return;
    }
    setMenuOpen(true);
    setHabitOpen(false);
    setGroupOpen(false);
    setHabitCategory("bonnes");
    setHabitModalView(habitInitialView);
  }, [open, habitInitialView]);

  function closeAll() {
    setMenuOpen(false);
    setHabitOpen(false);
    setGroupOpen(false);
    onClose();
  }

  if (!mounted) return null;

  return (
    <>
      {menuOpen
        ? createPortal(
            <TodayAddMenuSheet
              onClose={closeAll}
              onPickHabit={() => {
                setHabitCategory("bonnes");
                setHabitModalView("templates");
                setMenuOpen(false);
                setHabitOpen(true);
              }}
              onPickTask={() => {
                setHabitCategory("afaire");
                setHabitModalView("templates");
                setMenuOpen(false);
                setHabitOpen(true);
              }}
              onPickGroup={() => {
                setMenuOpen(false);
                setGroupOpen(true);
              }}
            />,
            document.body,
          )
        : null}

      <CreateHabitModal
        open={habitOpen}
        onClose={closeAll}
        onBack={() => {
          setHabitOpen(false);
          setMenuOpen(true);
        }}
        initialView={habitModalView}
        initialCategory={habitCategory}
        skipPostGroupStep={habitCategory === "afaire"}
        onHabitCreated={() => {
          if (habitCategory === "afaire") showTodoSection();
        }}
      />
      <CreateGroupModal
        open={groupOpen}
        onClose={closeAll}
        onBack={() => {
          setGroupOpen(false);
          setMenuOpen(true);
        }}
      />
    </>
  );
}
