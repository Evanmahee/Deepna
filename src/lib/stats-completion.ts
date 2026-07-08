export type CompletionTier = 1 | 2 | 3 | 4;

export const COMPLETION_TIER_LEGEND: ReadonlyArray<{
  label: string;
  tier: CompletionTier;
}> = [
  { label: "0–25 %", tier: 1 },
  { label: "25–50 %", tier: 2 },
  { label: "50–75 %", tier: 3 },
  { label: "75–100 %", tier: 4 },
];

export function completionTier(ratio: number): CompletionTier {
  if (ratio < 0.25) return 1;
  if (ratio < 0.5) return 2;
  if (ratio < 0.75) return 3;
  return 4;
}

export function completionTierClass(
  prefix: "stats-week-pill" | "stats-month-cell",
  tier: CompletionTier,
): string {
  return `${prefix}--tier-${tier}`;
}
