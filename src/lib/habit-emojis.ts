export type EmojiSection = {
  title: string;
  emojis: string[];
};

export const HABIT_EMOJI_SECTIONS: EmojiSection[] = [
  {
    title: "Suggestions",
    emojis: [
      "⭐", "✨", "🔥", "💪", "🎯", "✅", "📌", "💡", "🌟", "🏆",
      "🌙", "☀️", "💧", "🥗", "🏃", "📚", "🧘", "🚶", "💊", "🤸",
    ],
  },
  {
    title: "Sport",
    emojis: [
      "🏃", "🚴", "🏊", "🥾", "⛷️", "🧘", "💃", "🤸", "🎾", "💪",
      "🏋️", "⚽", "🏀", "🎳", "🥊", "🧗", "🏄", "⛹️", "🤾", "🏌️",
    ],
  },
  {
    title: "Santé",
    emojis: [
      "💊", "🩺", "🧴", "🪥", "🚿", "😴", "🧠", "❤️", "🥦", "🍎",
      "🫁", "🧘‍♀️", "🛏️", "🧃", "🥤", "🍵", "🫧", "🧼", "👣", "🩹",
    ],
  },
  {
    title: "Travail",
    emojis: [
      "💼", "📅", "📝", "📧", "💻", "📞", "🗂️", "📊", "🖊️", "⏰",
      "🎓", "📖", "🧑‍💻", "📱", "🔔", "📋", "🗓️", "✏️", "🖥️", "📎",
    ],
  },
  {
    title: "Maison",
    emojis: [
      "🏠", "🧹", "🧺", "🍳", "🛒", "🌱", "🐕", "🐈", "🛋️", "🪴",
      "🔑", "🧽", "🗑️", "🪣", "🧯", "🔧", "💡", "🕯️", "🛁", "🪞",
    ],
  },
  {
    title: "Loisirs",
    emojis: [
      "🎮", "🎬", "🎵", "🎨", "📷", "🎸", "🎹", "🎤", "🧩", "♟️",
      "🎲", "🎭", "📺", "🎧", "🎻", "🎺", "🎻", "🪗", "🎯", "🎳",
    ],
  },
];

