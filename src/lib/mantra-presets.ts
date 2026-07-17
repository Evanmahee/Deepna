export type MantraCategory =
  | "quotidien"
  | "passages"
  | "epreuves"
  | "nouveau-depart"
  | "discipline"
  | "relations"
  | "serenite"
  | "confiance"
  | "identite"
  | "gratitude"
  | "philosophes"
  | "cinema";

export type MantraPreset = {
  id: string;
  text: string;
  category: MantraCategory;
  /** Auteur, film, personnage… */
  source?: string;
  /** Mots-clés pour la recherche */
  tags?: string[];
};

export const DEFAULT_MANTRA =
  "Chaque jour est une nouvelle chance de progresser.";

export const MANTRA_CATEGORY_ORDER: MantraCategory[] = [
  "quotidien",
  "passages",
  "nouveau-depart",
  "epreuves",
  "discipline",
  "confiance",
  "identite",
  "serenite",
  "relations",
  "gratitude",
  "philosophes",
  "cinema",
];

export const MANTRA_CATEGORY_LABELS: Record<MantraCategory, string> = {
  quotidien: "Quotidien",
  passages: "Passages de vie",
  "nouveau-depart": "Nouveau départ",
  epreuves: "Épreuves & rebond",
  discipline: "Discipline",
  confiance: "Confiance en soi",
  identite: "Identité",
  serenite: "Sérénité",
  relations: "Relations",
  gratitude: "Gratitude",
  philosophes: "Philosophes",
  cinema: "Cinéma",
};

