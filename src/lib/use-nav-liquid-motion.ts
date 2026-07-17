"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type RefObject,
  type TouchEvent as ReactTouchEvent,
} from "react";

export type NavMotion = {
  tx: number;
  ty: number;
  scaleX: number;
  scaleY: number;
  skew: number;
};

export type NavIndicatorScrub = {
  x: number;
  width: number;
  index: number;
};

const REST: NavMotion = {
  tx: 0,
  ty: 0,
  scaleX: 1,
  scaleY: 1,
  skew: 0,
};

const SCRUB_THRESHOLD_PX = 8;

function rubber(value: number, limit: number, factor: number): number {
  const abs = Math.abs(value);
  const damp = 1 - Math.min(1, abs / limit) * 0.62;
  return value * factor * damp;
}

function motionFromDelta(dx: number, dy: number, strength: number): NavMotion {
  const tx = rubber(dx, 110, 0.26 * strength);
  const ty = rubber(dy, 96, 0.32 * strength);
  const stretch = Math.min(Math.abs(dx) + Math.abs(dy) * 0.6, 72);

  return {
    tx,
    ty,
    scaleX: 1 + stretch * 0.0022,
    scaleY: 1 - stretch * 0.0013,
    skew: dx * 0.045 * strength,
  };
}

function motionFromBarScrub(dy: number): NavMotion {
  const ty = rubber(dy, 48, 0.18);
  const stretch = Math.min(Math.abs(dy), 36);
  return {
    tx: 0,
    ty,
    scaleX: 1 + stretch * 0.0014,
    scaleY: 1 - stretch * 0.0008,
    skew: 0,
  };
}

function scrubFromTouch(
  bar: HTMLElement,
  clientX: number,
  itemCount: number,
): NavIndicatorScrub {
  const rect = bar.getBoundingClientRect();
  const tabW = rect.width / itemCount;
  const localX = clientX - rect.left;
  const index = Math.max(0, Math.min(itemCount - 1, Math.floor(localX / tabW)));
  return { x: index * tabW, width: tabW, index };
}

function isCoarsePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

function shouldIgnoreTouchTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(
    target.closest('[role="dialog"]') ||
      target.closest("[data-scroll-root-ignore]") ||
      target.closest(".glass-overlay"),
  );
}

export function useNavLiquidMotion(
  barRef: RefObject<HTMLDivElement | null>,
  itemCount: number,
) {
  const [motion, setMotion] = useState<NavMotion>(REST);
  const [scrub, setScrub] = useState<NavIndicatorScrub | null>(null);
  const [springing, setSpringing] = useState(true);
  const barDragRef = useRef(false);
  const pageDragRef = useRef(false);
  const touchStartRef = useRef({ x: 0, y: 0 });
  const movedRef = useRef(false);
  const scrubbingRef = useRef(false);
  const lastScrubIndexRef = useRef<number | null>(null);

  const blockNextClickRef = useRef(false);

  const resetMotion = useCallback(() => {
    setSpringing(true);
    setMotion(REST);
  }, []);

  useEffect(() => {
    if (!isCoarsePointer()) return;

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1 || shouldIgnoreTouchTarget(event.target)) return;
      if (barDragRef.current) return;

      pageDragRef.current = true;
      touchStartRef.current = {
        x: event.touches[0].clientX,
        y: event.touches[0].clientY,
      };
      setSpringing(false);
    };

    const onTouchMove = (event: TouchEvent) => {
      if (!pageDragRef.current || barDragRef.current || event.touches.length !== 1) return;

      const dx = event.touches[0].clientX - touchStartRef.current.x;
      const dy = event.touches[0].clientY - touchStartRef.current.y;
      setMotion(motionFromDelta(dx, dy, 1));
    };

    const onTouchEnd = () => {
      pageDragRef.current = false;
      resetMotion();
    };

    document.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("touchend", onTouchEnd, { passive: true });
    document.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      document.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("touchend", onTouchEnd);
      document.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [resetMotion]);

  const onBarTouchStart = useCallback((event: ReactTouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) return;

    barDragRef.current = true;
    pageDragRef.current = false;
    movedRef.current = false;
    scrubbingRef.current = false;
    lastScrubIndexRef.current = null;
    touchStartRef.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
    setSpringing(false);
    setScrub(null);
  }, []);

  const onBarTouchMove = useCallback(
    (event: ReactTouchEvent<HTMLDivElement>) => {
      if (!barDragRef.current || event.touches.length !== 1) return;

      const bar = barRef.current;
      if (!bar) return;

      const dx = event.touches[0].clientX - touchStartRef.current.x;
      const dy = event.touches[0].clientY - touchStartRef.current.y;

      if (Math.abs(dx) + Math.abs(dy) > SCRUB_THRESHOLD_PX) {
        movedRef.current = true;
      }

      if (movedRef.current) {
        scrubbingRef.current = true;
        const nextScrub = scrubFromTouch(bar, event.touches[0].clientX, itemCount);
        lastScrubIndexRef.current = nextScrub.index;
        setScrub(nextScrub);
        setMotion(motionFromBarScrub(dy));
        return;
      }

      setMotion(motionFromDelta(dx, dy, 1.35));
    },
    [barRef, itemCount],
  );

  const onBarTouchEnd = useCallback(() => {
    const wasScrubbing = scrubbingRef.current;
    const scrubIndex = wasScrubbing ? lastScrubIndexRef.current : null;
    barDragRef.current = false;
    scrubbingRef.current = false;
    lastScrubIndexRef.current = null;
    movedRef.current = false;
    if (wasScrubbing) {
      blockNextClickRef.current = true;
    }
    setScrub(null);
    resetMotion();
    return scrubIndex;
  }, [resetMotion]);

  const onBarClickCapture = useCallback((event: MouseEvent<HTMLDivElement>) => {
    if (!blockNextClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    blockNextClickRef.current = false;
  }, []);

  return {
    motion,
    scrub,
    springing,
    barTouchHandlers: {
      onTouchStart: onBarTouchStart,
      onTouchMove: onBarTouchMove,
      onTouchEnd: onBarTouchEnd,
      onTouchCancel: onBarTouchEnd,
      onClickCapture: onBarClickCapture,
    },
  };
}
