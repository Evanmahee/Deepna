"use client";

import { usePathname } from "next/navigation";
import { useReducedMotion } from "@/lib/motion";

type PageMotionShellProps = {
  children: React.ReactNode;
};

/** Transition légère entre vues principales — ne bloque pas la navigation Next.js. */
export function PageMotionShell({ children }: PageMotionShellProps) {
  const pathname = usePathname();
  const reduced = useReducedMotion();

  return (
    <div key={pathname} className={reduced ? undefined : "motion-page-enter"}>
      {children}
    </div>
  );
}
