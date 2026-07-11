"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { LiquidGlassCanvas } from "@/components/ui/LiquidGlassCanvas";
import { NAV_ITEMS } from "@/lib/nav-items";
import { useNavLiquidMotion } from "@/lib/use-nav-liquid-motion";
import { useNavMinimize, type NavBarState } from "@/lib/use-nav-minimize";

const items = NAV_ITEMS;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  if (href === "/profile") {
    return (
      pathname === "/profile" ||
      pathname === "/identity" ||
      pathname === "/goals" ||
      pathname.startsWith("/profile/")
    );
  }
  if (href === "/settings") {
    return pathname === "/settings" || pathname.startsWith("/settings/");
  }
  if (href === "/partage") {
    return pathname === "/partage" || pathname.startsWith("/partage/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function navTransform(
  state: NavBarState,
  motion: { tx: number; ty: number; scaleX: number; scaleY: number; skew: number },
): string {
  const baseScale = state === "compact" ? 0.96 : 1;
  const baseTy = state === "compact" ? 2 : 0;

  return [
    `translate3d(${motion.tx}px, ${baseTy + motion.ty}px, 0)`,
    `scale(${baseScale * motion.scaleX}, ${baseScale * motion.scaleY})`,
    `skewX(${motion.skew}deg)`,
  ].join(" ");
}

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { state, expand } = useNavMinimize();
  const barRef = useRef<HTMLDivElement>(null);
  const { motion, scrub, springing, barTouchHandlers } = useNavLiquidMotion(
    barRef,
    items.length,
  );
  const [indicator, setIndicator] = useState({ x: 0, width: 0 });

  const activeIndex = items.findIndex(({ href }) => isActive(pathname, href));
  const hidden = pathname.startsWith("/login");
  const scrubIndex = scrub?.index ?? null;

  const navTransformStyle = useMemo(
    () => navTransform(state, motion),
    [motion, state],
  );

  const barDeformStyle = useMemo(() => {
    const dragging =
      !springing &&
      (Math.abs(motion.tx) > 0.5 ||
        Math.abs(motion.ty) > 0.5 ||
        Math.abs(motion.skew) > 0.1);
    if (!dragging) return undefined;

    const rx = 28 + Math.min(Math.abs(motion.skew) * 1.6, 16);
    const ry = 24 - Math.min(Math.abs(motion.ty) * 0.22, 7);
    return { borderRadius: `${rx}px / ${ry}px` } as const;
  }, [motion, springing]);

  const measureIndicator = useCallback(() => {
    const bar = barRef.current;
    if (!bar || activeIndex < 0) return;

    const activeEl = bar.querySelector<HTMLElement>(`[data-nav-index="${activeIndex}"]`);
    if (!activeEl) return;

    const barRect = bar.getBoundingClientRect();
    const itemRect = activeEl.getBoundingClientRect();
    setIndicator({
      x: itemRect.left - barRect.left,
      width: itemRect.width,
    });
  }, [activeIndex]);

  useLayoutEffect(() => {
    if (hidden) return;

    measureIndicator();
    const bar = barRef.current;
    if (!bar) return;

    const observer = new ResizeObserver(measureIndicator);
    observer.observe(bar);
    window.addEventListener("resize", measureIndicator);

    const onTransitionEnd = (event: TransitionEvent) => {
      if (event.propertyName === "width" || event.propertyName === "height") {
        measureIndicator();
      }
    };
    bar.addEventListener("transitionend", onTransitionEnd);

    const t = window.setTimeout(measureIndicator, 460);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measureIndicator);
      bar.removeEventListener("transitionend", onTransitionEnd);
      window.clearTimeout(t);
    };
  }, [activeIndex, pathname, state, hidden, measureIndicator]);

  const handleBarTouchEnd = useCallback(() => {
    const scrubIndexOnRelease = barTouchHandlers.onTouchEnd();
    if (scrubIndexOnRelease != null) {
      const target = items[scrubIndexOnRelease];
      if (target && !isActive(pathname, target.href)) {
        router.push(target.href);
      }
    }
  }, [barTouchHandlers, pathname, router]);

  const indicatorX = scrub?.x ?? indicator.x;
  const indicatorWidth = scrub?.width ?? indicator.width;
  const indicatorDragging = scrub != null;

  if (hidden) {
    return null;
  }

  return (
    <nav
      aria-label="Navigation principale"
      data-state={state}
      className="bottom-nav pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3"
      onClick={expand}
    >
      <div
        ref={barRef}
        className="glass-nav pointer-events-auto relative flex items-center justify-between"
        data-spring={springing ? "true" : "false"}
        style={{ transform: navTransformStyle }}
        onTouchStart={barTouchHandlers.onTouchStart}
        onTouchMove={barTouchHandlers.onTouchMove}
        onTouchEnd={handleBarTouchEnd}
        onTouchCancel={handleBarTouchEnd}
        onClickCapture={barTouchHandlers.onClickCapture}
      >
        <div className="glass-nav-surface" aria-hidden style={barDeformStyle}>
          <LiquidGlassCanvas tint={[0.31, 0.27, 0.9]} distortion={1} />
        </div>

        <span
          className={`glass-nav-indicator ${indicatorDragging ? "glass-nav-indicator--dragging" : ""}`}
          aria-hidden
          style={{
            width: indicatorWidth,
            transform: `translateX(${indicatorX}px)`,
          }}
        />

        {items.map(({ href, label, Icon }, index) => {
          const active = scrubIndex != null ? scrubIndex === index : isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              data-nav-index={index}
              data-nav-item
              className={`glass-nav-item ${active ? "glass-nav-item--active" : ""}`}
              aria-current={isActive(pathname, href) ? "page" : undefined}
            >
              <span className="glass-nav-icon-wrap">
                <Icon
                  className="glass-nav-icon"
                  strokeWidth={active ? 2.35 : 1.85}
                  aria-hidden
                />
              </span>
              <span className="glass-nav-label">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
