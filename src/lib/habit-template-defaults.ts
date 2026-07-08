import type { HabitTemplate } from "@/lib/habit-templates";
import { HABIT_TEMPLATES } from "@/lib/habit-templates";
import type { TimeBlockRow } from "@/types/today";
import {
  normalizeGroupTitle,
  TIME_BLOCK_SUGGESTIONS,
  type TimeBlockSuggestion,
} from "@/lib/time-block-suggestions";

export type HabitPriority = "low" | "medium" | "high";

export const HABIT_PRIORITY_OPTIONS: {
  id: HabitPriority;
  label: string;
  dotClass: string;
}[] = [
  { id: "low", label: "Basse", dotClass: "bg-neutral-400" },
  { id: "medium", label: "Moyenne", dotClass: "bg-amber-400" },
  { id: "high", label: "Haute", dotClass: "bg-rose-400" },
];

const TEMPLATE_TIPS: Record<string, string> = {
  b1: "Se coucher à heure fixe améliore ton sommeil et booste ton énergie au quotidien.",
  b2: "Bois un verre d'eau au réveil pour relancer ton hydratation dès le matin.",
  b3: "Prépare tes repas à l'avance pour éviter les choix impulsifs.",
  b4: "Même 15 minutes de mouvement comptent — la régularité bat l'intensité.",
  b5: "10 minutes de lecture par jour, c'est plus de 60 heures par an.",
  b6: "Quelques minutes de calme réduisent le stress et clarifient l'esprit.",
  b7: "Une marche quotidienne améliore l'humeur et la concentration.",
  b10: "Un réveil régulier synchronise ton horloge biologique.",
  m3: "Chaque jour sans fumer, ton corps récupère un peu plus.",
  m4: "Fixe-toi un objectif clair : un jour, une semaine, un mois.",
};

function guessSuggestionForTemplate(
  template: HabitTemplate,
): TimeBlockSuggestion | null {
  const name = normalizeGroupTitle(template.name);

  const keywordMap: [string[], string][] = [
    [["coucher", "dormir", "soir", "nuit", "reveil", "lever"], "soir"],
    [["matin", "petit-dejeuner", "douche", "dents", "vitamine"], "matin"],
    [["sport", "courir", "velo", "marche", "yoga", "muscu", "pas"], "sport"],
    [["midi", "dejeuner", "repas", "manger", "eau", "boire"], "midi"],
    [["lire", "medit", "journal", "gratitude"], "soir"],
    [["travail", "planif", "deep", "inbox", "priorite"], "travail"],
    [["ecran", "reseau", "telephone", "notif"], "soir"],
  ];

  for (const [keywords, suggestionId] of keywordMap) {
    if (keywords.some((k) => name.includes(k))) {
      const found = TIME_BLOCK_SUGGESTIONS.find((s) => s.id === suggestionId);
      if (found) return found;
    }
  }

  return TIME_BLOCK_SUGGESTIONS.find((s) => s.id === "matin") ?? null;
}

export type TemplateFormDefaults = {
  tip: string | null;
  suggestedBlockId: string;
  newBlockSuggestion: TimeBlockSuggestion | null;
  notifyTime: string;
  notifyEnabled: boolean;
  priority: HabitPriority;
};

export function resolveTemplateFormDefaults(
  template: HabitTemplate,
  timeBlocks: TimeBlockRow[],
): TemplateFormDefaults {
  const suggestion = guessSuggestionForTemplate(template);
  const tip =
    TEMPLATE_TIPS[template.id] ??
    `Commence petit : « ${template.name} » devient plus facile quand c'est ancré à un moment précis.`;

  let suggestedBlockId = "";
  if (suggestion) {
    const existing = timeBlocks.find(
      (b) => normalizeGroupTitle(b.title) === normalizeGroupTitle(suggestion.title),
    );
    if (existing) suggestedBlockId = existing.id;
  }

  const evening = normalizeGroupTitle(template.name).match(
    /coucher|dormir|soir|nuit|ecran|reseau/,
  );
  const morning = normalizeGroupTitle(template.name).match(
    /matin|lever|reveil|douche|dents|vitamine|sport|courir/,
  );

  let notifyTime = "09:00";
  if (evening) notifyTime = "21:30";
  else if (morning) notifyTime = "07:30";

  return {
    tip,
    suggestedBlockId,
    newBlockSuggestion: suggestedBlockId ? null : suggestion,
    notifyTime,
    notifyEnabled: Boolean(evening || morning),
    priority: "medium",
  };
}

export function priorityLabel(priority: HabitPriority): string {
  return HABIT_PRIORITY_OPTIONS.find((p) => p.id === priority)?.label ?? "Moyenne";
}

const TIP_BY_KEYWORD: [string[], string][] = [
  [["lever", "reveil"], "Commencer ta journée tôt peut booster ta productivité et ton humeur !"],
  [["coucher", "dormir"], "Se coucher à heure fixe améliore ton sommeil et booste ton énergie au quotidien."],
  [["eau", "boire"], "Bois un verre d'eau au réveil pour relancer ton hydratation dès le matin."],
  [["medit"], "Quelques minutes de calme réduisent le stress et clarifient l'esprit."],
  [["lire", "lecture"], "10 minutes de lecture par jour, c'est plus de 60 heures par an."],
  [["sport", "courir", "marche"], "Même 15 minutes de mouvement comptent — la régularité bat l'intensité."],
];

export function getHabitTipForName(name: string): string | null {
  const trimmed = name.trim();
  const template = HABIT_TEMPLATES.find(
    (t) => t.name.localeCompare(trimmed, "fr", { sensitivity: "accent" }) === 0,
  );
  if (template && TEMPLATE_TIPS[template.id]) {
    return TEMPLATE_TIPS[template.id]!;
  }

  const normalized = normalizeGroupTitle(trimmed);
  for (const [keywords, tip] of TIP_BY_KEYWORD) {
    if (keywords.some((k) => normalized.includes(k))) {
      return tip;
    }
  }

  return null;
}
