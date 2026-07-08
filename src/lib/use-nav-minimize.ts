"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type NavBarState = "expanded" | "compact";

const SCROLL_THRESHOLD = 8;
const TOP_EXPAND_Y = 20;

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

  const expand = useCallback(() => setState("expanded"), []);

  useEffect(() => {
    lastYRef.current = window.scrollY;

    const applyScroll = (scrollTop: number) => {
      const delta = scrollTop - lastYRef.current;

      if (scrollTop <= TOP_EXPAND_Y) {
        setState("expanded");
      } else if (delta > SCROLL_THRESHOLD) {
        setState("compact");
      } else if (delta < -SCROLL_THRESHOLD) {
        setState("expanded");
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

    document.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true });
      if (rafRef.current != null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return { state, expand };
}
