"use client";

import { useState } from "react";
import { Plus, Users } from "lucide-react";
import type { TodoSectionGroup } from "@/lib/todo-section-groups";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";

export const EXISTING_TODO_SECTIONS_COLLAPSE_THRESHOLD = 5;
export const EXISTING_TODO_SECTIONS_COLLAPSED_VISIBLE = 4;

type TodoSectionExistingRowProps = {
  sections: TodoSectionGroup[];
  selectedSectionId?: string;
  onSelect?: (sectionId: string) => void;
};

export function TodoSectionExistingRow({
  sections,
  selectedSectionId = "",
  onSelect,
}: TodoSectionExistingRowProps) {
  const [expanded, setExpanded] = useState(false);

  if (sections.length === 0) return null;

  const shouldCollapse = sections.length > EXISTING_TODO_SECTIONS_COLLAPSE_THRESHOLD;
  const visibleSections =
    shouldCollapse && !expanded
      ? sections.slice(0, EXISTING_TODO_SECTIONS_COLLAPSED_VISIBLE)
      : sections;
  const hiddenCount = sections.length - EXISTING_TODO_SECTIONS_COLLAPSED_VISIBLE;

  return (
    <section className="mb-5">
      <h3 className="mb-2.5 flex items-center gap-2 px-0.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/20">
          <Users className="h-4 w-4 text-sky-300" strokeWidth={2.2} aria-hidden />
        </span>
        <span className="text-sm font-semibold text-white">Mes sections</span>
      </h3>
      <div className="glass-dark-subtle rounded-2xl p-3">
        <div
          className={`group-edit-suggestions ${
            expanded ? "group-edit-suggestions--wrap" : "group-edit-suggestions--compact"
          }`}
        >
          {visibleSections.map((section) => {
            const active = selectedSectionId === section.id;
            const Tag = onSelect ? "button" : "span";
            return (
              <Tag
                key={section.id}
                type={onSelect ? "button" : undefined}
                onClick={onSelect ? () => onSelect(section.id) : undefined}
                className={[
                  "group-edit-chip create-group-existing-chip",
                  active ? "create-group-existing-chip--active" : "",
                  onSelect ? "" : "create-group-existing-chip--readonly",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span aria-hidden>
                  <HabitEmojiDisplay emoji={section.emoji} size={18} />
                </span>
                {section.title}
              </Tag>
            );
          })}
          {shouldCollapse && !expanded ? (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="group-edit-chip group-edit-chip--more create-group-existing-chip--more"
              aria-label={`Voir ${hiddenCount} section${hiddenCount > 1 ? "s" : ""} de plus`}
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} aria-hidden />
            </button>
          ) : null}
        </div>
        {shouldCollapse && expanded ? (
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="create-group-existing-collapse"
          >
            Réduire
          </button>
        ) : null}
      </div>
    </section>
  );
}
