"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type NavBarState = "expanded" | "compact";

const EXPAND_SCROLL_THRESHOLD = 8;
const TOP_EXPAND_Y = 20;
const COLLAPSE_LOCK_MS = 1050;
const COLLAPSE_TOUCH_PX = 2;
const COLLAPSE_SCROLL_PX = 1;

function shouldIgnoreScrollTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest('[role="dialog"]') ||
      target.closest("[data-scroll-root-ignore]") ||
      target.closest(".glass-overlay"),
  );
}

function readScrollTop(target: EventTarget | null): number | null {
  if (target === document || target === document.documentElement || target === document.body) {
    return window.scrollY;
  }
  if (!(target instanceof HTMLElement)) return null;
  if (target.scrollHeight <= target.clientHeight + 1) return null;
  return target.scrollTop;
}

export function useNavMinimize() {
  const [state, setState] = useState<NavBarState>("expanded");
  const lastYRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const collapseLockRef = useRef(false);
  const collapseTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  const expand = useCallback(() => {
    collapseLockRef.current = false;
    if (collapseTimerRef.current != null) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    setState("expanded");
  }, []);

  const collapse = useCallback(() => {
    setState((prev) => {
      if (prev === "compact") return prev;

      collapseLockRef.current = true;
      if (collapseTimerRef.current != null) {
        window.clearTimeout(collapseTimerRef.current);
      }
      collapseTimerRef.current = window.setTimeout(() => {
        collapseLockRef.current = false;
        collapseTimerRef.current = null;
      }, COLLAPSE_LOCK_MS);

      return "compact";
    });
  }, []);

  useEffect(() => {
    lastYRef.current = window.scrollY;

    const canCollapse = (scrollTop: number) => scrollTop > TOP_EXPAND_Y;

    const applyScroll = (scrollTop: number) => {
      const delta = scrollTop - lastYRef.current;

      if (scrollTop <= TOP_EXPAND_Y) {
        collapseLockRef.current = false;
        setState((prev) => (prev === "expanded" ? prev : "expanded"));
      } else if (delta > COLLAPSE_SCROLL_PX) {
        collapse();
      } else if (delta < -EXPAND_SCROLL_THRESHOLD && !collapseLockRef.current) {
        setState((prev) => (prev === "expanded" ? prev : "expanded"));
      }

      lastYRef.current = scrollTop;
    };

    const onScroll = (event: Event) => {
      if (shouldIgnoreScrollTarget(event.target)) return;
      if (rafRef.current != null) return;

      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const scrollTop = readScrollTop(event.target);
        if (scrollTop == null) return;
        applyScroll(scrollTop);
      });
    };

    const onTouchStart = (event: TouchEvent) => {
      if (shouldIgnoreScrollTarget(event.target)) return;
      touchStartYRef.current = event.touches[0]?.clientY ?? null;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (shouldIgnoreScrollTarget(event.target)) return;
      const startY = touchStartYRef.current;
      const currentY = event.touches[0]?.clientY;
      if (startY == null || currentY == null) return;

      const scrollTop = readScrollTop(event.target) ?? window.scrollY;
      if (!canCollapse(scrollTop)) return;

      // Doigt vers le haut → scroll vers le bas → rétracter tout de suite.
      if (currentY < startY - COLLAPSE_TOUCH_PX) {
        collapse();
      }
    };

    const onTouchEnd = () => {
      touchStartYRef.current = null;
    };

    const onWheel = (event: WheelEvent) => {
      if (shouldIgnoreScrollTarget(event.target)) return;
      if (!canCollapse(window.scrollY)) return;
      if (event.deltaY > 0) {
        collapse();
      }
    };

    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    document.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
    document.addEventListener("touchmove", onTouchMove, { passive: true, capture: true });
    document.addEventListener("touchend", onTouchEnd, { passive: true, capture: true });
    document.addEventListener("touchcancel", onTouchEnd, { passive: true, capture: true });
    document.addEventListener("wheel", onWheel, { passive: true, capture: true });

    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      document.removeEventListener("touchstart", onTouchStart, { capture: true });
      document.removeEventListener("touchmove", onTouchMove, { capture: true });
      document.removeEventListener("touchend", onTouchEnd, { capture: true });
      document.removeEventListener("touchcancel", onTouchEnd, { capture: true });
      document.removeEventListener("wheel", onWheel, { capture: true });
      if (rafRef.current != null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (collapseTimerRef.current != null) {
        window.clearTimeout(collapseTimerRef.current);
      }
    };
  }, [collapse]);

  return { state, expand };
}
