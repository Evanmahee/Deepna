"use client";

import { useState } from "react";
import { AlignJustify } from "lucide-react";
import { SortHabitsModal } from "@/components/today/SortHabitsModal";
import { triggerMotionHaptic } from "@/lib/motion-haptics";

export function HeaderOrganizeButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const btnClass =
    className ??
    "glass-pill motion-press flex h-11 w-11 items-center justify-center rounded-full text-neutral-300 transition-colors hover:text-white";

  function handleOpen() {
    triggerMotionHaptic("light");
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className={btnClass}
        aria-label="Organiser habitudes, groupes et tâches"
        aria-expanded={open}
      >
        <AlignJustify strokeWidth={1.9} />
      </button>
      <SortHabitsModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
