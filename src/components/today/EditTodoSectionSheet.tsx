"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { CheckSquare, ChevronDown, Plus, Trash2 } from "lucide-react";
import { CreateHabitModal } from "@/components/today/CreateHabitModal";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { GradientButton } from "@/components/ui/gradient-button";
import { TodoSectionIdentityFields } from "@/components/today/TodoSectionIdentityFields";
import {
  assignHabitToTodoSection,
  hideTodoSectionGroup,
  readTodoSectionGroup,
  showTodoSection,
  updateTodoSectionGroup,
} from "@/lib/todo-section-groups";
import { confirmDestructiveAction } from "@/lib/confirm-destructive";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import { useFeedback } from "@/lib/use-feedback";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { useResolvedColorScheme } from "@/components/ThemeProvider";
import {
  habitCardSurfaceStyle,
  habitEmojiRingPastelStyle,
  habitPastelAccentHex,
} from "@/lib/habit-color-utils";
import { resolveVividHabitColor } from "@/lib/habit-colors";
import type { HabitRowData } from "@/types/today";

type EditTodoSectionSheetProps = {
  sectionId: string;
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
  habits?: HabitRowData[];
  accentByHabitId?: Map<string, string>;
};

function TodoSettingsSection({
  title,
  icon,
  iconClassName,
  children,
}: {
  title: string;
  icon: ReactNode;
  iconClassName: string;
  children: ReactNode;
}) {
  return (
    <section className="team-settings-section">
      <h3 className="mb-2.5 flex items-center gap-2 px-0.5">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
        >
          {icon}
        </span>
        <span className="text-sm font-semibold text-white">{title}</span>
      </h3>
      {children}
    </section>
  );
}

