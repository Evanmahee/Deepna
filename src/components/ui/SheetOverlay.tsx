"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SheetOverlayProps = {
  children: ReactNode;
  onClose: () => void;
  className?: string;
  placement?: "bottom" | "center";
  zIndexClass?: string;
  backdropClassName?: string;
};

export function SheetOverlay({
  children,
  onClose,
  className,
  placement = "bottom",
  zIndexClass = "z-[300]",
  backdropClassName,
}: SheetOverlayProps) {
  if (placement === "center") {
    return (
      <div
        className={cn(
          "motion-sheet-host fixed inset-0 flex items-end justify-center p-4 sm:items-center",
          zIndexClass,
          className,
        )}
        data-motion-phase="enter"
      >
        <button
          type="button"
          className={cn("motion-sheet-backdrop absolute inset-0 bg-black/70", backdropClassName)}
          aria-label="Fermer"
          onClick={onClose}
        />
        <div className="motion-sheet-panel relative z-[1] w-full max-w-md">{children}</div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "motion-sheet-host glass-overlay fixed inset-0 flex flex-col justify-end",
        zIndexClass,
        className,
      )}
      data-motion-phase="enter"
    >
      <button
        type="button"
        className={cn("motion-sheet-backdrop flex-1", backdropClassName)}
        aria-label="Fermer"
        onClick={onClose}
      />
      <div className="motion-sheet-panel relative z-[1]">{children}</div>
    </div>
  );
}
