"use client";

import { useState } from "react";
import { AlignJustify } from "lucide-react";
import { SortHabitsModal } from "@/components/today/SortHabitsModal";

export function HeaderOrganizeButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const btnClass =
    className ??
    "glass-pill flex h-11 w-11 items-center justify-center rounded-full text-neutral-300 transition-colors hover:text-white active:scale-95";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={btnClass}
        aria-label="Trier les habitudes"
      >
        <AlignJustify strokeWidth={1.9} />
      </button>
      <SortHabitsModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
