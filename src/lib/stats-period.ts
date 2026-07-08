import { addDaysUtc, todayUtcString } from "@/lib/dates";

export type StatsPeriod = "7" | "30" | "90";

export const PERIOD_OPTIONS: { id: StatsPeriod; label: string }[] = [
  { id: "7", label: "7j" },
  { id: "30", label: "30j" },
  { id: "90", label: "90j" },
];

export function periodLabel(period: StatsPeriod): string {
  switch (period) {
    case "7":
      return "7 derniers jours";
    case "30":
      return "30 derniers jours";
    case "90":
      return "90 derniers jours";
  }
}

export function periodBounds(
  period: StatsPeriod,
  today = todayUtcString(),
): { fromDay: string; toDay: string } {
  const toDay = today;
  const days = period === "7" ? 6 : period === "30" ? 29 : 89;
  return { fromDay: addDaysUtc(toDay, -days), toDay };
}
