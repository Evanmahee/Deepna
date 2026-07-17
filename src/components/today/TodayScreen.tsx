"use client";

import type { ReactNode } from "react";

type TodayScreenProps = {
  header: ReactNode;
  statsCard?: ReactNode;
  progressBar?: ReactNode;
  calendar: ReactNode;
  premiumCard?: ReactNode;
  children: ReactNode;
};

/**
 * Shell visuel page Aujourd'hui — spec liquid glass iOS (Deepna).
 * Le state & la logique restent dans TodayPageClient.
 */
export function TodayScreen({
  header,
  statsCard,
  progressBar,
  calendar,
  premiumCard,
  children,
}: TodayScreenProps) {
  return (
    <div className="today-screen flex min-h-full min-w-0 flex-1 flex-col overflow-x-hidden">
      <div className="today-screen__halo" aria-hidden />
      <div className="today-screen__top sticky top-0 z-10">
        <div className="today-header-block">
          {header}
          {progressBar ? (
            <div className="today-header-below">{progressBar}</div>
          ) : null}
          {statsCard}
          <div className="today-screen__calendar">{calendar}</div>
        </div>
      </div>
      <main className="today-screen__body">
        {children}
        {premiumCard ? (
          <div className="today-premium-footer">{premiumCard}</div>
        ) : null}
      </main>
    </div>
  );
}
