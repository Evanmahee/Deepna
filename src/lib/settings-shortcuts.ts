import type { LucideIcon } from "lucide-react";
import {
  ArrowUpDown,
  BarChart2,
  CheckCircle2,
  Clock,
  Focus,
  ListPlus,
  PlusCircle,
  Users,
} from "lucide-react";

export type SettingsShortcutAction = {
  id: string;
  title: string;
  description: string;
  href: string;
  Icon: LucideIcon;
  iconTone: "blue" | "green" | "purple" | "orange" | "teal" | "yellow";
  copyable: boolean;
};

export type SettingsFutureShortcut = {
  id: string;
  title: string;
  description: string;
  Icon: LucideIcon;
  /** Route + handler existants côté app */
  available: boolean;
  href?: string;
};

export const SEARCH_SHORTCUT = {
  keys: "⌘K",
  keysAlt: "Ctrl+K",
  title: "Rechercher une habitude",
  description:
    "Ouvre la recherche instantanée sur la page Aujourd'hui pour filtrer tes habitudes.",
  webOnly: true,
  todayHref: "/",
} as const;

export function buildQuickShortcutActions(sortHref: string): SettingsShortcutAction[] {
  return [
    {
      id: "checkin",
      title: "Check-in",
      description: "Bilan horaire de ta journée, humeur et notes.",
      href: "/?checkin=1",
      Icon: Clock,
      iconTone: "teal",
      copyable: true,
    },
    {
      id: "stats",
      title: "Statistiques",
      description: "Scores, calendrier, objectifs et progression.",
      href: "/stats",
      Icon: BarChart2,
      iconTone: "purple",
      copyable: true,
    },
    {
      id: "teams",
      title: "Équipes",
      description: "Équipes motivation et partage avec tes proches.",
      href: "/partage",
      Icon: Users,
      iconTone: "green",
      copyable: true,
    },
    {
      id: "sort",
      title: "Tri des habitudes",
      description: "Ordre, visibilité et groupes sur Aujourd'hui.",
      href: sortHref,
      Icon: ArrowUpDown,
      iconTone: "orange",
      copyable: true,
    },
  ];
}

/** Affichées uniquement si route + handler existent — sinon section « à venir ». */
export const FUTURE_SHORTCUTS: SettingsFutureShortcut[] = [
  {
    id: "add-habit",
    title: "Ajouter une habitude",
    description: "Ouvre directement le flux de création depuis n'importe où.",
    Icon: PlusCircle,
    available: false,
  },
  {
    id: "add-task",
    title: "Ajouter une tâche",
    description: "Crée une tâche ponctuelle sans passer par le menu Ajouter.",
    Icon: ListPlus,
    available: false,
  },
  {
    id: "validate-next",
    title: "Valider la prochaine habitude",
    description: "Coche l'habitude non terminée la plus prioritaire du jour.",
    Icon: CheckCircle2,
    available: false,
  },
  {
    id: "focus",
    title: "Lancer un focus",
    description: "Démarre une session focus sur l'habitude ou le bloc en cours.",
    Icon: Focus,
    available: false,
  },
];

export const NATIVE_SHORTCUTS_COPY = {
  title: "Siri et Raccourcis iOS",
  status: "Bientôt disponible",
  description:
    "L'app native permettra de déclencher un check-in, consulter tes stats ou valider une habitude via Siri et l'app Raccourcis — sans ouvrir Deepna.",
  footnote:
    "En attendant, ajoute Deepna à ton écran d'accueil pour un accès direct depuis ton téléphone.",
} as const;
