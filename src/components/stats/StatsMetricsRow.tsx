import { Flame, Star, Target } from "lucide-react";

type StatsMetricsRowProps = {
  currentStreak: number;
  bestStreak: number;
  totalCompleted: number;
};

export function StatsMetricsRow({
  currentStreak,
  bestStreak,
  totalCompleted,
}: StatsMetricsRowProps) {
  const items = [
    { label: "Série en cours", value: `${currentStreak}j`, Icon: Flame },
    { label: "Meilleure série", value: `${bestStreak}j`, Icon: Star },
    { label: "Total complété", value: String(totalCompleted), Icon: Target },
  ];

  return (
    <div className="stats-metrics-grid">
      {items.map((item) => (
        <div key={item.label} className="stats-metric-card">
          <span className="stats-metric-icon" aria-hidden>
            <item.Icon className="stats-metric-icon__svg" strokeWidth={2.2} />
          </span>
          <div className="stats-metric-copy">
            <p className="stats-metric-label">{item.label}</p>
            <p className="stats-metric-value">{item.value}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
