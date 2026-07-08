"use client";

import { useId, useState } from "react";
import { CircleHelp } from "lucide-react";

type FieldHelpTipProps = {
  text: string;
};

export function FieldHelpTip({ text }: FieldHelpTipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  return (
    <span className="group relative inline-flex shrink-0">
      <button
        type="button"
        aria-expanded={open}
        aria-describedby={open ? tooltipId : undefined}
        onClick={() => setOpen((value) => !value)}
        className="flex h-5 w-5 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        <CircleHelp className="h-3.5 w-3.5" aria-hidden />
        <span className="sr-only">Aide</span>
      </button>
      <span
        id={tooltipId}
        role="tooltip"
        className={`pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-lg bg-white/10 px-3 py-2 text-xs leading-relaxed text-white/80 shadow-lg backdrop-blur-sm transition-opacity ${
          open
            ? "opacity-100"
            : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
        }`}
      >
        {text}
      </span>
    </span>
  );
}
