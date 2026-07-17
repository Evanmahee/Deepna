"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { MOTION_MS } from "@/lib/motion";

export type ToastType = "info" | "success" | "warning" | "error";

export type ToastOptions = {
  type?: ToastType;
  duration?: number;
};

type ToastContextValue = {
  showToast: (message: string, options?: ToastOptions) => void;
};

type ToastState = {
  message: string;
  type: ToastType;
  phase: "enter" | "exit";
};

const ToastContext = createContext<ToastContextValue | null>(null);

const DEFAULT_DURATION_MS = 2400;

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return { showToast: () => {} };
  }
  return ctx;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const removeTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (hideTimerRef.current != null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (removeTimerRef.current != null) {
      window.clearTimeout(removeTimerRef.current);
      removeTimerRef.current = null;
    }
  }, []);

  const showToast = useCallback(
    (message: string, options?: ToastOptions) => {
      clearTimers();

      const duration = options?.duration ?? DEFAULT_DURATION_MS;
      const type = options?.type ?? "info";

      setToast({ message, type, phase: "enter" });

      hideTimerRef.current = window.setTimeout(() => {
        setToast((current) =>
          current ? { ...current, phase: "exit" } : null,
        );
      }, Math.max(0, duration - MOTION_MS.fast));

      removeTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, duration);
    },
    [clearTimers],
  );

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          data-motion-phase={toast.phase}
          className={`motion-toast motion-toast--${toast.type} fixed bottom-28 left-1/2 z-[400] max-w-[90vw] -translate-x-1/2 rounded-xl bg-surface px-4 py-3 text-sm font-medium text-white ring-1 ring-white/10`}
        >
          {toast.message}
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}