/** Mots-clés FR/EN par emoji (en plus du titre de section). */
export const EMOJI_EXTRA_KEYWORDS: Record<string, string[]> = {
  "⭐": ["étoile", "star", "favori", "favorite", "habitude"],
  "✨": ["étincelle", "sparkle", "magie", "magic", "briller", "shine"],
  "🔥": ["feu", "fire", "streak", "série", "motivation", "chaud"],
  "💪": ["muscle", "force", "strong", "fitness", "gym", "sport"],
  "🎯": ["cible", "target", "objectif", "goal", "focus", "précision"],
  "✅": ["check", "fait", "done", "validé", "complete", "terminé"],
  "📌": ["épingle", "pin", "important", "priorité", "priority"],
  "💡": ["idée", "idea", "ampoule", "lightbulb", "inspiration"],
  "🌟": ["étoile", "star", "brillant", "glow", "excellence"],
  "🏆": ["trophée", "trophy", "victoire", "win", "succès", "success"],
  "🌙": ["lune", "moon", "nuit", "night", "sommeil", "sleep"],
  "☀️": ["soleil", "sun", "matin", "morning", "réveil", "wake"],
  "💧": ["eau", "water", "boire", "drink", "hydratation", "hydration"],
  "🥗": ["salade", "salad", "nutrition", "healthy", "manger", "food", "légumes"],
  "🏃": ["course", "run", "running", "sport", "cardio", "jogging"],
  "📚": ["livre", "book", "lecture", "reading", "étude", "study", "apprendre"],
  "🧘": ["yoga", "méditation", "meditation", "zen", "calme", "relax", "sport"],
  "🚶": ["marche", "walk", "walking", "promenade", "steps", "pas"],
  "💊": ["médicament", "medicine", "pilule", "pill", "santé", "health", "vitamine"],
  "🤸": ["gymnastique", "gymnastics", "acrobatie", "sport", "flip"],
  "🚴": ["vélo", "bike", "cycling", "cyclisme", "sport"],
  "🏊": ["natation", "swim", "swimming", "piscine", "pool", "sport"],
  "🥾": ["randonnée", "hike", "hiking", "trail", "marche", "sport"],
  "⛷️": ["ski", "sport", "hiver", "winter", "neige", "snow"],
  "💃": ["danse", "dance", "sport", "cardio"],
  "🎾": ["tennis", "sport", "raquette"],
  "🏋️": ["musculation", "weightlifting", "gym", "haltères", "sport", "fitness"],
  "⚽": ["football", "soccer", "sport", "ballon"],
  "🏀": ["basketball", "basket", "sport"],
  "🎳": ["bowling", "loisir", "sport"],
  "🥊": ["boxe", "boxing", "sport", "combat"],
  "🧗": ["escalade", "climbing", "sport"],
  "🏄": ["surf", "sport", "mer", "ocean"],
  "⛹️": ["basket", "sport", "ballon"],
  "🤾": ["handball", "sport"],
  "🏌️": ["golf", "sport"],
  "🩺": ["docteur", "doctor", "médecin", "santé", "health"],
  "🧴": ["lotion", "soin", "skincare", "santé"],
  "🪥": ["brosse", "toothbrush", "dents", "teeth", "hygiène", "hygiene"],
  "🚿": ["douche", "shower", "eau", "water", "hygiène"],
  "😴": ["dormir", "sleep", "sommeil", "sieste", "nap", "repos", "rest"],
  "🧠": ["cerveau", "brain", "mental", "mind", "réflexion", "focus"],
  "❤️": ["coeur", "heart", "amour", "love", "santé", "cardio"],
  "🥦": ["brocoli", "broccoli", "légume", "vegetable", "nutrition", "healthy"],
  "🍎": ["pomme", "apple", "fruit", "nutrition", "healthy", "manger"],
  "🫁": ["poumon", "lung", "respiration", "breath", "santé"],
  "🧘‍♀️": ["yoga", "méditation", "meditation", "zen", "femme"],
  "🛏️": ["lit", "bed", "sommeil", "sleep", "dormir"],
  "🧃": ["jus", "juice", "boisson", "drink", "eau"],
  "🥤": ["soda", "boisson", "drink", "eau"],
  "🍵": ["thé", "tea", "boisson", "drink", "calme"],
  "🫧": ["bulles", "bubbles", "bain", "bath", "hygiène"],
  "🧼": ["savon", "soap", "hygiène", "hygiene", "propreté"],
  "👣": ["pas", "steps", "marche", "walk", "pieds", "feet"],
  "🩹": ["pansement", "bandage", "soin", "santé"],
  "💼": ["travail", "work", "bureau", "office", "job", "productivité"],
  "📅": ["calendrier", "calendar", "date", "planning", "agenda"],
  "📝": ["note", "écrire", "write", "journal", "productivité"],
  "📧": ["email", "mail", "courriel", "travail", "work"],
  "💻": ["ordinateur", "computer", "laptop", "travail", "work", "code"],
  "📞": ["téléphone", "phone", "appel", "call"],
  "🗂️": ["dossier", "folder", "organiser", "organize", "travail"],
  "📊": ["graphique", "chart", "stats", "statistiques", "data"],
  "🖊️": ["stylo", "pen", "écrire", "write"],
  "⏰": ["réveil", "alarm", "heure", "time", "matin", "morning"],
  "🎓": ["diplôme", "graduation", "étude", "study", "école", "school"],
  "📖": ["livre", "book", "lecture", "reading", "étude"],
  "🧑‍💻": ["développeur", "developer", "code", "travail", "work"],
  "📱": ["téléphone", "phone", "mobile", "app"],
  "🔔": ["notification", "rappel", "reminder", "alarme"],
  "📋": ["liste", "list", "todo", "checklist", "productivité"],
  "🗓️": ["calendrier", "calendar", "planning", "agenda"],
  "✏️": ["crayon", "pencil", "écrire", "write"],
  "🖥️": ["écran", "screen", "ordinateur", "computer", "travail"],
  "📎": ["trombone", "paperclip", "bureau", "office"],
  "🏠": ["maison", "home", "house", "foyer"],
  "🧹": ["balai", "broom", "ménage", "cleaning", "nettoyer"],
  "🧺": ["panier", "laundry", "linge", "ménage"],
  "🍳": ["cuisine", "cooking", "oeuf", "egg", "petit-déjeuner", "breakfast"],
  "🛒": ["courses", "shopping", "supermarché", "grocery"],
  "🌱": ["plante", "plant", "nature", "grow", "pousse"],
  "🐕": ["chien", "dog", "animal", "pet"],
  "🐈": ["chat", "cat", "animal", "pet"],
  "🛋️": ["canapé", "couch", "salon", "relax"],
  "🪴": ["plante", "plant", "pot", "déco"],
  "🔑": ["clé", "key", "accès", "access"],
  "🧽": ["éponge", "sponge", "ménage", "cleaning"],
  "🗑️": ["poubelle", "trash", "déchets", "garbage"],
  "🪣": ["seau", "bucket", "ménage"],
  "🧯": ["extincteur", "fire", "sécurité", "safety"],
  "🔧": ["outil", "tool", "réparation", "repair", "bricolage"],
  "🕯️": ["bougie", "candle", "relax", "calme"],
  "🛁": ["bain", "bath", "relax", "hygiène"],
  "🪞": ["miroir", "mirror", "soin", "beauté"],
  "🎮": ["jeu", "game", "gaming", "loisir", "fun"],
  "🎬": ["film", "movie", "cinéma", "cinema", "loisir"],
  "🎵": ["musique", "music", "chanson", "song"],
  "🎨": ["art", "peinture", "paint", "créatif", "creative"],
  "📷": ["photo", "camera", "appareil"],
  "🎸": ["guitare", "guitar", "musique", "music"],
  "🎹": ["piano", "musique", "music"],
  "🎤": ["micro", "microphone", "chanter", "sing"],
  "🧩": ["puzzle", "jeu", "game", "logique"],
  "♟️": ["échecs", "chess", "jeu", "strategy"],
  "🎲": ["dé", "dice", "jeu", "game", "hasard"],
  "🎭": ["théâtre", "theater", "spectacle", "art"],
  "📺": ["tv", "télé", "television", "série"],
  "🎧": ["casque", "headphones", "musique", "music", "podcast"],
  "🎻": ["violon", "violin", "musique", "classique"],
  "🎺": ["trompette", "trumpet", "musique", "jazz"],
  "🪗": ["accordéon", "accordion", "musique"],
  "💰": ["argent", "money", "finance", "épargne", "savings", "budget"],
  "🤑": ["riche", "rich", "argent", "money", "finance"],
  "💳": ["carte", "card", "paiement", "payment", "argent"],
  "🤝": ["social", "ami", "friend", "réseau", "network", "poignée"],
  "👥": ["social", "amis", "friends", "groupe", "group", "famille"],
  "🧑‍🤝‍🧑": ["social", "couple", "amis", "friends", "relation"],
  "☕": ["café", "coffee", "matin", "morning", "pause", "break"],
  "🍽️": ["repas", "meal", "manger", "eat", "nutrition", "dîner"],
  "🧘‍♂️": ["yoga", "méditation", "meditation", "homme"],
};

