"use client";

import { useCallback } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import type { ToastOptions, ToastType } from "@/components/ui/ToastProvider";

export function useFeedback() {
  const { showToast } = useToast();

  const showError = useCallback(
    (message: string) => {
      triggerMotionHaptic("error");
      showToast(message, { type: "error" });
    },
    [showToast],
  );

  const showSuccess = useCallback(
    (message: string, options?: Omit<ToastOptions, "type">) => {
      triggerMotionHaptic("success", { key: "feedback-success", debounceMs: 80 });
      showToast(message, { type: "success", ...options });
    },
    [showToast],
  );

  const showWarning = useCallback(
    (message: string, options?: Omit<ToastOptions, "type">) => {
      triggerMotionHaptic("warning", { key: "feedback-warning", debounceMs: 80 });
      showToast(message, { type: "warning", ...options });
    },
    [showToast],
  );

  const showInfo = useCallback(
    (message: string, options?: Omit<ToastOptions, "type">) => {
      showToast(message, { type: "info", ...options });
    },
    [showToast],
  );

  return { showToast, showError, showSuccess, showWarning, showInfo };
}

export type { ToastType };
