"use client";

import { useCallback } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { error as hapticError, triggerHaptic } from "@/lib/haptics";

export function useFeedback() {
  const { showToast } = useToast();

  const showError = useCallback(
    (message: string) => {
      triggerHaptic(hapticError);
      showToast(message);
    },
    [showToast],
  );

  return { showToast, showError };
}
