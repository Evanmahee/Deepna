export type QuitCounterCategory =
  | "tabac"
  | "alcool"
  | "substances"
  | "jeux"
  | "ecrans"
  | "nourriture"
  | "sexualite"
  | "comportements"
  | "autre";

export type QuitCounterTemplate = {
  id: string;
  name: string;
  emoji: string;
  category: QuitCounterCategory;
  section: string;
  /** Mots-clés pour la recherche (français + variantes). */
  keywords: string[];
};

export const QUIT_COUNTER_CATEGORY_LABELS: Record<QuitCounterCategory, string> = {
  tabac: "Tabac & nicotine",
  alcool: "Alcool",
  substances: "Substances",
  jeux: "Jeux & paris",
  ecrans: "Écrans & numérique",
  nourriture: "Nourriture & corps",
  sexualite: "Sexualité & intimité",
  comportements: "Comportements",
  autre: "Autre",
};

export const QUIT_COUNTER_TEMPLATES: QuitCounterTemplate[] = [
  // Tabac
  { id: "q-t1", name: "Cigarettes", emoji: "🚬", category: "tabac", section: "Tabac", keywords: ["cigarette", "tabac", "fumer", "clope", "nicotine"] },
  { id: "q-t2", name: "Cigarette électronique / vape", emoji: "💨", category: "tabac", section: "Tabac", keywords: ["vape", "cigarette electronique", "puff", "vapotage"] },
  { id: "q-t3", name: "Tabac à chiquer", emoji: "🫙", category: "tabac", section: "Tabac", keywords: ["chique", "tabac macher"] },
  { id: "q-t4", name: "Cigare / cigare", emoji: "🎩", category: "tabac", section: "Tabac", keywords: ["cigare", "cubain"] },
  { id: "q-t5", name: "Pipe", emoji: "🪈", category: "tabac", section: "Tabac", keywords: ["pipe", "tabac pipe"] },
  { id: "q-t6", name: "Nicotine (général)", emoji: "⚡", category: "tabac", section: "Tabac", keywords: ["nicotine", "patch", "gum"] },
  { id: "q-t7", name: "Snus / sachets nicotine", emoji: "🩹", category: "tabac", section: "Tabac", keywords: ["snus", "sachet", "nicotine pouch", "zyn"] },
  { id: "q-t8", name: "Chicha / narguilé", emoji: "🫧", category: "tabac", section: "Tabac", keywords: ["chicha", "narguile", "hookah", "shisha"] },

  // Alcool
  { id: "q-a1", name: "Alcool", emoji: "🍺", category: "alcool", section: "Alcool", keywords: ["alcool", "boire", "biere", "vin", "spiritueux"] },
  { id: "q-a2", name: "Bière", emoji: "🍻", category: "alcool", section: "Alcool", keywords: ["biere", "pression"] },
  { id: "q-a3", name: "Vin", emoji: "🍷", category: "alcool", section: "Alcool", keywords: ["vin", "rouge", "blanc"] },
  { id: "q-a4", name: "Spiritueux / hard liquor", emoji: "🥃", category: "alcool", section: "Alcool", keywords: ["whisky", "vodka", "rhum", "spiritueux", "cocktail"] },
  { id: "q-a5", name: "Apéro quotidien", emoji: "🫗", category: "alcool", section: "Alcool", keywords: ["aperitif", "verre", "soir"] },
  { id: "q-a6", name: "Ivresse / beuverie", emoji: "🤢", category: "alcool", section: "Alcool", keywords: ["gueule de bois", "beuverie", "saoul"] },

  // Substances
  { id: "q-s1", name: "Cannabis", emoji: "🌿", category: "substances", section: "Substances", keywords: ["cannabis", "weed", "herbe", "joint", "beuh"] },
  { id: "q-s2", name: "Cocaïne", emoji: "❄️", category: "substances", section: "Substances", keywords: ["cocaine", "coke"] },
  { id: "q-s3", name: "Amphétamines / speed", emoji: "💊", category: "substances", section: "Substances", keywords: ["speed", "amphétamine", "ritaline abuse"] },
  { id: "q-s4", name: "Opioïdes", emoji: "🩹", category: "substances", section: "Substances", keywords: ["opioide", "codéine", "tramadol"] },
  { id: "q-s5", name: "MDMA / ecstasy", emoji: "💎", category: "substances", section: "Substances", keywords: ["mdma", "ecstasy", "exta"] },
  { id: "q-s6", name: "LSD / psychédéliques", emoji: "🌈", category: "substances", section: "Substances", keywords: ["lsd", "acide", "champignon", "psychedelique"] },
  { id: "q-s7", name: "Kétamine", emoji: "🧪", category: "substances", section: "Substances", keywords: ["ketamine", "keta"] },
  { id: "q-s8", name: "Benzodiazépines (abus)", emoji: "💤", category: "substances", section: "Substances", keywords: ["benzo", "xanax", "lexomil"] },
  { id: "q-s9", name: "Drogues de synthèse", emoji: "⚗️", category: "substances", section: "Substances", keywords: ["synthèse", "research chemical"] },

  // Jeux
  { id: "q-j1", name: "Jeux d'argent / paris", emoji: "🎰", category: "jeux", section: "Jeux", keywords: ["pari", "casino", "poker", "pmu", "bet"] },
  { id: "q-j2", name: "Machines à sous", emoji: "🎲", category: "jeux", section: "Jeux", keywords: ["machine a sous", "jackpot"] },
  { id: "q-j3", name: "Paris sportifs", emoji: "⚽", category: "jeux", section: "Jeux", keywords: ["paris sportif", "winamax", "betclic"] },
  { id: "q-j4", name: "Jeux vidéo (excès)", emoji: "🎮", category: "jeux", section: "Jeux", keywords: ["jeux video", "gaming", "addiction jeu"] },
  { id: "q-j5", name: "Loot boxes / microtransactions", emoji: "📦", category: "jeux", section: "Jeux", keywords: ["loot", "skin", "gacha"] },

  // Écrans
  { id: "q-e1", name: "Réseaux sociaux", emoji: "📱", category: "ecrans", section: "Écrans", keywords: ["instagram", "tiktok", "twitter", "facebook", "reseaux", "scrolling"] },
  { id: "q-e2", name: "TikTok / Reels", emoji: "📲", category: "ecrans", section: "Écrans", keywords: ["tiktok", "reels", "shorts", "scroll"] },
  { id: "q-e3", name: "Pornographie", emoji: "🔞", category: "ecrans", section: "Écrans", keywords: ["porno", "pornographie", "xxx", "adulte"] },
  { id: "q-e4", name: "Masturbation compulsive", emoji: "🚫", category: "sexualite", section: "Intimité", keywords: ["branlette", "masturbation", "pmo", "compulsion"] },
  { id: "q-e5", name: "OnlyFans / contenu payant", emoji: "💳", category: "ecrans", section: "Écrans", keywords: ["onlyfans", "cam", "contenu adulte"] },
  { id: "q-e6", name: "YouTube compulsif", emoji: "▶️", category: "ecrans", section: "Écrans", keywords: ["youtube", "videos", "binge"] },
  { id: "q-e7", name: "Actualités / doomscrolling", emoji: "📰", category: "ecrans", section: "Écrans", keywords: ["actu", "news", "doomscroll", "info"] },
  { id: "q-e8", name: "Téléphone au réveil", emoji: "⏰", category: "ecrans", section: "Écrans", keywords: ["telephone", "matin", "ecran"] },
  { id: "q-e9", name: "Écrans tard le soir", emoji: "🌙", category: "ecrans", section: "Écrans", keywords: ["nuit", "ecran", "coucher"] },
  { id: "q-e10", name: "Instagram", emoji: "📸", category: "ecrans", section: "Écrans", keywords: ["instagram", "ig", "stories", "reels"] },
  { id: "q-e11", name: "Snapchat", emoji: "👻", category: "ecrans", section: "Écrans", keywords: ["snapchat", "snap"] },
  { id: "q-e12", name: "Netflix / séries", emoji: "🎬", category: "ecrans", section: "Écrans", keywords: ["netflix", "series", "binge", "streaming"] },
  { id: "q-e13", name: "Twitch / lives", emoji: "🔴", category: "ecrans", section: "Écrans", keywords: ["twitch", "live", "streaming"] },
  { id: "q-e14", name: "Discord", emoji: "💬", category: "ecrans", section: "Écrans", keywords: ["discord", "voc", "serveur"] },
  { id: "q-e15", name: "WhatsApp / messages", emoji: "💚", category: "ecrans", section: "Écrans", keywords: ["whatsapp", "messages", "sms", "imessage"] },

  // Nourriture
  { id: "q-n1", name: "Malbouffe / fast food", emoji: "🍔", category: "nourriture", section: "Nourriture", keywords: ["fast food", "mcdo", "burger", "malbouffe"] },
  { id: "q-n2", name: "Sucre / sucreries", emoji: "🍬", category: "nourriture", section: "Nourriture", keywords: ["sucre", "bonbon", "chocolat", "gateau"] },
  { id: "q-n3", name: "Grignotage", emoji: "🍪", category: "nourriture", section: "Nourriture", keywords: ["grignoter", "snack", "grignotage"] },
  { id: "q-n4", name: "Soda / boissons sucrées", emoji: "🥤", category: "nourriture", section: "Nourriture", keywords: ["soda", "coca", "boisson sucree"] },
  { id: "q-n5", name: "Nourriture émotionnelle", emoji: "😔", category: "nourriture", section: "Nourriture", keywords: ["emotionnel", "comfort food", "binge eating"] },
  { id: "q-n6", name: "Café en excès", emoji: "☕", category: "nourriture", section: "Nourriture", keywords: ["cafe", "caféine", "espresso"] },
  { id: "q-n7", name: "Énergisantes", emoji: "⚡", category: "nourriture", section: "Nourriture", keywords: ["red bull", "monster", "energisante"] },
  { id: "q-n8", name: "Livraison / apps food", emoji: "🛵", category: "nourriture", section: "Nourriture", keywords: ["uber eats", "deliveroo", "livraison", "food"] },
  { id: "q-n9", name: "Chocolat", emoji: "🍫", category: "nourriture", section: "Nourriture", keywords: ["chocolat", "cacao"] },
  { id: "q-n10", name: "Chips / snacks salés", emoji: "🧂", category: "nourriture", section: "Nourriture", keywords: ["chips", "snack", "sale"] },
  { id: "q-n11", name: "Binge eating", emoji: "🍽️", category: "nourriture", section: "Nourriture", keywords: ["binge", "hyperphagie", "crise"] },

  // Sexualité
  { id: "q-x1", name: "Contenu adulte en ligne", emoji: "🛡️", category: "sexualite", section: "Intimité", keywords: ["adulte", "contenu", "site"] },
  { id: "q-x2", name: "Habitudes sexuelles compulsives", emoji: "💜", category: "sexualite", section: "Intimité", keywords: ["compulsion", "sex addiction", "csbd"] },
  { id: "q-x3", name: "Apps de rencontre compulsives", emoji: "💘", category: "sexualite", section: "Intimité", keywords: ["tinder", "bumble", "rencontre", "swipe"] },

  // Comportements
  { id: "q-c1", name: "Procrastination", emoji: "⏳", category: "comportements", section: "Comportements", keywords: ["procrastiner", "repousser", "paresse"] },
  { id: "q-c2", name: "Achats compulsifs", emoji: "🛍️", category: "comportements", section: "Comportements", keywords: ["shopping", "achat", "amazon", "depense"] },
  { id: "q-c3", name: "Mentir / excuses", emoji: "🎭", category: "comportements", section: "Comportements", keywords: ["mensonge", "excuse"] },
  { id: "q-c4", name: "Colère / cris", emoji: "😤", category: "comportements", section: "Comportements", keywords: ["colere", "crier", "rage"] },
  { id: "q-c5", name: "Rumination / pensées négatives", emoji: "🌀", category: "comportements", section: "Comportements", keywords: ["rumination", "pensee", "anxiete"] },
  { id: "q-c6", name: "Ongles rongés", emoji: "✋", category: "comportements", section: "Comportements", keywords: ["ongles", "ronger", "trichotillomanie"] },
  { id: "q-c7", name: "Self-harm (automutilation)", emoji: "🩹", category: "comportements", section: "Comportements", keywords: ["automutilation", "self harm", "scarification"] },
  { id: "q-c8", name: "Relations toxiques", emoji: "☠️", category: "comportements", section: "Comportements", keywords: ["toxique", "relation", "ex"] },
  { id: "q-c9", name: "Travail compulsif", emoji: "💼", category: "comportements", section: "Comportements", keywords: ["workaholic", "travail", "burnout"] },
  { id: "q-c10", name: "Cafard / isolement", emoji: "🏠", category: "comportements", section: "Comportements", keywords: ["isolement", "hermite", "sortir"] },
  { id: "q-c11", name: "Sport excessif", emoji: "🏋️", category: "comportements", section: "Comportements", keywords: ["sport", "musculation", "overload", "exercice"] },
  { id: "q-c12", name: "Perfectionnisme", emoji: "✨", category: "comportements", section: "Comportements", keywords: ["perfectionnisme", "parfait", "controle"] },
  { id: "q-c13", name: "FOMO / comparaison sociale", emoji: "👀", category: "comportements", section: "Comportements", keywords: ["fomo", "comparaison", "jalousie", "reseaux"] },
  { id: "q-c14", name: "Validation sociale", emoji: "❤️", category: "comportements", section: "Comportements", keywords: ["likes", "validation", "approbation"] },
];

