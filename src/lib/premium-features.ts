export type PremiumPlanFeature = {
  id: string;
  label: string;
  free: boolean | "partial";
  pro: boolean;
};

export const PREMIUM_FEATURES: PremiumPlanFeature[] = [
  {
    id: "habits",
    label: "Suivi d'habitudes & tâches",
    free: true,
    pro: true,
  },
  {
    id: "stats-basic",
    label: "Statistiques essentielles",
    free: true,
    pro: true,
  },
  {
    id: "teams",
    label: "Équipes de motivation",
    free: true,
    pro: true,
  },
  {
    id: "stats-advanced",
    label: "Statistiques avancées & historique long",
    free: false,
    pro: true,
  },
  {
    id: "unlimited",
    label: "Habitudes & objectifs illimités",
    free: "partial",
    pro: true,
  },
  {
    id: "appearance",
    label: "Thèmes & personnalisation avancée",
    free: false,
    pro: true,
  },
  {
    id: "export",
    label: "Export complet des données",
    free: "partial",
    pro: true,
  },
  {
    id: "support",
    label: "Support prioritaire",
    free: false,
    pro: true,
  },
];

export const PREMIUM_FAQ = [
  {
    q: "Puis-je annuler à tout moment ?",
    a: "Oui. Tu gères ton abonnement depuis Deepna ou le portail Stripe — sans engagement de durée.",
  },
  {
    q: "Que se passe-t-il si j'annule ?",
    a: "Tu conserves l'accès Pro jusqu'à la fin de la période payée, puis tu repasses sur le plan gratuit.",
  },
  {
    q: "J'ai déjà un code promo ?",
    a: "Utilise « J'ai un code d'offre » sur cette page ou dans Réglages → Abonnement.",
  },
] as const;

export function premiumPriceLabel(): string {
  return process.env.NEXT_PUBLIC_PREMIUM_PRICE_LABEL?.trim() || "4,99 € / mois";
}

/** Avantages Pro mis en avant dans Réglages (hors fonctionnalités déjà pleinement gratuites). */
export const SUBSCRIPTION_PRO_HIGHLIGHTS = PREMIUM_FEATURES.filter(
  (feature) => feature.pro && feature.free !== true,
);

export function subscriptionPlanInfo(status: string | null | undefined): {
  isPro: boolean;
  planName: string;
  statusLabel: string;
} {
  const isPro = status === "active";
  return {
    isPro,
    planName: isPro ? "Deepna Pro" : "Plan gratuit",
    statusLabel: isPro ? "Actif" : "Gratuit",
  };
}
