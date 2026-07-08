"use client";

import { useState } from "react";
import { TodayAddMenu } from "@/components/today/TodayAddMenu";

type FloatingAddButtonProps = {
  initialView?: "templates" | "custom";
};

export function FloatingAddButton({
  initialView = "templates",
}: FloatingAddButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="focus-pro-fab fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full text-3xl font-light shadow-lg transition-transform hover:scale-105 active:scale-95"
        aria-label="Ajouter"
      >
        +
      </button>
      <TodayAddMenu
        open={open}
        onClose={() => setOpen(false)}
        habitInitialView={initialView}
      />
    </>
  );
}