const CATEGORY_TO_SECTION: Record<QuitCounterCategory, string> = {
  tabac: "Tabac",
  alcool: "Alcool",
  substances: "Substances",
  jeux: "Jeux",
  ecrans: "Écrans",
  sexualite: "Intimité",
  nourriture: "Nourriture",
  comportements: "Comportements",
  autre: "Autre",
};

/** Ordre et emoji des sections (aligné sur la modale de création). */
export const QUIT_COUNTER_SECTIONS = (() => {
  const seen = new Set<string>();
  const sections: { label: string; emoji: string }[] = [];
  for (const template of QUIT_COUNTER_TEMPLATES) {
    if (seen.has(template.section)) continue;
    seen.add(template.section);
    sections.push({ label: template.section, emoji: template.emoji });
  }
  sections.push({ label: "Autre", emoji: "⭐" });
  return sections;
})();

/** Onglets filtres de la feuille « Nouveau compteur ». */
export const QUIT_COUNTER_FILTER_TABS = [
  { id: "tous" as const, label: "Tous", emoji: "✨" },
  ...QUIT_COUNTER_SECTIONS.filter((s) => s.label !== "Autre").map((s) => ({
    id: s.label,
    label: s.label,
    emoji: s.emoji,
  })),
];

export type QuitCounterFilterTabId = (typeof QUIT_COUNTER_FILTER_TABS)[number]["id"];

