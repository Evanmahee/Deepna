import { theme } from "@/lib/theme";

type GlobalScoreRingProps = {
  pct: number;
  subtitle: string;
};

export function GlobalScoreRing({ pct, subtitle }: GlobalScoreRingProps) {
  const r = 62;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;

  return (
    <div className="stats-ring-card">
      <div className="relative mx-auto h-[9.5rem] w-[9.5rem]">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140" aria-hidden>
          <circle
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="11"
          />
          <circle
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke={theme.primary}
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className="stats-ring-progress transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[2.75rem] font-bold leading-none tracking-tight text-white">
            {pct}%
          </span>
        </div>
      </div>
      <p className="stats-ring-caption">
        Taux de complétion · {subtitle}
      </p>
    </div>
  );
}
