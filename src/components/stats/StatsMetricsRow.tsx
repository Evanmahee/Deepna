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
    { label: "Série en cours", value: `${currentStreak} j` },
    { label: "Meilleure série", value: `${bestStreak} j` },
    { label: "Total complété", value: String(totalCompleted) },
  ];

  return (
    <div className="stats-metrics-grid">
      {items.map((item) => (
        <div key={item.label} className="stats-metric-card">
          <p className="stats-metric-label">{item.label}</p>
          <p className="stats-metric-value">{item.value}</p>
        </div>
      ))}
    </div>
  );
}
