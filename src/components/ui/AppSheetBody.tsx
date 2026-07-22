"use client";

import { useEffect, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { resetIosInputZoom } from "@/lib/ios-viewport";
import { AppSheetShaderBackground } from "@/components/ui/AppSheetShaderBackground";

type AppSheetBodyProps = ComponentPropsWithoutRef<"div"> & {
  children: ReactNode;
  foregroundClassName?: string;
  /** Scroll natif (tactile + trackpad) sur le panneau entier. */
  scrollable?: boolean;
  /** Hauteur dépliée standard (réf. fiche habitude). */
  expanded?: boolean;
  /** Mesh WebGL — désactivé dans les sheets Paramètres pour la perf. */
  shader?: boolean;
};

/** Corps de sheet/modal avec fond mesh animé (thème Modèles). */
export function AppSheetBody({
  children,
  className,
  foregroundClassName,
  scrollable = false,
  expanded = false,
  shader = true,
  ...props
}: AppSheetBodyProps) {
  useEffect(() => {
    return () => {
      resetIosInputZoom();
    };
  }, []);

  return (
    <div
      className={cn(
        "app-sheet motion-sheet-panel relative flex flex-col",
        shader ? "app-sheet--shader" : "app-sheet--plain",
        scrollable ? "overflow-x-hidden overflow-y-auto overscroll-contain" : "overflow-hidden",
        expanded && "app-sheet--expanded",
        className,
      )}
      {...props}
    >
      {shader ? <AppSheetShaderBackground /> : null}
      <div
        className={cn(
          "app-sheet__foreground relative z-[2] flex min-h-0 flex-1 flex-col",
          foregroundClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}