export function resolveCounterSection(counter: {
  category: string;
  template_id: string | null;
}): string {
  if (counter.template_id) {
    const template = getQuitCounterTemplate(counter.template_id);
    if (template) return template.section;
  }
  const category = counter.category as QuitCounterCategory;
  return CATEGORY_TO_SECTION[category] ?? "Autre";
}

export function groupCountersBySection<T extends { category: string; template_id: string | null; sort_order: number; name: string }>(
  counters: T[],
): { section: string; emoji: string; counters: T[] }[] {
  const bySection = new Map<string, T[]>();
  for (const counter of counters) {
    const section = resolveCounterSection(counter);
    const list = bySection.get(section) ?? [];
    list.push(counter);
    bySection.set(section, list);
  }

  const groups: { section: string; emoji: string; counters: T[] }[] = [];
  for (const meta of QUIT_COUNTER_SECTIONS) {
    const list = bySection.get(meta.label);
    if (!list?.length) continue;
    list.sort(
      (a, b) =>
        (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
        a.name.localeCompare(b.name, "fr"),
    );
    groups.push({ section: meta.label, emoji: meta.emoji, counters: list });
  }

  for (const [section, list] of bySection) {
    if (QUIT_COUNTER_SECTIONS.some((meta) => meta.label === section)) continue;
    list.sort(
      (a, b) =>
        (a.sort_order ?? 0) - (b.sort_order ?? 0) ||
        a.name.localeCompare(b.name, "fr"),
    );
    groups.push({ section, emoji: "⭐", counters: list });
  }

  return groups;
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");

export function searchQuitCounterTemplates(query: string): QuitCounterTemplate[] {
  const q = normalize(query.trim());
  if (!q) return QUIT_COUNTER_TEMPLATES;

  return QUIT_COUNTER_TEMPLATES.filter((t) => {
    const haystack = normalize(
      [t.name, t.section, QUIT_COUNTER_CATEGORY_LABELS[t.category], ...t.keywords].join(" "),
    );
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
}

export function groupQuitTemplatesBySection(
  templates: QuitCounterTemplate[],
): { section: string; items: QuitCounterTemplate[] }[] {
  const map = new Map<string, QuitCounterTemplate[]>();
  for (const t of templates) {
    const arr = map.get(t.section) ?? [];
    arr.push(t);
    map.set(t.section, arr);
  }
  return Array.from(map.entries()).map(([section, items]) => ({ section, items }));
}

export function getQuitCounterTemplate(id: string): QuitCounterTemplate | undefined {
  return QUIT_COUNTER_TEMPLATES.find((t) => t.id === id);
}

/** Libellé affiché selon mode discret. */
export function counterDisplayLabel(
  counter: { name: string; is_discrete: boolean; discrete_label?: string | null },
): string {
  if (counter.is_discrete) {
    return counter.discrete_label?.trim() || "Compteur privé";
  }
  return counter.name;
}

export function counterDisplayEmoji(
  counter: { icon_emoji?: string | null; is_discrete: boolean },
): string {
  if (counter.is_discrete) return "🔒";
  return counter.icon_emoji ?? "⏱️";
}
