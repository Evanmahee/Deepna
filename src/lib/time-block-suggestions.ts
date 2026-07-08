export type TimeBlockSuggestion = {
  id: string;
  title: string;
  icon_emoji: string;
  starts_at: string;
  ends_at: string;
  section: string;
  keywords?: string[];
};

/** Groupes courants — moments, contextes, routines. */
export const TIME_BLOCK_SUGGESTIONS: TimeBlockSuggestion[] = [
  // —— Moments de la journée ——
  { id: "matin", title: "Matin", icon_emoji: "☀️", starts_at: "06:00", ends_at: "09:00", section: "Moments de la journée", keywords: ["morning", "awake", "lever"] },
  { id: "reveil", title: "Réveil", icon_emoji: "⏰", starts_at: "06:00", ends_at: "07:30", section: "Moments de la journée", keywords: ["alarm", "routine"] },
  { id: "petit-dejeuner", title: "Petit-déjeuner", icon_emoji: "🥐", starts_at: "07:00", ends_at: "08:30", section: "Moments de la journée", keywords: ["breakfast", "café"] },
  { id: "avant-travail", title: "Avant le travail", icon_emoji: "🚿", starts_at: "07:00", ends_at: "09:00", section: "Moments de la journée" },
  { id: "midi", title: "Midi", icon_emoji: "🍽️", starts_at: "12:00", ends_at: "14:00", section: "Moments de la journée", keywords: ["lunch", "déjeuner"] },
  { id: "pause-dejeuner", title: "Pause déjeuner", icon_emoji: "🥗", starts_at: "12:00", ends_at: "13:30", section: "Moments de la journée" },
  { id: "apres-midi", title: "Après-midi", icon_emoji: "🌤️", starts_at: "14:00", ends_at: "18:00", section: "Moments de la journée", keywords: ["afternoon"] },
  { id: "fin-journee", title: "Fin de journée", icon_emoji: "🌆", starts_at: "17:00", ends_at: "19:00", section: "Moments de la journée", keywords: ["evening", "sortie"] },
  { id: "soir", title: "Soir", icon_emoji: "🌙", starts_at: "18:00", ends_at: "23:00", section: "Moments de la journée", keywords: ["night", "evening"] },
  { id: "diner", title: "Dîner", icon_emoji: "🍲", starts_at: "19:00", ends_at: "21:00", section: "Moments de la journée", keywords: ["dinner", "repas"] },
  { id: "nuit", title: "Nuit", icon_emoji: "😴", starts_at: "23:00", ends_at: "06:00", section: "Moments de la journée", keywords: ["sleep", "sommeil"] },
  { id: "coucher", title: "Coucher", icon_emoji: "🛏️", starts_at: "22:00", ends_at: "23:30", section: "Moments de la journée", keywords: ["bedtime", "dormir"] },

  // —— Travail & productivité ——
  { id: "travail", title: "Travail", icon_emoji: "💼", starts_at: "09:00", ends_at: "17:00", section: "Travail & productivité", keywords: ["job", "bureau", "pro"] },
  { id: "bureau", title: "Bureau", icon_emoji: "🖥️", starts_at: "09:00", ends_at: "18:00", section: "Travail & productivité" },
  { id: "teletravail", title: "Télétravail", icon_emoji: "🏡", starts_at: "09:00", ends_at: "17:00", section: "Travail & productivité", keywords: ["remote", "home office"] },
  { id: "deep-work", title: "Deep work", icon_emoji: "🎯", starts_at: "09:00", ends_at: "12:00", section: "Travail & productivité", keywords: ["focus", "concentration"] },
  { id: "reunions", title: "Réunions", icon_emoji: "📞", starts_at: "10:00", ends_at: "12:00", section: "Travail & productivité", keywords: ["meeting", "call"] },
  { id: "side-project", title: "Side project", icon_emoji: "🚀", starts_at: "20:00", ends_at: "22:00", section: "Travail & productivité", keywords: ["projet", "startup"] },
  { id: "freelance", title: "Freelance", icon_emoji: "💻", starts_at: "10:00", ends_at: "18:00", section: "Travail & productivité" },
  { id: "admin", title: "Administratif", icon_emoji: "📋", starts_at: "14:00", ends_at: "16:00", section: "Travail & productivité", keywords: ["paperwork", "paperasse"] },

  // —— Études ——
  { id: "etudes", title: "Études", icon_emoji: "📚", starts_at: "14:00", ends_at: "17:00", section: "Études", keywords: ["school", "école"] },
  { id: "cours", title: "Cours", icon_emoji: "🎓", starts_at: "08:00", ends_at: "12:00", section: "Études", keywords: ["class", "fac"] },
  { id: "revisions", title: "Révisions", icon_emoji: "📝", starts_at: "15:00", ends_at: "18:00", section: "Études", keywords: ["exam", "bac"] },
  { id: "devoirs", title: "Devoirs", icon_emoji: "✏️", starts_at: "17:00", ends_at: "19:00", section: "Études", keywords: ["homework"] },
  { id: "formation", title: "Formation", icon_emoji: "🧑‍🏫", starts_at: "09:00", ends_at: "12:00", section: "Études", keywords: ["learning", "mooc"] },

  // —— Sport & corps ——
  { id: "sport", title: "Sport", icon_emoji: "🏃", starts_at: "07:00", ends_at: "08:30", section: "Sport & corps", keywords: ["gym", "fitness"] },
  { id: "musculation", title: "Musculation", icon_emoji: "🏋️", starts_at: "18:00", ends_at: "19:30", section: "Sport & corps", keywords: ["weights", "salle"] },
  { id: "course", title: "Course à pied", icon_emoji: "👟", starts_at: "07:00", ends_at: "08:00", section: "Sport & corps", keywords: ["running", "jogging"] },
  { id: "yoga", title: "Yoga", icon_emoji: "🧘", starts_at: "07:30", ends_at: "08:30", section: "Sport & corps", keywords: ["stretching", "souplesse"] },
  { id: "marche", title: "Marche", icon_emoji: "🚶", starts_at: "12:30", ends_at: "13:00", section: "Sport & corps", keywords: ["walk", "pas"] },
  { id: "velo", title: "Vélo", icon_emoji: "🚴", starts_at: "08:00", ends_at: "09:00", section: "Sport & corps", keywords: ["bike", "cycling"] },
  { id: "natation", title: "Natation", icon_emoji: "🏊", starts_at: "07:00", ends_at: "08:00", section: "Sport & corps", keywords: ["piscine", "swim"] },

  // —— Santé & bien-être ——
  { id: "sante", title: "Santé", icon_emoji: "💊", starts_at: "08:00", ends_at: "09:00", section: "Santé & bien-être", keywords: ["health", "medical"] },
  { id: "medicaments", title: "Médicaments", icon_emoji: "💉", starts_at: "08:00", ends_at: "08:30", section: "Santé & bien-être", keywords: ["pilules", "traitement"] },
  { id: "meditation", title: "Méditation", icon_emoji: "🧘‍♂️", starts_at: "07:00", ends_at: "07:30", section: "Santé & bien-être", keywords: ["mindfulness", "calme"] },
  { id: "soins", title: "Soins personnels", icon_emoji: "🪥", starts_at: "07:00", ends_at: "08:00", section: "Santé & bien-être", keywords: ["hygiène", "dents"] },
  { id: "skincare", title: "Skincare", icon_emoji: "✨", starts_at: "22:00", ends_at: "22:30", section: "Santé & bien-être", keywords: ["peau", "routine"] },
  { id: "therapie", title: "Thérapie", icon_emoji: "🛋️", starts_at: "18:00", ends_at: "19:00", section: "Santé & bien-être", keywords: ["psy", "santé mentale"] },

  // —— Maison & quotidien ——
  { id: "maison", title: "Maison", icon_emoji: "🏠", starts_at: "17:00", ends_at: "20:00", section: "Maison & quotidien", keywords: ["home", "foyer"] },
  { id: "menage", title: "Ménage", icon_emoji: "🧹", starts_at: "10:00", ends_at: "12:00", section: "Maison & quotidien", keywords: ["cleaning", "nettoyage"] },
  { id: "cuisine", title: "Cuisine", icon_emoji: "👨‍🍳", starts_at: "18:30", ends_at: "20:00", section: "Maison & quotidien", keywords: ["cooking", "meal prep"] },
  { id: "courses", title: "Courses", icon_emoji: "🛒", starts_at: "11:00", ends_at: "12:30", section: "Maison & quotidien", keywords: ["shopping", "supermarché"] },
  { id: "lessive", title: "Lessive", icon_emoji: "🧺", starts_at: "10:00", ends_at: "11:00", section: "Maison & quotidien", keywords: ["laundry"] },
  { id: "organisation", title: "Organisation", icon_emoji: "📦", starts_at: "15:00", ends_at: "17:00", section: "Maison & quotidien", keywords: ["ranger", "trier"] },
  { id: "jardin", title: "Jardin", icon_emoji: "🌱", starts_at: "10:00", ends_at: "12:00", section: "Maison & quotidien", keywords: ["plantes", "garden"] },

  // —— Social & famille ——
  { id: "social", title: "Social", icon_emoji: "👥", starts_at: "19:00", ends_at: "22:00", section: "Social & famille", keywords: ["amis", "friends"] },
  { id: "famille", title: "Famille", icon_emoji: "👨‍👩‍👧", starts_at: "18:00", ends_at: "21:00", section: "Social & famille", keywords: ["parents", "kids"] },
  { id: "couple", title: "Couple", icon_emoji: "❤️", starts_at: "20:00", ends_at: "22:30", section: "Social & famille", keywords: ["date", "partenaire"] },
  { id: "enfants", title: "Enfants", icon_emoji: "🧒", starts_at: "16:00", ends_at: "19:00", section: "Social & famille", keywords: ["kids", "école"] },
  { id: "appels", title: "Appels & messages", icon_emoji: "📱", starts_at: "19:00", ends_at: "20:00", section: "Social & famille", keywords: ["contact", "whatsapp"] },

  // —— Loisirs & créatif ——
  { id: "loisirs", title: "Loisirs", icon_emoji: "🎮", starts_at: "20:00", ends_at: "23:00", section: "Loisirs & créatif", keywords: ["hobby", "fun"] },
  { id: "lecture", title: "Lecture", icon_emoji: "📖", starts_at: "21:00", ends_at: "22:30", section: "Loisirs & créatif", keywords: ["book", "lire"] },
  { id: "musique", title: "Musique", icon_emoji: "🎸", starts_at: "19:00", ends_at: "21:00", section: "Loisirs & créatif", keywords: ["instrument", "practice"] },
  { id: "creatif", title: "Créatif", icon_emoji: "🎨", starts_at: "15:00", ends_at: "17:00", section: "Loisirs & créatif", keywords: ["art", "dessin", "writing"] },
  { id: "jeux", title: "Jeux vidéo", icon_emoji: "🕹️", starts_at: "21:00", ends_at: "23:00", section: "Loisirs & créatif", keywords: ["gaming", "console"] },
  { id: "series", title: "Séries & films", icon_emoji: "🎬", starts_at: "21:00", ends_at: "23:30", section: "Loisirs & créatif", keywords: ["netflix", "tv"] },

  // —— Numérique ——
  { id: "ecrans", title: "Écrans", icon_emoji: "📱", starts_at: "20:00", ends_at: "22:00", section: "Numérique", keywords: ["phone", "scroll"] },
  { id: "detox", title: "Détox numérique", icon_emoji: "🔕", starts_at: "22:00", ends_at: "23:00", section: "Numérique", keywords: ["offline", "sans téléphone"] },
  { id: "reseaux", title: "Réseaux sociaux", icon_emoji: "📲", starts_at: "12:00", ends_at: "12:30", section: "Numérique", keywords: ["instagram", "tiktok"] },

  // —— Semaine ——
  { id: "week-end", title: "Week-end", icon_emoji: "🎉", starts_at: "10:00", ends_at: "22:00", section: "Semaine", keywords: ["samedi", "dimanche"] },
  { id: "samedi", title: "Samedi", icon_emoji: "📅", starts_at: "09:00", ends_at: "23:00", section: "Semaine" },
  { id: "dimanche", title: "Dimanche", icon_emoji: "☕", starts_at: "09:00", ends_at: "21:00", section: "Semaine", keywords: ["slow", "repos"] },
  { id: "vacances", title: "Vacances", icon_emoji: "✈️", starts_at: "10:00", ends_at: "22:00", section: "Semaine", keywords: ["travel", "voyage"] },
  { id: "trajet", title: "Trajet", icon_emoji: "🚌", starts_at: "07:30", ends_at: "08:30", section: "Semaine", keywords: ["transport", "commute", "métro"] },
];