/** Emojis accessibles uniquement via la recherche. */
export const EMOJI_SEARCH_EXTRAS: { emoji: string; keywords: string[] }[] = [
  { emoji: "💰", keywords: EMOJI_EXTRA_KEYWORDS["💰"] },
  { emoji: "🤑", keywords: EMOJI_EXTRA_KEYWORDS["🤑"] },
  { emoji: "💳", keywords: EMOJI_EXTRA_KEYWORDS["💳"] },
  { emoji: "🤝", keywords: EMOJI_EXTRA_KEYWORDS["🤝"] },
  { emoji: "👥", keywords: EMOJI_EXTRA_KEYWORDS["👥"] },
  { emoji: "🧑‍🤝‍🧑", keywords: EMOJI_EXTRA_KEYWORDS["🧑‍🤝‍🧑"] },
  { emoji: "☕", keywords: EMOJI_EXTRA_KEYWORDS["☕"] },
  { emoji: "🍽️", keywords: EMOJI_EXTRA_KEYWORDS["🍽️"] },
  { emoji: "🧘‍♂️", keywords: EMOJI_EXTRA_KEYWORDS["🧘‍♂️"] },
];

const SECTION_KEYWORDS = HABIT_EMOJI_SECTIONS.map((section) => ({
  title: section.title,
  normalized: section.title
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, ""),
  emojis: section.emojis,
}));

function normalizeQuery(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function keywordMatchesQuery(keyword: string, query: string): boolean {
  const k = keyword
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
  return k.includes(query) || query.includes(k);
}

function getEmojiKeywords(emoji: string, sectionTitle?: string): string[] {
  const keywords = new Set<string>();
  if (sectionTitle) {
    keywords.add(
      sectionTitle
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{M}/gu, ""),
    );
  }
  for (const extra of EMOJI_EXTRA_KEYWORDS[emoji] ?? []) {
    keywords.add(extra);
  }
  return [...keywords];
}

function emojiMatchesQuery(emoji: string, query: string): boolean {
  for (const section of SECTION_KEYWORDS) {
    if (section.emojis.includes(emoji)) {
      const keywords = getEmojiKeywords(emoji, section.title);
      if (section.normalized.includes(query)) {
        return true;
      }
      if (keywords.some((kw) => keywordMatchesQuery(kw, query))) {
        return true;
      }
    }
  }

  const extra = EMOJI_SEARCH_EXTRAS.find((item) => item.emoji === emoji);
  if (extra?.keywords.some((kw) => keywordMatchesQuery(kw, query))) {
    return true;
  }

  return false;
}

export const MAX_EMOJI_CHARS = 3;

export function filterEmojiSections(query: string): EmojiSection[] {
  const q = normalizeQuery(query);
  if (!q) return HABIT_EMOJI_SECTIONS;

  const matches = new Set<string>();

  for (const section of HABIT_EMOJI_SECTIONS) {
    for (const emoji of section.emojis) {
      if (emojiMatchesQuery(emoji, q)) {
        matches.add(emoji);
      }
    }
  }

  for (const extra of EMOJI_SEARCH_EXTRAS) {
    if (extra.keywords.some((kw) => keywordMatchesQuery(kw, q))) {
      matches.add(extra.emoji);
    }
  }

  if (matches.size === 0) return [];

  return [{ title: "Résultats", emojis: [...matches] }];
}

export function formatNotifyTime(time: string): string {
  const [h, m] = time.split(":");
  return `${h}h${m}`;
}
