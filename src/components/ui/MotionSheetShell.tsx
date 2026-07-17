"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

type MotionSheetShellProps = ComponentPropsWithoutRef<"div"> & {
  children: ReactNode;
};

/** Enveloppe fixe pour sheets custom — animation d'entrée partagée. */
export function MotionSheetShell({
  children,
  className,
  ...props
}: MotionSheetShellProps) {
  return (
    <div
      className={cn("motion-sheet-host fixed inset-0 flex flex-col justify-end", className)}
      data-motion-phase="enter"
      {...props}
    >
      {children}
    </div>
  );
}

type MotionSheetBackdropProps = ComponentPropsWithoutRef<"button"> & {
  onClose: () => void;
};

export function MotionSheetBackdrop({
  onClose,
  className,
  ...props
}: MotionSheetBackdropProps) {
  return (
    <button
      type="button"
      className={cn(
        "motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet",
        className,
      )}
      aria-label="Fermer"
      onClick={onClose}
      {...props}
    />
  );
}
