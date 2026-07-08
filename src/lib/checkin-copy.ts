export const CHECKIN_INTRO =
  "Chaque heure, note ce que tu fais vraiment. Tu vois où va ton temps et tu progresses.";

export const CHECKIN_FIELD_HELP =
  "Sois factuel : note ce que tu as réellement fait, sans jugement. C'est en observant tes habitudes que tu peux les améliorer.";

export type CheckinDayPeriod = "morning" | "afternoon" | "evening" | "night";

export function getCheckinDayPeriod(hour = new Date().getHours()): CheckinDayPeriod {
  if (hour >= 6 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  if (hour >= 18 && hour < 23) return "evening";
  return "night";
}

const CONTEXTUAL_MESSAGES: Record<CheckinDayPeriod, string> = {
  morning: "Pose ton intention pour cette matinée — ou note ce que tu viens d'accomplir.",
  afternoon: "Où en es-tu ? Un rapide point suffit pour rester aligné.",
  evening: "Observe ta journée : qu'est-ce qui t'a vraiment fait avancer ?",
  night: "Pas de pression — note si tu veux, puis accorde-toi le repos.",
};

export function getCheckinContextualMessage(hour = new Date().getHours()): string {
  return CONTEXTUAL_MESSAGES[getCheckinDayPeriod(hour)];
}