export function EditTodoSectionSheet({
  sectionId,
  open,
  onClose,
  onSaved,
  habits = [],
  accentByHabitId,
}: EditTodoSectionSheetProps) {
  const router = useRouter();
  const { showToast, showError } = useFeedback();
  const colorScheme = useResolvedColorScheme();
  const [title, setTitle] = useState("");
  const [emoji, setEmoji] = useState("✅");
  const [saving, setSaving] = useState(false);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);
  const [identityExpanded, setIdentityExpanded] = useState(false);
  const [identityFlash, setIdentityFlash] = useState(false);

  useHideBottomNav(open);

  function triggerIdentityFeedback() {
    setIdentityFlash(false);
    window.requestAnimationFrame(() => setIdentityFlash(true));
  }

  useEffect(() => {
    if (!open) return;
    const group = readTodoSectionGroup(sectionId);
    setTitle(group?.title ?? "À faire");
    setEmoji(group?.emoji ?? "✅");
    setCreateTaskOpen(false);
    setIdentityExpanded(false);
  }, [open, sectionId]);

  function taskAccent(habit: HabitRowData): string {
    return accentByHabitId?.get(habit.id) ?? resolveVividHabitColor(habit.icon_color);
  }

  if (!open) return null;

  function handleSaveAll() {
    triggerMotionHaptic("light");
    void saveAll();
  }

  async function saveAll() {
    const trimmed = title.trim();
    if (trimmed.length < 1) {
      showToast("Choisis un titre", { type: "error" });
      return;
    }
    setSaving(true);
    try {
      updateTodoSectionGroup(sectionId, { title: trimmed, emoji });
      onSaved?.();
      showToast("Modifications enregistrées", { type: "success" });
      onClose();
    } catch (e) {
      showError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  async function deleteTask(habit: HabitRowData) {
    if (!confirmDestructiveAction("supprimer", `« ${habit.name} »`)) return;
    triggerMotionHaptic("warning");
    setSaving(true);
    try {
      const res = await fetch(`/api/habits/${habit.id}`, { method: "DELETE" });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Suppression impossible");
      showToast("Tâche supprimée", { type: "warning" });
      router.refresh();
    } catch (e) {
      showError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  function handleAddTask() {
    triggerMotionHaptic("medium");
    setCreateTaskOpen(true);
  }

  function handleRemoveSection() {
    const confirmed = confirmDestructiveAction("supprimer", "le groupe de tâches");
    if (!confirmed) return;
    triggerMotionHaptic("warning");
    hideTodoSectionGroup(sectionId);
    showToast("Section masquée", { type: "warning" });
    onSaved?.();
    onClose();
  }

  function toggleIdentityPanel() {
    triggerMotionHaptic("light");
    setIdentityExpanded((prev) => !prev);
  }

  return (
    <>
      <div className="motion-sheet-host fixed inset-0 z-[200] flex flex-col justify-end" data-motion-phase="enter">
        <button
          type="button"
          className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
          aria-label="Fermer"
          onClick={onClose}
        />
        <AppSheetBody expanded className="flex w-full flex-col overflow-hidden rounded-t-[32px]">
          <header className="grid shrink-0 grid-cols-[2.75rem_1fr_2.75rem] items-center px-4 pb-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="glass-dark flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/20 active:scale-95"
              aria-label="Fermer"
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
            <h2 className="truncate text-center text-lg font-semibold text-white">
              Réglages section
            </h2>
            <span aria-hidden className="h-11 w-11" />
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-4">
            <div
              className={`glass-dark-subtle mb-5 overflow-hidden rounded-2xl ${
                identityFlash ? "todo-section-preview-card--flash" : ""
              }`}
              onAnimationEnd={identityFlash ? () => setIdentityFlash(false) : undefined}
            >
              <button
                type="button"
                onClick={toggleIdentityPanel}
                className="flex w-full items-center gap-3 p-3.5 text-left transition-colors hover:bg-white/[0.04] active:bg-white/[0.06]"
                aria-expanded={identityExpanded}
                aria-controls="todo-section-identity-panel"
              >
                <span
                  key={emoji}
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-amber-400/30 bg-amber-500/15 text-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${
                    identityFlash ? "todo-section-preview-emoji--pop" : ""
                  }`}
                  aria-hidden
                >
                  {emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    key={title.trim() || "À faire"}
                    className={`truncate text-base font-semibold text-white ${
                      identityFlash ? "todo-section-preview-title--pop" : ""
                    }`}
                  >
                    {title.trim() || "À faire"}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {identityExpanded
                      ? "Modifier le nom et l'emoji"
                      : "Section épinglée sur Aujourd'hui · Appuyer pour modifier"}
                  </p>
                </div>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-neutral-500 transition-transform duration-200 ${
                    identityExpanded ? "rotate-180" : ""
                  }`}
                  strokeWidth={2}
                  aria-hidden
                />
              </button>

              {identityExpanded ? (
                <div
                  id="todo-section-identity-panel"
                  className="border-t border-white/[0.06] px-3.5 pb-3.5 pt-3"
                >
                  <TodoSectionIdentityFields
                    title={title}
                    onTitleChange={setTitle}
                    emoji={emoji}
                    onEmojiChange={setEmoji}
                    onSelectionFeedback={triggerIdentityFeedback}
                  />
                </div>
              ) : null}
            </div>

            <TodoSettingsSection
              title="Tâches"
              icon={<CheckSquare className="h-4 w-4 text-sky-300" strokeWidth={2.2} />}
              iconClassName="bg-sky-500/20"
            >
              {habits.length > 0 ? (
                <ul className="team-settings-shares !mt-0">
                  {habits.map((habit) => {
                    const accent = taskAccent(habit);
                    return (
                      <li
                        key={habit.id}
                        className="team-settings-share-row team-settings-share-row--habit"
                        style={{
                          ...habitCardSurfaceStyle(accent, true, colorScheme),
                          ["--habit-accent" as string]: accent,
                          ["--habit-accent-pastel" as string]: habitPastelAccentHex(accent),
                        }}
                      >
                        <span
                          className="team-settings-share-icon team-settings-share-icon--habit"
                          style={habitEmojiRingPastelStyle(accent, colorScheme)}
                          aria-hidden
                        >
                          {habit.icon_emoji ?? "✅"}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="team-settings-share-title truncate">{habit.name}</p>
                          <p
                            className="team-settings-share-kind truncate"
                            style={{ color: habitPastelAccentHex(accent) }}
                          >
                            Chaque jour
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void deleteTask(habit)}
                          className="team-settings-share-remove"
                          aria-label={`Supprimer ${habit.name}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="team-settings-empty px-0.5">Aucune tâche dans cette section.</p>
              )}
            </TodoSettingsSection>

            <TodoSettingsSection
              title="Actions"
              icon={<Plus className="h-4 w-4 text-emerald-300" strokeWidth={2.2} />}
              iconClassName="bg-emerald-500/20"
            >
              <GradientButton
                type="button"
                disabled={saving}
                onClick={handleAddTask}
                className="team-settings-gradient-btn w-full"
              >
                <span className="team-settings-gradient-btn__icon" aria-hidden>
                  <Plus className="h-4 w-4" strokeWidth={2} />
                </span>
                <span className="team-settings-gradient-btn__label">Ajouter tâche</span>
              </GradientButton>
            </TodoSettingsSection>
          </div>

          <div className="shrink-0 space-y-2 border-t border-white/[0.06] px-4 pb-8 pt-3">
            <button
              type="button"
              disabled={saving}
              onClick={handleRemoveSection}
              className="team-settings-leave w-full rounded-2xl"
            >
              Supprimer groupe de tâches
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveAll}
              className="glass-primary w-full rounded-2xl py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {saving ? "Enregistrement…" : "Enregistrer les modifications"}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="w-full rounded-2xl border border-white/10 bg-white/5 py-3 text-sm font-medium text-neutral-400 transition-colors hover:bg-white/10 hover:text-white"
            >
              Fermer
            </button>
          </div>
        </AppSheetBody>
      </div>

      <CreateHabitModal
        open={createTaskOpen}
        onClose={() => setCreateTaskOpen(false)}
        initialView="custom"
        initialCategory="afaire"
        initialTodoSectionId={sectionId}
        skipPostGroupStep
        onHabitCreated={(habit) => {
          assignHabitToTodoSection(habit.id, sectionId);
          setCreateTaskOpen(false);
          showTodoSection(sectionId);
          router.refresh();
        }}
      />
    </>
  );
}