export function normalizeGroupTitle(title: string): string {
  return title
    .trim()
    .replace(/(\p{Emoji_Presentation}|\p{Extended_Pictographic})/gu, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export function findBlockForSuggestion(
  suggestion: TimeBlockSuggestion,
  blocks: { id: string; title: string }[],
) {
  const key = normalizeGroupTitle(suggestion.title);
  if (!key) return undefined;
  return blocks.find((b) => normalizeGroupTitle(b.title) === key);
}

export function filterSuggestionsWithoutExistingBlocks(
  suggestions: TimeBlockSuggestion[],
  blocks: { id: string; title: string }[],
): TimeBlockSuggestion[] {
  return suggestions.filter((s) => !findBlockForSuggestion(s, blocks));
}

export function searchTimeBlockSuggestions(query: string): TimeBlockSuggestion[] {
  const q = query.trim().toLowerCase();
  if (!q) return TIME_BLOCK_SUGGESTIONS;
  return TIME_BLOCK_SUGGESTIONS.filter((s) => {
    const haystack = [
      s.title,
      s.section,
      ...(s.keywords ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export function groupTimeBlockSuggestionsBySection(
  suggestions: TimeBlockSuggestion[],
): { section: string; items: TimeBlockSuggestion[] }[] {
  const order: string[] = [];
  const map = new Map<string, TimeBlockSuggestion[]>();
  for (const s of suggestions) {
    if (!map.has(s.section)) {
      map.set(s.section, []);
      order.push(s.section);
    }
    map.get(s.section)!.push(s);
  }
  return order.map((section) => ({
    section,
    items: map.get(section) ?? [],
  }));
}

export function formatSuggestionTimeRange(starts_at: string, ends_at: string): string {
  const fmt = (t: string) => {
    const m = t.match(/^(\d{1,2}):(\d{2})/);
    return m ? `${m[1]!.padStart(2, "0")}:${m[2]}` : t.slice(0, 5);
  };
  return `${fmt(starts_at)} – ${fmt(ends_at)}`;
}

function timeToMinutes(t: string): number {
  const m = t.match(/^(\d{1,2}):(\d{2})/);
  if (!m) return 0;
  return Number(m[1]) * 60 + Number(m[2]);
}

export { timeToMinutes };

export function minutesToTimeValue(totalMinutes: number): string {
  const wrapped = ((Math.round(totalMinutes) % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(wrapped / 60);
  const min = wrapped % 60;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export function snapDayMinutes(minutes: number, step = 15): number {
  return Math.round(minutes / step) * step;
}

export function minutesFromTimelinePointer(
  clientX: number,
  trackRect: DOMRect,
  step = 15,
): number {
  const pct = Math.max(0, Math.min(1, (clientX - trackRect.left) / trackRect.width));
  const raw = pct * 24 * 60;
  return Math.max(0, Math.min(24 * 60 - step, snapDayMinutes(raw, step)));
}

export function formatTimeBlockDuration(starts_at: string, ends_at: string): string {
  let startM = timeToMinutes(starts_at);
  let endM = timeToMinutes(ends_at);
  if (endM <= startM) endM += 24 * 60;
  const diff = endM - startM;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  if (h > 0 && m > 0) return `${h}h${m.toString().padStart(2, "0")}`;
  if (h > 0) return `${h}h`;
  return `${m} min`;
}

export function formatGroupScheduleSummary(starts_at: string, ends_at: string): string {
  return `${formatSuggestionTimeRange(starts_at, ends_at)} • ${formatTimeBlockDuration(starts_at, ends_at)}`;
}

export function bumpTimeValue(time: string, deltaMinutes: number): string {
  return minutesToTimeValue(timeToMinutes(time) + deltaMinutes);
}

export function timeRangePercents(
  starts_at: string,
  ends_at: string,
): { startPct: number; endPct: number; spansMidnight: boolean } {
  const day = 24 * 60;
  const startM = timeToMinutes(starts_at);
  const endM = timeToMinutes(ends_at);
  const spansMidnight = endM <= startM;
  return {
    startPct: (startM / day) * 100,
    endPct: (endM / day) * 100,
    spansMidnight,
  };
}

/** Positions décoratives centrées pour la timeline de la feuille groupe. */
export function visualTimelinePercents(
  starts_at: string,
  ends_at: string,
): { startPct: number; endPct: number } {
  let startM = timeToMinutes(starts_at);
  let endM = timeToMinutes(ends_at);
  if (endM <= startM) endM = startM + 60;
  const durationMin = endM - startM;
  const minWidth = 22;
  const maxWidth = 48;
  const widthPct = Math.min(
    maxWidth,
    Math.max(minWidth, 14 + (durationMin / 60) * 7),
  );
  const center = 50;
  return {
    startPct: center - widthPct / 2,
    endPct: center + widthPct / 2,
  };
}
