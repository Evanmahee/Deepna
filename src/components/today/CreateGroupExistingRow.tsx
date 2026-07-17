"use client";

import { useState } from "react";
import { Plus, Users } from "lucide-react";
import type { TimeBlockRow } from "@/types/today";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";

/** Au-delà de ce seuil, on n'affiche que 4 groupes + « + » sur la ligne. */
export const EXISTING_GROUPS_COLLAPSE_THRESHOLD = 5;
export const EXISTING_GROUPS_COLLAPSED_VISIBLE = 4;

type CreateGroupExistingRowProps = {
  blocks: TimeBlockRow[];
  selectedBlockId?: string;
  onSelect?: (blockId: string) => void;
};

export function CreateGroupExistingRow({
  blocks,
  selectedBlockId = "",
  onSelect,
}: CreateGroupExistingRowProps) {
  const [expanded, setExpanded] = useState(false);

  if (blocks.length === 0) return null;

  const shouldCollapse = blocks.length > EXISTING_GROUPS_COLLAPSE_THRESHOLD;
  const visibleBlocks =
    shouldCollapse && !expanded
      ? blocks.slice(0, EXISTING_GROUPS_COLLAPSED_VISIBLE)
      : blocks;
  const hiddenCount = blocks.length - EXISTING_GROUPS_COLLAPSED_VISIBLE;

  return (
    <section className="mb-5">
      <h3 className="mb-2.5 flex items-center gap-2 px-0.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20">
          <Users className="h-4 w-4 text-emerald-300" strokeWidth={2.2} aria-hidden />
        </span>
        <span className="text-sm font-semibold text-white">Mes groupes</span>
      </h3>
      <div className="glass-dark-subtle rounded-2xl p-3">
        <div
          className={`group-edit-suggestions ${
            expanded ? "group-edit-suggestions--wrap" : "group-edit-suggestions--compact"
          }`}
        >
          {visibleBlocks.map((block) => {
            const active = selectedBlockId === block.id;
            const Tag = onSelect ? "button" : "span";
            return (
              <Tag
                key={block.id}
                type={onSelect ? "button" : undefined}
                onClick={onSelect ? () => onSelect(block.id) : undefined}
                className={[
                  "group-edit-chip create-group-existing-chip",
                  active ? "create-group-existing-chip--active" : "",
                  onSelect ? "" : "create-group-existing-chip--readonly",
                ]
                  .filter(Boolean)
                  .join(" ")}
              >
                <span aria-hidden>
                  <HabitEmojiDisplay emoji={block.icon_emoji ?? "📁"} size={18} />
                </span>
                {block.title}
              </Tag>
            );
          })}
          {shouldCollapse && !expanded ? (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              className="group-edit-chip group-edit-chip--more create-group-existing-chip--more"
              aria-label={`Voir ${hiddenCount} groupe${hiddenCount > 1 ? "s" : ""} de plus`}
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
