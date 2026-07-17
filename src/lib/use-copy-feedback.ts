"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { MOTION_MS } from "@/lib/motion";

type UseCopyFeedbackOptions = {
  successMessage?: string;
  errorMessage?: string;
  toast?: boolean;
};

export function useCopyFeedback(options?: UseCopyFeedbackOptions) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  const clearCopiedTimer = useCallback(() => {
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearCopiedTimer, [clearCopiedTimer]);

  const notifyCopied = useCallback(
    (message?: string) => {
      clearCopiedTimer();
      setCopied(true);
      triggerMotionHaptic("success", { key: "copy-feedback" });
      if (options?.toast !== false) {
        showToast(message ?? options?.successMessage ?? "Copié", {
          type: "success",
        });
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
      }, MOTION_MS.base);
    },
    [clearCopiedTimer, options?.successMessage, options?.toast, showToast],
  );

  const notifyCopyFailed = useCallback(
    (message?: string) => {
      triggerMotionHaptic("error", { key: "copy-feedback-error" });
      showToast(
        message ?? options?.errorMessage ?? "Copie impossible",
        { type: "error" },
      );
    },
    [options?.errorMessage, showToast],
  );

  return { copied, notifyCopied, notifyCopyFailed };
}
