"use client";

type TodayHeaderProgressBarProps = {
  completionPct: number;
};

export function TodayHeaderProgressBar({ completionPct }: TodayHeaderProgressBarProps) {
  const pct = Math.min(100, Math.max(0, completionPct));
  const rounded = Math.round(pct);

  return (
    <div className="today-screen-progress">
      <div
        className="today-screen-progress__track mx-auto max-w-md"
        role="progressbar"
        aria-valuenow={rounded}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Progression des habitudes : ${rounded} %`}
      >
        <div
          className="today-screen-progress__fill"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
