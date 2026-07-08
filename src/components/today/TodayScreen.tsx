"use client";

import type { ReactNode } from "react";

type TodayScreenProps = {
  header: ReactNode;
  progressBar?: ReactNode;
  calendar: ReactNode;
  children: ReactNode;
};

/**
 * Shell visuel page Aujourd'hui — spec liquid glass iOS (Deepna).
 * Le state & la logique restent dans TodayPageClient.
 */
export function TodayScreen({
  header,
  progressBar,
  calendar,
  children,
}: TodayScreenProps) {
  return (
    <div className="today-screen flex min-h-full min-w-0 flex-1 flex-col overflow-x-hidden">
      <div className="today-screen__halo" aria-hidden />
      <div className="today-screen__top sticky top-0 z-10">
        {header}
        {progressBar}
        <div className="today-screen__calendar">{calendar}</div>
      </div>
      <main className="today-screen__body">{children}</main>
    </div>
  );
}