export const MANTRA_PRESETS: MantraPreset[] = [
  // Quotidien
  { id: "q01", category: "quotidien", text: "Chaque jour est une nouvelle chance de progresser." },
  { id: "q02", category: "quotidien", text: "Je fais aujourd'hui ce que mon futur moi me remerciera d'avoir fait." },
  { id: "q03", category: "quotidien", text: "Petit à petit, je construis la vie que je veux." },
  { id: "q04", category: "quotidien", text: "Je choisis la constance plutôt que la perfection." },
  { id: "q05", category: "quotidien", text: "Aujourd'hui, je montre par mes actes qui je veux devenir." },
  { id: "q06", category: "quotidien", text: "Je mérite d'avancer, même à mon propre rythme." },
  { id: "q07", category: "quotidien", text: "Un pas suffit pour changer la direction d'une journée." },
  { id: "q08", category: "quotidien", text: "Je transforme mes intentions en actions concrètes." },
  { id: "q09", category: "quotidien", text: "Ma régularité vaut plus que mes coups d'éclat." },
  { id: "q10", category: "quotidien", text: "Je cultive le meilleur de moi, jour après jour." },
  { id: "q11", category: "quotidien", text: "Chaque matin, je recommence avec clarté et intention." },
  { id: "q12", category: "quotidien", text: "Je progresse même quand personne ne le voit." },

  // Passages de vie
  { id: "p01", category: "passages", text: "Chaque fin ouvre la porte à un nouveau commencement." },
  { id: "p02", category: "passages", text: "Je traverse cette étape avec courage et curiosité." },
  { id: "p03", category: "passages", text: "Changer de chapitre ne veut pas dire perdre qui je suis." },
  { id: "p04", category: "passages", text: "Je grandis à travers les transitions, pas malgré elles." },
  { id: "p05", category: "passages", text: "Ce passage me prépare à une version plus solide de moi." },
  { id: "p06", category: "passages", text: "J'honore ce que je quitte tout en accueillant ce qui vient." },
  { id: "p07", category: "passages", text: "La vie évolue, et j'évolue avec elle." },
  { id: "p08", category: "passages", text: "Je fais confiance au chemin, même quand il change." },
  { id: "p09", category: "passages", text: "Chaque étape de ma vie a sa place dans mon histoire." },
  { id: "p10", category: "passages", text: "Je laisse derrière moi ce qui ne me sert plus." },
  { id: "p11", category: "passages", text: "Je suis en train de devenir la personne que cette étape exige." },
  { id: "p12", category: "passages", text: "Les passages difficiles forgent des racines profondes." },

  // Nouveau départ
  { id: "n01", category: "nouveau-depart", text: "Aujourd'hui, je choisis de repartir sur de nouvelles bases." },
  { id: "n02", category: "nouveau-depart", text: "Mon passé ne définit pas ce que je peux encore construire." },
  { id: "n03", category: "nouveau-depart", text: "Je mérite une page blanche et je l'écris avec intention." },
  { id: "n04", category: "nouveau-depart", text: "Chaque recommencement est une preuve de force, pas d'échec." },
  { id: "n05", category: "nouveau-depart", text: "Je plante aujourd'hui les graines de demain." },
  { id: "n06", category: "nouveau-depart", text: "Je libère l'ancien pour faire place au possible." },
  { id: "n07", category: "nouveau-depart", text: "Ce nouveau départ m'appartient entièrement." },
  { id: "n08", category: "nouveau-depart", text: "Je recommence plus sage, plus clair, plus aligné." },
  { id: "n09", category: "nouveau-depart", text: "Ma vie peut changer de direction dès aujourd'hui." },
  { id: "n10", category: "nouveau-depart", text: "Je choisis d'avancer léger, sans traîner ce qui me freine." },

  // Épreuves & rebond
  { id: "e01", category: "epreuves", text: "Ce que je traverse aujourd'hui me rendra plus fort demain." },
  { id: "e02", category: "epreuves", text: "Je peux être blessé et continuer d'avancer en même temps." },
  { id: "e03", category: "epreuves", text: "Les tempêtes passent ; je reste debout." },
  { id: "e04", category: "epreuves", text: "Je ne contrôle pas tout, mais je contrôle ma réponse." },
  { id: "e05", category: "epreuves", text: "Chaque épreuve cache une leçon que je suis prêt à recevoir." },
  { id: "e06", category: "epreuves", text: "Je rebondis, encore et encore, un peu plus haut à chaque fois." },
  { id: "e07", category: "epreuves", text: "Ma douleur n'annule pas ma valeur ni mon potentiel." },
  { id: "e08", category: "epreuves", text: "Je traverse l'inconfort pour atteindre ce qui compte vraiment." },
  { id: "e09", category: "epreuves", text: "Je suis plus résilient que je ne le crois." },
  { id: "e10", category: "epreuves", text: "Même dans l'obscurité, je garde une lumière allumée en moi." },
  { id: "e11", category: "epreuves", text: "Je demande de l'aide quand j'en ai besoin, c'est une force." },
  { id: "e12", category: "epreuves", text: "Cette épreuve ne sera pas la fin de mon histoire." },

  // Discipline
  { id: "d01", category: "discipline", text: "Je fais ce qui est nécessaire, même quand je n'en ai pas envie." },
  { id: "d02", category: "discipline", text: "La discipline est mon pont entre l'envie et le résultat." },
  { id: "d03", category: "discipline", text: "Je protège mes priorités avec des actions répétées." },
  { id: "d04", category: "discipline", text: "Chaque effort compte, surtout les plus discrets." },
  { id: "d05", category: "discipline", text: "Je choisis le long terme plutôt que la facilité immédiate." },
  { id: "d06", category: "discipline", text: "Ma constance crée des résultats que la motivation seule ne peut pas." },
  { id: "d07", category: "discipline", text: "Je suis fidèle à mes engagements envers moi-même." },
  { id: "d08", category: "discipline", text: "Un jour à la fois, je tiens le cap." },
  { id: "d09", category: "discipline", text: "Je transforme mes routines en fondations solides." },
  { id: "d10", category: "discipline", text: "Le travail silencieux finit toujours par parler." },

  // Confiance en soi
  { id: "c01", category: "confiance", text: "Je suis capable de plus que je ne l'imagine aujourd'hui." },
  { id: "c02", category: "confiance", text: "Ma voix mérite d'être entendue, y compris par moi-même." },
  { id: "c03", category: "confiance", text: "Je n'ai pas besoin d'être parfait pour mériter ma place." },
  { id: "c04", category: "confiance", text: "Je fais confiance à mon instinct quand il est aligné avec mes valeurs." },
  { id: "c05", category: "confiance", text: "Mes erreurs passées ne limitent pas mes possibilités futures." },
  { id: "c06", category: "confiance", text: "Je m'autorise à prendre ma place sans m'excuser d'exister." },
  { id: "c07", category: "confiance", text: "Je grandis en osant, pas en attendant d'être prêt." },
  { id: "c08", category: "confiance", text: "Je suis digne de respect, de soin et de réussite." },
  { id: "c09", category: "confiance", text: "Ma différence est une force, pas un défaut." },
  { id: "c10", category: "confiance", text: "Je choisis de croire en moi avant de demander aux autres de le faire." },

  // Identité
  { id: "i01", category: "identite", text: "Je deviens la personne que j'admire, une habitude à la fois." },
  { id: "i02", category: "identite", text: "Mes actions quotidiennes sculptent l'identité que je revendique." },
  { id: "i03", category: "identite", text: "Je ne joue plus un rôle : j'incarne qui je veux être." },
  { id: "i04", category: "identite", text: "Je suis l'auteur de ma transformation." },
  { id: "i05", category: "identite", text: "Chaque choix conscient renforce la personne que je deviens." },
  { id: "i06", category: "identite", text: "Je m'aligne sur mes valeurs, pas sur les attentes des autres." },
  { id: "i07", category: "identite", text: "Mon identité se construit dans l'effort, pas dans les discours." },
  { id: "i08", category: "identite", text: "Je choisis d'être quelqu'un de fiable, pour moi d'abord." },
  { id: "i09", category: "identite", text: "Je ne suis pas figé : je peux évoluer à tout moment." },
  { id: "i10", category: "identite", text: "La version de moi que je cultive aujourd'hui devient mon demain." },

  // Sérénité
  { id: "s01", category: "serenite", text: "Je respire, je ralentis, je reviens à l'essentiel." },
  { id: "s02", category: "serenite", text: "Je n'ai pas à tout contrôler pour être en paix." },
  { id: "s03", category: "serenite", text: "Le calme intérieur est ma priorité autant que mes objectifs." },
  { id: "s04", category: "serenite", text: "Je m'accorde du temps sans culpabilité." },
  { id: "s05", category: "serenite", text: "Je lâche prise sur ce que je ne peux pas changer aujourd'hui." },
  { id: "s06", category: "serenite", text: "Ma paix intérieure guide mes décisions." },
  { id: "s07", category: "serenite", text: "Je choisis la clarté plutôt que la précipitation." },
  { id: "s08", category: "serenite", text: "Je m'offre des moments de silence pour me recentrer." },
  { id: "s09", category: "serenite", text: "L'équilibre est un choix que je renouvelle chaque jour." },
  { id: "s10", category: "serenite", text: "Je suis présent à ce moment, sans me perdre dans le reste." },

  // Relations
  { id: "r01", category: "relations", text: "J'entoure ma vie de personnes qui me tirent vers le haut." },
  { id: "r02", category: "relations", text: "J'écoute autant que je parle, avec sincérité." },
  { id: "r03", category: "relations", text: "Je protège les liens qui comptent par des gestes simples." },
  { id: "r04", category: "relations", text: "Aimer et être aimé commence par me respecter moi-même." },
  { id: "r05", category: "relations", text: "Je choisis la bienveillance, même dans les conversations difficiles." },
  { id: "r06", category: "relations", text: "Ma présence est un cadeau que j'offre aux gens importants." },
  { id: "r07", category: "relations", text: "Je pose des limites saines pour préserver mes relations." },
  { id: "r08", category: "relations", text: "Je cultive la gratitude envers ceux qui m'accompagnent." },
  { id: "r09", category: "relations", text: "Je communique avec honnêteté et douceur." },
  { id: "r10", category: "relations", text: "Les relations profondes se construisent dans la constance." },

  // Gratitude
  { id: "g01", category: "gratitude", text: "Je remarque ce qui va bien, même les petites choses." },
  { id: "g02", category: "gratitude", text: "La gratitude transforme ce que j'ai en suffisance." },
  { id: "g03", category: "gratitude", text: "Je dis merci pour ce jour, avec ses hauts et ses bas." },
  { id: "g04", category: "gratitude", text: "Mon corps, mon temps et mon énergie sont des cadeaux." },
  { id: "g05", category: "gratitude", text: "Je choisis de voir l'abondance là où d'autres voient le manque." },
  { id: "g06", category: "gratitude", text: "Chaque expérience m'a appris quelque chose d'utile." },
  { id: "g07", category: "gratitude", text: "Je suis reconnaissant pour les progrès, même minuscules." },
  { id: "g08", category: "gratitude", text: "La vie m'offre des opportunités que je choisis de saisir." },
  { id: "g09", category: "gratitude", text: "Je célèbre ce qui est déjà là avant de courir après le reste." },
  { id: "g10", category: "gratitude", text: "Merci à moi-même d'avoir continué jusqu'ici." },

  // Philosophes
  {
    id: "ph01",
    category: "philosophes",
    text: "Une vie sans examen n'en vaut pas la peine.",
    source: "Socrate",
    tags: ["socrate", "socrates", "philosophie", "grec"],
  },
  {
    id: "ph02",
    category: "philosophes",
    text: "Je sais que je ne sais rien.",
    source: "Socrate",
    tags: ["socrate", "socrates", "sagesse", "humilite"],
  },
  {
    id: "ph03",
    category: "philosophes",
    text: "Le plus grand des biens, c'est chaque jour devenir meilleur.",
    source: "Socrate",
    tags: ["socrate", "socrates", "progres", "vertu"],
  },
  {
    id: "ph04",
    category: "philosophes",
    text: "Tu as le pouvoir sur ton esprit, pas sur les événements extérieurs.",
    source: "Marc Aurèle",
    tags: ["marc aurele", "stoicisme", "controle", "esprit"],
  },
  {
    id: "ph05",
    category: "philosophes",
    text: "La vie d'un homme est ce que ses pensées en font.",
    source: "Marc Aurèle",
    tags: ["marc aurele", "pensee", "stoicisme"],
  },
  {
    id: "ph06",
    category: "philosophes",
    text: "Ce n'est pas parce que les choses sont difficiles que nous n'osons pas, c'est parce que nous n'osons pas qu'elles sont difficiles.",
    source: "Sénèque",
    tags: ["senèque", "seneca", "courage", "stoicisme"],
  },
  {
    id: "ph07",
    category: "philosophes",
    text: "Ce qui ne me tue pas me rend plus fort.",
    source: "Nietzsche",
    tags: ["nietzsche", "resilience", "force"],
  },
  {
    id: "ph08",
    category: "philosophes",
    text: "Deviens qui tu es.",
    source: "Nietzsche",
    tags: ["nietzsche", "identite", "authenticite"],
  },
  {
    id: "ph09",
    category: "philosophes",
    text: "Ce n'est pas ce qui t'arrive qui compte, mais comment tu y réponds.",
    source: "Épictète",
    tags: ["epictete", "stoicisme", "reaction", "attitude"],
  },
  {
    id: "ph10",
    category: "philosophes",
    text: "Ne demande pas que les événements arrivent comme tu le souhaites ; souhaite qu'ils arrivent comme ils arrivent.",
    source: "Épictète",
    tags: ["epictete", "acceptation", "stoicisme"],
  },
  {
    id: "ph11",
    category: "philosophes",
    text: "Connais-toi toi-même.",
    source: "Socrate",
    tags: ["socrate", "socrates", "oracle", "delphes"],
  },
  {
    id: "ph12",
    category: "philosophes",
    text: "L'homme est la mesure de toutes choses.",
    source: "Protagoras",
    tags: ["protagoras", "grec", "humanisme"],
  },

  // Cinéma
  {
    id: "ci01",
    category: "cinema",
    text: "N'oublie pas qui tu es.",
    source: "Le Roi Lion",
    tags: ["roi lion", "disney", "rafiki", "identite"],
  },
  {
    id: "ci02",
    category: "cinema",
    text: "Fais-le ou ne le fais pas, il n'y a pas d'essayer.",
    source: "Star Wars — Yoda",
    tags: ["star wars", "yoda", "action", "discipline"],
  },
  {
    id: "ci03",
    category: "cinema",
    text: "Il n'y a pas de cuillère.",
    source: "Matrix",
    tags: ["matrix", "enfant", "perception", "realite"],
  },
  {
    id: "ci04",
    category: "cinema",
    text: "La vie, c'est comme une boîte de chocolats : on ne sait jamais sur quoi on va tomber.",
    source: "Forrest Gump",
    tags: ["forrest gump", "vie", "hasard"],
  },
  {
    id: "ci05",
    category: "cinema",
    text: "Même la plus petite personne peut changer le cours de l'avenir.",
    source: "Le Seigneur des Anneaux — Galadriel",
    tags: ["seigneur des anneaux", "tolkien", "espoir", "galadriel"],
  },
  {
    id: "ci06",
    category: "cinema",
    text: "Ce n'est qu'après avoir tout perdu qu'on est libre de tout faire.",
    source: "Fight Club",
    tags: ["fight club", "liberte", "tyler durden"],
  },
  {
    id: "ci07",
    category: "cinema",
    text: "Une idée est comme un virus, résistante, hautement contagieuse.",
    source: "Inception",
    tags: ["inception", "idee", "cobb", "reves"],
  },
  {
    id: "ci08",
    category: "cinema",
    text: "Le problème n'est pas le problème. Le problème, c'est ton attitude face au problème.",
    source: "Pirates des Caraïbes — Jack Sparrow",
    tags: ["pirates", "jack sparrow", "attitude"],
  },
  {
    id: "ci09",
    category: "cinema",
    text: "Hakuna matata : pas de soucis pour le reste de tes jours.",
    source: "Le Roi Lion",
    tags: ["roi lion", "timon", "pumbaa", "serenite"],
  },
  {
    id: "ci10",
    category: "cinema",
    text: "Avec de grands pouvoirs viennent de grandes responsabilités.",
    source: "Spider-Man",
    tags: ["spider-man", "spiderman", "responsabilite", "marvel"],
  },
  {
    id: "ci11",
    category: "cinema",
    text: "Je reviendrai.",
    source: "Terminator",
    tags: ["terminator", "schwarzenegger", "determination"],
  },
  {
    id: "ci12",
    category: "cinema",
    text: "Carpe diem : saisis le jour.",
    source: "Le Cercle des poètes disparus",
    tags: ["dead poets society", "keating", "present", "vie"],
  },
];

export function mantrasByCategory(category: MantraCategory): MantraPreset[] {
  return MANTRA_PRESETS.filter((m) => m.category === category);
}

function normalizeSearchText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function searchMantraPresets(query: string): MantraPreset[] {
  const normalizedQuery = normalizeSearchText(query.trim());
  if (!normalizedQuery) return [];

  const terms = normalizedQuery.split(/\s+/).filter(Boolean);

  return MANTRA_PRESETS.filter((preset) => {
    const haystack = normalizeSearchText(
      [
        preset.text,
        preset.source ?? "",
        ...(preset.tags ?? []),
        MANTRA_CATEGORY_LABELS[preset.category],
      ].join(" "),
    );

    return terms.every((term) => haystack.includes(term));
  });
}

export function formatMantraQuote(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("«") && trimmed.endsWith("»")) return trimmed;
  return `« ${trimmed} »`;
}
