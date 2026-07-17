/**
 * Textes factuels — chaque point doit correspondre au code (stockages, APIs).
 * Ne pas affirmer ce qui n'est pas implémenté.
 */

export type PrivacyDataSection = {
  id: string;
  title: string;
  intro?: string;
  bullets: string[];
};

export const PRIVACY_LOCAL_SECTION: PrivacyDataSection = {
  id: "local",
  title: "Stockage local sur cet appareil",
  intro:
    "Ces réglages restent dans le navigateur ou l'app sur ton téléphone. Ils ne sont pas envoyés au serveur et ne se synchronisent pas entre appareils.",
  bullets: [
    "Apparence : thème clair/sombre, contraste du verre, intensité du fond, pastels, animations réduites.",
    "Tri et affichage sur Aujourd'hui : mode de tri, masquage des habitudes terminées, échouées ou passées.",
    "Équipes sur Aujourd'hui : afficher ou masquer la section, déplier par défaut, motivation collective.",
    "Mode vacances : état activé ou désactivé.",
    "Notifications (partie locale) : sons, heure de début de journée, navigation vers les dates futures.",
    "Retour haptique : activé ou désactivé.",
    "Sections de tâches : regroupements et libellés stockés localement pour l'organisation de l'écran.",
    "Marqueurs de jour : indicateurs visuels par habitude et par date sur cet appareil.",
    "Méta d'export : date du dernier téléchargement JSON enregistrée localement.",
    "Configuration widget (brouillon) : jeton copié récemment, conservé le temps de la session.",
  ],
};

export const PRIVACY_SYNC_SECTION: PrivacyDataSection = {
  id: "sync",
  title: "Données synchronisées",
  intro:
    "Lorsque tu es connecté, ces données sont enregistrées sur les serveurs Deepna (Supabase) et retrouvées à la connexion sur un autre appareil.",
  bullets: [
    "Compte : email de connexion, nom affiché, déclaration d'identité, avatar, statut d'abonnement.",
    "Habitudes et groupes horaires : création, ordre, archivage, couleurs, rappels par habitude.",
    "Suivi quotidien : journaux de complétion (habit_logs) liés à chaque habitude.",
    "Objectifs et check-ins identité.",
    "Check-ins horaires (humeur et notes du jour).",
    "Équipes motivation : groupes, membres, partages d'habitudes, validations du jour.",
    "Compteurs (arrêt d'une habitude ou addiction) et historique des périodes.",
    "Widgets : préférences d'affichage (widget_prefs) et jetons d'accès API (widget_tokens).",
    "Notifications : rappels quotidiens et par habitude, abonnements push si activés.",
    "Messages de feedback envoyés depuis l'app.",
  ],
};

export const PRIVACY_TEAMS_SECTION: PrivacyDataSection = {
  id: "teams",
  title: "Équipes motivation",
  intro:
    "Rejoindre une équipe est volontaire. Les autres membres d'un même groupe peuvent voir les éléments suivants.",
  bullets: [
    "Ton nom affiché et ton avatar.",
    "Ta progression du jour : pourcentage, nombre d'habitudes faites sur le total, meilleure série.",
    "Ton classement du jour parmi les membres du groupe.",
    "Les habitudes partagées dans le groupe et si tu les as validées aujourd'hui.",
    "Les activités du jour (par ex. journée complétée) avec ton prénom ou pseudo.",
    "Le code d'invitation du groupe pour permettre à d'autres personnes de rejoindre.",
  ],
};

export const PRIVACY_SHARE_SECTION: PrivacyDataSection = {
  id: "public-share",
  title: "Partage public (optionnel)",
  intro:
    "Sur la page Partage, tu peux activer un lien public. Tant que cette option est désactivée, rien n'est visible.",
  bullets: [
    "Lorsque le partage est activé, le lien public affiche ton nom affiché et tes habitudes actives (nom, emoji, série).",
    "Tu peux désactiver le partage à tout moment depuis Partage.",
  ],
};

export const PRIVACY_WIDGETS_SECTION: PrivacyDataSection = {
  id: "widgets",
  title: "Widgets d'écran d'accueil",
  bullets: [
    "Les widgets système (iOS / Android) lisent tes données via l'API /api/widget/snapshot.",
    "Un jeton d'accès est nécessaire : tu le génères dans Paramètres → Widgets et le configures dans l'app native.",
    "Le snapshot peut inclure : progression du jour, prochaine habitude, compteur, mantra — selon ta configuration.",
    "Les actions depuis un widget (valider une habitude, signaler une rechute) passent par des endpoints dédiés authentifiés par ce jeton.",
    "Les préférences de widgets sont stockées côté serveur (widget_prefs). Le jeton peut aussi être mémorisé localement sur l'appareil.",
    "La version web permet de préparer la configuration ; l'installation en widget système nécessite l'app native.",
  ],
};

export const PRIVACY_EXPORT_SECTION: PrivacyDataSection = {
  id: "export",
  title: "Exporter mes données",
  bullets: [
    "L'export JSON (GET /api/export) contient : profil, habitudes avec leurs journaux de suivi, objectifs et check-ins identité.",
    "Il n'inclut pas aujourd'hui : check-ins horaires, équipes, compteurs, préférences widgets ni réglages locaux de l'appareil.",
    "Le fichier est téléchargé sur ton appareil ; la date du dernier export est mémorisée localement.",
  ],
};

export const PRIVACY_DELETE_SECTION: PrivacyDataSection = {
  id: "delete",
  title: "Suppression",
  bullets: [
    "Supprimer toutes mes données efface le contenu applicatif (habitudes, historique, équipes, widgets, etc.) mais conserve ton compte et ta connexion.",
    "Supprimer mon compte supprime définitivement ton compte de connexion via l'API profil — action irréversible.",
    "Les réglages purement locaux de l'appareil peuvent subsister jusqu'à suppression des données du navigateur ou désinstallation de l'app.",
  ],
};

export const PRIVACY_DATA_SECTIONS: PrivacyDataSection[] = [
  PRIVACY_LOCAL_SECTION,
  PRIVACY_SYNC_SECTION,
  PRIVACY_TEAMS_SECTION,
  PRIVACY_SHARE_SECTION,
  PRIVACY_WIDGETS_SECTION,
  PRIVACY_EXPORT_SECTION,
  PRIVACY_DELETE_SECTION,
];

export const PRIVACY_LEGAL_NOTE =
  "Les textes juridiques complets (politique de confidentialité, conditions d'utilisation) restent disponibles sur les pages dédiées.";
