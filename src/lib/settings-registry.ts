export const SETTINGS_SECTIONS = [
  "Compte",
  "Organisation",
  "Intégrations",
  "Données et confidentialité",
  "Aide",
] as const;

export type SettingsSectionTitle = (typeof SETTINGS_SECTIONS)[number];

export type SettingsActionId =
  | "export"
  | "delete-all-data"
  | "fresh-start"
  | "delete-account"
  | "logout"
  | "feedback"
  | "rate-app"
  | "share-app"
  | "promo-code"
  | "vacation";

export type SettingsRegistryItem = {
  id: string;
  section: SettingsSectionTitle;
  label: string;
  keywords: string[];
  /** Route relative — `from=profile` ajouté côté client si besoin. */
  href?: string;
  /** true si `?from=profile` doit être propagé quand l'utilisateur vient du profil. */
  preserveFromProfile?: boolean;
  action?: SettingsActionId;
  /** Fait défiler vers une section sur la page Paramètres (réglages inline). */
  scrollTarget?: string;
};

/** Catalogue statique — source de vérité pour la recherche locale des réglages. */
export const SETTINGS_REGISTRY: SettingsRegistryItem[] = [
  {
    id: "account-profile",
    section: "Compte",
    label: "Profil et adresse email",
    keywords: ["profil", "email", "compte", "avatar", "nom"],
    href: "/profile?account=1",
  },
  {
    id: "account-subscription",
    section: "Compte",
    label: "Abonnement",
    keywords: ["abonnement", "pro", "premium", "stripe", "plan"],
    scrollTarget: "settings-subscription",
  },
  {
    id: "account-logout",
    section: "Compte",
    label: "Se déconnecter",
    keywords: ["déconnexion", "logout", "quitter", "session"],
    action: "logout",
  },
  {
    id: "org-sort",
    section: "Organisation",
    label: "Tri et affichage",
    keywords: ["tri", "ordre", "habitudes", "groupes", "masquer", "terminées"],
    href: "/settings?sort=1",
    preserveFromProfile: true,
  },
  {
    id: "org-teams",
    section: "Organisation",
    label: "Équipes sur Aujourd'hui",
    keywords: ["équipes", "motivation", "déplier", "aujourd'hui", "classement", "collective"],
    href: "/settings?teams=1",
    preserveFromProfile: true,
  },
  {
    id: "org-vacation",
    section: "Organisation",
    label: "Mode vacances",
    keywords: ["vacances", "pause", "bannière"],
    action: "vacation",
  },
  {
    id: "org-archived",
    section: "Organisation",
    label: "Habitudes archivées",
    keywords: ["archivées", "restaurer", "habitudes"],
    href: "/settings/archived",
    preserveFromProfile: true,
  },
  {
    id: "org-achievements",
    section: "Organisation",
    label: "Statistiques et réalisations",
    keywords: ["réalisations", "statistiques", "achievements", "stats", "trophées"],
    href: "/stats",
  },
  {
    id: "int-widgets",
    section: "Intégrations",
    label: "Widgets d'écran d'accueil",
    keywords: ["widgets", "écran d'accueil", "widgetkit", "token"],
    href: "/settings/widgets",
    preserveFromProfile: true,
  },
  {
    id: "int-shortcuts",
    section: "Intégrations",
    label: "Raccourcis et actions rapides",
    keywords: ["raccourcis", "siri", "check-in"],
    href: "/settings/shortcuts",
    preserveFromProfile: true,
  },
  {
    id: "int-calendar",
    section: "Intégrations",
    label: "Calendrier",
    keywords: ["calendrier", "agenda", "intégration"],
    href: "/settings/experience/notifications#settings-section-journee",
    preserveFromProfile: true,
  },
  {
    id: "data-privacy-overview",
    section: "Données et confidentialité",
    label: "Confidentialité et données",
    keywords: [
      "confidentialité",
      "données",
      "stockage",
      "local",
      "sync",
      "synchronisation",
      "équipes",
      "widgets",
      "export",
      "suppression",
    ],
    href: "/settings/privacy",
    preserveFromProfile: true,
  },
  {
    id: "data-export",
    section: "Données et confidentialité",
    label: "Exporter mes données",
    keywords: ["export", "json", "données", "télécharger"],
    action: "export",
  },
  {
    id: "data-delete-all",
    section: "Données et confidentialité",
    label: "Supprimer toutes mes données",
    keywords: ["supprimer", "effacer", "données", "historique", "reset", "tout"],
    action: "delete-all-data",
  },
  {
    id: "data-fresh-start",
    section: "Données et confidentialité",
    label: "Archiver toutes mes habitudes",
    keywords: ["archiver", "habitudes", "recommencer", "nouveau départ", "repartir"],
    action: "fresh-start",
  },
  {
    id: "data-privacy",
    section: "Données et confidentialité",
    label: "Politique de confidentialité",
    keywords: ["confidentialité", "privacy", "données personnelles", "politique", "légal"],
    href: "/legal/privacy",
  },
  {
    id: "data-terms",
    section: "Données et confidentialité",
    label: "Conditions d'utilisation",
    keywords: ["cgu", "conditions", "terms", "légal"],
    href: "/legal/terms",
  },
  {
    id: "data-delete",
    section: "Données et confidentialité",
    label: "Supprimer mon compte",
    keywords: ["supprimer", "compte", "effacer", "définitif", "données"],
    action: "delete-account",
  },
  {
    id: "help-feedback",
    section: "Aide",
    label: "Suggérer une amélioration",
    keywords: ["feedback", "suggestion", "idée", "amélioration"],
    action: "feedback",
  },
  {
    id: "help-support",
    section: "Aide",
    label: "Assistance",
    keywords: ["assistance", "support", "aide", "contact"],
    href: "/support",
  },
  {
    id: "help-rate",
    section: "Aide",
    label: "Noter l'application",
    keywords: ["noter", "avis", "app store", "étoile"],
    action: "rate-app",
  },
  {
    id: "help-share",
    section: "Aide",
    label: "Partager Deepna",
    keywords: ["partager", "lien", "inviter"],
    action: "share-app",
  },
  {
    id: "help-promo",
    section: "Aide",
    label: "Utiliser un code d'offre",
    keywords: ["code", "promo", "offre", "réduction"],
    action: "promo-code",
  },
];

export function normalizeSettingsSearchQuery(query: string): string {
  return query
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

export function filterSettingsRegistry(
  query: string,
  items: SettingsRegistryItem[] = SETTINGS_REGISTRY,
): SettingsRegistryItem[] {
  const q = normalizeSettingsSearchQuery(query);
  if (!q) return [];

  return items.filter((item) => {
    const haystack = normalizeSettingsSearchQuery(
      [item.label, item.section, ...item.keywords].join(" "),
    );
    return haystack.includes(q);
  });
}

export function resolveSettingsRegistryHref(
  item: SettingsRegistryItem,
  fromProfile: boolean,
): string | null {
  if (!item.href) return null;
  if (!item.preserveFromProfile || !fromProfile) return item.href;

  const hashIndex = item.href.indexOf("#");
  const hash = hashIndex >= 0 ? item.href.slice(hashIndex) : "";
  const pathAndQuery = hashIndex >= 0 ? item.href.slice(0, hashIndex) : item.href;
  const [pathname, search = ""] = pathAndQuery.split("?");
  const params = new URLSearchParams(search);
  params.set("from", "profile");
  const query = params.toString();
  const base = query ? `${pathname}?${query}` : pathname;
  return `${base}${hash}`;
}
