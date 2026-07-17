import { BeamsBackground } from "@/components/ui/beams-background";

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
      <BeamsBackground
        className="stats-ring-card__beams"
        fillContainer
        intensity="strong"
        variant="light"
      />
      <div className="relative mx-auto h-[9.5rem] w-[9.5rem]">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140" aria-hidden>
          <defs>
            <linearGradient
              id="stats-ring-gradient"
              gradientUnits="userSpaceOnUse"
              x1="70"
              y1="8"
              x2="132"
              y2="72"
            >
              <stop offset="0%" stopColor="var(--stats-ring-accent, #4d9fff)" />
              <stop offset="100%" stopColor="var(--stats-ring-accent-end, #6366f1)" />
            </linearGradient>
          </defs>
          <circle
            cx="70"
            cy="70"
            r={r}
            fill="none"
            className="stats-ring-track"
            strokeWidth="11"
          />
          <circle
            cx="70"
            cy="70"
            r={r}
            fill="none"
            stroke="url(#stats-ring-gradient)"
            strokeWidth="11"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={offset}
            className="stats-ring-progress transition-[stroke-dashoffset] ease-out"
            style={{ transitionDuration: "var(--motion-emphasis)" }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="stats-ring-pct text-[2.75rem] font-bold leading-none tracking-tight">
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
