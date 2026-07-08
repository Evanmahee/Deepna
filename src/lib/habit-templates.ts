import type { HabitPillar } from "@/types/today";

export type TemplateCategory = "bonnes" | "sante" | "mauvaises" | "afaire";

export type HabitTemplate = {
  id: string;
  name: string;
  emoji: string;
  category: TemplateCategory;
  section: string;
  habit_type: "good" | "bad" | "neutral";
  tracking_mode?: "boolean" | "measurable" | "duration";
  target_value?: number;
  unit?: string;
  increment_step?: number;
  pillar?: HabitPillar;
  keywords?: string[];
};

export const TEMPLATE_TABS: {
  id: TemplateCategory;
  label: string;
  icon: "sun" | "heart" | "alert" | "check";
}[] = [
  { id: "bonnes", label: "Quotidien", icon: "sun" },
  { id: "sante", label: "Santé", icon: "heart" },
  { id: "mauvaises", label: "Mauvaises", icon: "alert" },
  { id: "afaire", label: "À faire", icon: "check" },
];

/** Onglets du sélecteur de modèles d'habitudes (sans les tâches). */
export const HABIT_TEMPLATE_TABS = TEMPLATE_TABS.filter((tab) => tab.id !== "afaire");

/** Créneaux affichés dans « Suggestions rapides » (écran modèles). */
export const TEMPLATE_QUICK_SLOT_IDS = [
  "matin",
  "reveil",
  "petit-dejeuner",
  "avant-travail",
  "midi",
  "soir",
] as const;

export const HABIT_TEMPLATES: HabitTemplate[] = [
  // Bonnes — Les plus populaires
  { id: "b1", name: "Se coucher tôt", emoji: "🌙", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "sommeil" },
  { id: "b2", name: "Boire de l'eau", emoji: "💧", category: "bonnes", section: "Les plus populaires", habit_type: "good", tracking_mode: "measurable", target_value: 1.5, unit: "L", increment_step: 0.25, pillar: "nutrition" },
  { id: "b3", name: "Manger sain", emoji: "🥗", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "nutrition" },
  { id: "b4", name: "Faire du sport", emoji: "🏃", category: "bonnes", section: "Les plus populaires", habit_type: "good", tracking_mode: "duration", target_value: 30, unit: "minutes", increment_step: 5, pillar: "corps" },
  { id: "b5", name: "Lire", emoji: "📚", category: "bonnes", section: "Les plus populaires", habit_type: "good", tracking_mode: "duration", target_value: 10, unit: "minutes", increment_step: 1, pillar: "mental" },
  { id: "b6", name: "Méditer", emoji: "🧘", category: "bonnes", section: "Les plus populaires", habit_type: "good", tracking_mode: "duration", target_value: 5, unit: "minutes", increment_step: 1, pillar: "mental" },
  { id: "b7", name: "Marcher", emoji: "🚶", category: "bonnes", section: "Les plus populaires", habit_type: "good", tracking_mode: "duration", target_value: 20, unit: "minutes", increment_step: 5, pillar: "corps" },
  { id: "b8", name: "Prendre des vitamines", emoji: "💊", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "nutrition" },
  { id: "b9", name: "S'étirer", emoji: "🤸", category: "bonnes", section: "Les plus populaires", habit_type: "good", tracking_mode: "duration", target_value: 10, unit: "minutes", increment_step: 1, pillar: "corps" },
  { id: "b10", name: "Se lever tôt", emoji: "☀️", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "sommeil" },
  { id: "b11", name: "Se brosser les dents", emoji: "🪥", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "corps" },
  { id: "b12", name: "Prendre une douche", emoji: "🚿", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "corps" },
  { id: "b13", name: "Planifier demain", emoji: "📅", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "productivite" },
  { id: "b14", name: "Faire son lit", emoji: "🛏️", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "productivite" },
  { id: "b15", name: "Journal de gratitude", emoji: "📓", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "mental" },
  { id: "b16", name: "Appeler un proche", emoji: "📞", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "mental" },
  { id: "b17", name: "Limiter les écrans", emoji: "📵", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "mental" },
  { id: "b18", name: "Cuisiner maison", emoji: "🍳", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "nutrition" },
  { id: "b19", name: "Prendre l'air", emoji: "🌳", category: "bonnes", section: "Les plus populaires", habit_type: "good", tracking_mode: "duration", target_value: 15, unit: "minutes", increment_step: 5, pillar: "corps" },
  { id: "b20", name: "Étudier / apprendre", emoji: "🎓", category: "bonnes", section: "Les plus populaires", habit_type: "good", tracking_mode: "duration", target_value: 30, unit: "minutes", increment_step: 5, pillar: "mental" },
  { id: "b21", name: "Écrire", emoji: "✍️", category: "bonnes", section: "Les plus populaires", habit_type: "good", tracking_mode: "duration", target_value: 15, unit: "minutes", increment_step: 5, pillar: "mental" },
  { id: "b22", name: "Ranger 10 minutes", emoji: "🧹", category: "bonnes", section: "Les plus populaires", habit_type: "good", tracking_mode: "duration", target_value: 10, unit: "minutes", increment_step: 5, pillar: "productivite" },
  { id: "b23", name: "Respiration profonde", emoji: "🌬️", category: "bonnes", section: "Les plus populaires", habit_type: "good", tracking_mode: "duration", target_value: 5, unit: "minutes", increment_step: 1, pillar: "mental" },
  { id: "b24", name: "Pas d'écran avant de dormir", emoji: "🌛", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "sommeil" },
  { id: "b25", name: "Petit-déjeuner équilibré", emoji: "🥣", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "nutrition" },
  { id: "b26", name: "Pratiquer un instrument", emoji: "🎸", category: "bonnes", section: "Les plus populaires", habit_type: "good", tracking_mode: "duration", target_value: 20, unit: "minutes", increment_step: 5, pillar: "mental" },
  { id: "b27", name: "Vérifier sa posture", emoji: "🧍", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "corps" },
  { id: "b28", name: "Boire un verre d'eau au réveil", emoji: "🥤", category: "bonnes", section: "Les plus populaires", habit_type: "good", pillar: "nutrition" },

  // Bonnes — Matin
  { id: "b29", name: "Routine du matin", emoji: "🌅", category: "bonnes", section: "Matin", habit_type: "good", pillar: "productivite" },
  { id: "b30", name: "Exposition à la lumière", emoji: "☀️", category: "bonnes", section: "Matin", habit_type: "good", tracking_mode: "duration", target_value: 10, unit: "minutes", increment_step: 5, pillar: "sommeil" },
  { id: "b31", name: "Affirmations positives", emoji: "💬", category: "bonnes", section: "Matin", habit_type: "good", pillar: "mental" },
  { id: "b32", name: "Préparer ses affaires", emoji: "🎒", category: "bonnes", section: "Matin", habit_type: "good", pillar: "productivite" },
  { id: "b33", name: "Petit-déjeuner protéiné", emoji: "🥚", category: "bonnes", section: "Matin", habit_type: "good", pillar: "nutrition" },
  { id: "b34", name: "Douche froide", emoji: "🧊", category: "bonnes", section: "Matin", habit_type: "good", tracking_mode: "duration", target_value: 2, unit: "minutes", increment_step: 1, pillar: "corps" },
  { id: "b35", name: "5 minutes de mobilité", emoji: "🦴", category: "bonnes", section: "Matin", habit_type: "good", tracking_mode: "duration", target_value: 5, unit: "minutes", increment_step: 1, pillar: "corps" },
  { id: "b36", name: "Noter 3 priorités du jour", emoji: "🎯", category: "bonnes", section: "Matin", habit_type: "good", pillar: "productivite" },
  { id: "b37", name: "Éviter le téléphone au réveil", emoji: "📵", category: "bonnes", section: "Matin", habit_type: "good", pillar: "mental", keywords: ["écran", "matin"] },
  { id: "b38", name: "Thé ou infusion", emoji: "🍵", category: "bonnes", section: "Matin", habit_type: "good", pillar: "nutrition" },

  // Bonnes — Soir & détente
  { id: "b39", name: "Routine du soir", emoji: "🌙", category: "bonnes", section: "Soir & détente", habit_type: "good", pillar: "sommeil" },
  { id: "b40", name: "Lire avant de dormir", emoji: "📖", category: "bonnes", section: "Soir & détente", habit_type: "good", tracking_mode: "duration", target_value: 15, unit: "minutes", increment_step: 5, pillar: "mental" },
  { id: "b41", name: "Tisane relaxante", emoji: "🫖", category: "bonnes", section: "Soir & détente", habit_type: "good", pillar: "sommeil" },
  { id: "b42", name: "Éteindre les écrans 1h avant", emoji: "🌛", category: "bonnes", section: "Soir & détente", habit_type: "good", pillar: "sommeil" },
  { id: "b43", name: "Bilan de la journée", emoji: "📝", category: "bonnes", section: "Soir & détente", habit_type: "good", pillar: "mental" },
  { id: "b44", name: "Étirements du soir", emoji: "🧘‍♀️", category: "bonnes", section: "Soir & détente", habit_type: "good", tracking_mode: "duration", target_value: 10, unit: "minutes", increment_step: 1, pillar: "corps" },
  { id: "b45", name: "Préparer la tenue de demain", emoji: "👔", category: "bonnes", section: "Soir & détente", habit_type: "good", pillar: "productivite" },
  { id: "b46", name: "Méditation du soir", emoji: "🕯️", category: "bonnes", section: "Soir & détente", habit_type: "good", tracking_mode: "duration", target_value: 10, unit: "minutes", increment_step: 1, pillar: "mental" },
  { id: "b47", name: "Chambre rangée", emoji: "🛏️", category: "bonnes", section: "Soir & détente", habit_type: "good", pillar: "productivite" },
  { id: "b48", name: "Heure de coucher fixe", emoji: "⏰", category: "bonnes", section: "Soir & détente", habit_type: "good", pillar: "sommeil" },

  // Bonnes — Productivité
  { id: "b49", name: "Deep work", emoji: "🎯", category: "bonnes", section: "Productivité", habit_type: "good", tracking_mode: "duration", target_value: 60, unit: "minutes", increment_step: 15, pillar: "productivite" },
  { id: "b50", name: "Inbox zéro", emoji: "📥", category: "bonnes", section: "Productivité", habit_type: "good", pillar: "productivite", keywords: ["email", "mail"] },
  { id: "b51", name: "Technique Pomodoro", emoji: "🍅", category: "bonnes", section: "Productivité", habit_type: "good", tracking_mode: "measurable", target_value: 4, unit: "sessions", increment_step: 1, pillar: "productivite" },
  { id: "b52", name: "Réviser ses objectifs", emoji: "🗺️", category: "bonnes", section: "Productivité", habit_type: "good", pillar: "productivite" },
  { id: "b53", name: "Bloquer du temps focus", emoji: "🔒", category: "bonnes", section: "Productivité", habit_type: "good", pillar: "productivite" },
  { id: "b54", name: "Fermer les onglets inutiles", emoji: "🗂️", category: "bonnes", section: "Productivité", habit_type: "good", pillar: "productivite" },
  { id: "b55", name: "Préparer la to-do du lendemain", emoji: "✅", category: "bonnes", section: "Productivité", habit_type: "good", pillar: "productivite" },
  { id: "b56", name: "Apprendre une compétence", emoji: "🧠", category: "bonnes", section: "Productivité", habit_type: "good", tracking_mode: "duration", target_value: 20, unit: "minutes", increment_step: 5, pillar: "mental" },
  { id: "b57", name: "Réunion préparée", emoji: "📋", category: "bonnes", section: "Productivité", habit_type: "good", pillar: "productivite" },
  { id: "b58", name: "Pause active", emoji: "⏸️", category: "bonnes", section: "Productivité", habit_type: "good", tracking_mode: "duration", target_value: 5, unit: "minutes", increment_step: 1, pillar: "corps" },

  // Bonnes — Relations & bien-être
  { id: "b59", name: "Compliment sincère", emoji: "💛", category: "bonnes", section: "Relations & bien-être", habit_type: "good", pillar: "mental" },
  { id: "b60", name: "Temps de qualité en famille", emoji: "👨‍👩‍👧", category: "bonnes", section: "Relations & bien-être", habit_type: "good", tracking_mode: "duration", target_value: 30, unit: "minutes", increment_step: 10, pillar: "mental" },
  { id: "b61", name: "Message à un ami", emoji: "💬", category: "bonnes", section: "Relations & bien-être", habit_type: "good", pillar: "mental" },
  { id: "b62", name: "Écoute active", emoji: "👂", category: "bonnes", section: "Relations & bien-être", habit_type: "good", pillar: "mental" },
  { id: "b63", name: "Acte de gentillesse", emoji: "🤝", category: "bonnes", section: "Relations & bien-être", habit_type: "good", pillar: "mental" },
  { id: "b64", name: "Temps sans écran en famille", emoji: "📵", category: "bonnes", section: "Relations & bien-être", habit_type: "good", pillar: "mental" },
  { id: "b65", name: "Prendre des nouvelles", emoji: "📞", category: "bonnes", section: "Relations & bien-être", habit_type: "good", pillar: "mental" },

  // Bonnes — Créativité & loisirs
  { id: "b66", name: "Dessiner", emoji: "🎨", category: "bonnes", section: "Créativité & loisirs", habit_type: "good", tracking_mode: "duration", target_value: 20, unit: "minutes", increment_step: 5, pillar: "mental" },
  { id: "b67", name: "Photographie", emoji: "📷", category: "bonnes", section: "Créativité & loisirs", habit_type: "good", pillar: "mental" },
  { id: "b68", name: "Cuisine créative", emoji: "👨‍🍳", category: "bonnes", section: "Créativité & loisirs", habit_type: "good", pillar: "nutrition" },
  { id: "b69", name: "Jardinage", emoji: "🌱", category: "bonnes", section: "Créativité & loisirs", habit_type: "good", tracking_mode: "duration", target_value: 15, unit: "minutes", increment_step: 5, pillar: "corps" },
  { id: "b70", name: "Jouer d'un instrument", emoji: "🎹", category: "bonnes", section: "Créativité & loisirs", habit_type: "good", tracking_mode: "duration", target_value: 15, unit: "minutes", increment_step: 5, pillar: "mental" },
  { id: "b71", name: "Apprendre une langue", emoji: "🌍", category: "bonnes", section: "Créativité & loisirs", habit_type: "good", tracking_mode: "duration", target_value: 15, unit: "minutes", increment_step: 5, pillar: "mental", keywords: ["duolingo", "anglais"] },
  { id: "b72", name: "Podcast éducatif", emoji: "🎧", category: "bonnes", section: "Créativité & loisirs", habit_type: "good", tracking_mode: "duration", target_value: 20, unit: "minutes", increment_step: 5, pillar: "mental" },
  { id: "b73", name: "Jeux de société", emoji: "🎲", category: "bonnes", section: "Créativité & loisirs", habit_type: "good", pillar: "mental" },

  // Santé — Activité
  { id: "s1", name: "Nombre de pas", emoji: "👣", category: "sante", section: "Activité", habit_type: "good", tracking_mode: "measurable", target_value: 10000, unit: "pas", increment_step: 1000, pillar: "corps" },
  { id: "s2", name: "Courir", emoji: "🏃", category: "sante", section: "Activité", habit_type: "good" },
  { id: "s3", name: "Vélo", emoji: "🚴", category: "sante", section: "Activité", habit_type: "good" },
  { id: "s4", name: "Marche", emoji: "🚶", category: "sante", section: "Activité", habit_type: "good" },
  { id: "s5", name: "Natation", emoji: "🏊", category: "sante", section: "Activité", habit_type: "good" },
  { id: "s6", name: "Randonnée", emoji: "🥾", category: "sante", section: "Activité", habit_type: "good" },
  { id: "s7", name: "Ski", emoji: "⛷️", category: "sante", section: "Activité", habit_type: "good" },
  { id: "s8", name: "Yoga", emoji: "🧘", category: "sante", section: "Activité", habit_type: "good" },
  { id: "s9", name: "Danse", emoji: "💃", category: "sante", section: "Activité", habit_type: "good" },
  { id: "s10", name: "Pilates", emoji: "🤸", category: "sante", section: "Activité", habit_type: "good" },
  { id: "s11", name: "Tennis", emoji: "🎾", category: "sante", section: "Activité", habit_type: "good" },
  { id: "s12", name: "Renforcement traditionnel", emoji: "💪", category: "sante", section: "Activité", habit_type: "good", pillar: "corps" },
  { id: "s13", name: "Musculation", emoji: "🏋️", category: "sante", section: "Activité", habit_type: "good", tracking_mode: "duration", target_value: 45, unit: "minutes", increment_step: 5, pillar: "corps" },
  { id: "s14", name: "Boxe", emoji: "🥊", category: "sante", section: "Activité", habit_type: "good", pillar: "corps" },
  { id: "s15", name: "Escalade", emoji: "🧗", category: "sante", section: "Activité", habit_type: "good", pillar: "corps" },
  { id: "s16", name: "Football", emoji: "⚽", category: "sante", section: "Activité", habit_type: "good", pillar: "corps" },
  { id: "s17", name: "Basketball", emoji: "🏀", category: "sante", section: "Activité", habit_type: "good", pillar: "corps" },
  { id: "s18", name: "Badminton", emoji: "🏸", category: "sante", section: "Activité", habit_type: "good", pillar: "corps" },
  { id: "s19", name: "Golf", emoji: "⛳", category: "sante", section: "Activité", habit_type: "good", pillar: "corps" },
  { id: "s20", name: "Équitation", emoji: "🐴", category: "sante", section: "Activité", habit_type: "good", pillar: "corps" },
  { id: "s21", name: "Aviron", emoji: "🚣", category: "sante", section: "Activité", habit_type: "good", pillar: "corps" },
  { id: "s22", name: "CrossFit", emoji: "🔥", category: "sante", section: "Activité", habit_type: "good", pillar: "corps" },
  { id: "s23", name: "HIIT", emoji: "⚡", category: "sante", section: "Activité", habit_type: "good", tracking_mode: "duration", target_value: 20, unit: "minutes", increment_step: 5, pillar: "corps" },
  { id: "s24", name: "Stretching", emoji: "🤸‍♀️", category: "sante", section: "Activité", habit_type: "good", tracking_mode: "duration", target_value: 10, unit: "minutes", increment_step: 1, pillar: "corps" },
  { id: "s25", name: "Marche rapide", emoji: "🚶‍♂️", category: "sante", section: "Activité", habit_type: "good", tracking_mode: "duration", target_value: 30, unit: "minutes", increment_step: 5, pillar: "corps" },

  // Santé — Nutrition
  { id: "s26", name: "Manger 5 fruits et légumes", emoji: "🥦", category: "sante", section: "Nutrition", habit_type: "good", tracking_mode: "measurable", target_value: 5, unit: "portions", increment_step: 1, pillar: "nutrition" },
  { id: "s27", name: "Boire 2L d'eau", emoji: "💧", category: "sante", section: "Nutrition", habit_type: "good", tracking_mode: "measurable", target_value: 2, unit: "L", increment_step: 0.25, pillar: "nutrition" },
  { id: "s28", name: "Limiter le sucre ajouté", emoji: "🍬", category: "sante", section: "Nutrition", habit_type: "good", pillar: "nutrition" },
  { id: "s29", name: "Repas équilibré", emoji: "🍽️", category: "sante", section: "Nutrition", habit_type: "good", pillar: "nutrition" },
  { id: "s30", name: "Préparer ses lunchs", emoji: "🥡", category: "sante", section: "Nutrition", habit_type: "good", pillar: "nutrition" },
  { id: "s31", name: "Manger des protéines", emoji: "🥩", category: "sante", section: "Nutrition", habit_type: "good", pillar: "nutrition" },
  { id: "s32", name: "Fibres alimentaires", emoji: "🌾", category: "sante", section: "Nutrition", habit_type: "good", pillar: "nutrition" },
  { id: "s33", name: "Oméga-3", emoji: "🐟", category: "sante", section: "Nutrition", habit_type: "good", pillar: "nutrition" },
  { id: "s34", name: "Manger lentement", emoji: "🐢", category: "sante", section: "Nutrition", habit_type: "good", pillar: "nutrition" },
  { id: "s35", name: "Planifier les repas", emoji: "📋", category: "sante", section: "Nutrition", habit_type: "good", pillar: "nutrition" },
  { id: "s36", name: "Collation saine", emoji: "🥜", category: "sante", section: "Nutrition", habit_type: "good", pillar: "nutrition" },
  { id: "s37", name: "Réduire le sel", emoji: "🧂", category: "sante", section: "Nutrition", habit_type: "good", pillar: "nutrition" },

  // Santé — Sommeil & récupération
  { id: "s38", name: "8 heures de sommeil", emoji: "😴", category: "sante", section: "Sommeil & récupération", habit_type: "good", tracking_mode: "measurable", target_value: 8, unit: "heures", increment_step: 0.5, pillar: "sommeil" },
  { id: "s39", name: "Sieste courte", emoji: "💤", category: "sante", section: "Sommeil & récupération", habit_type: "good", tracking_mode: "duration", target_value: 20, unit: "minutes", increment_step: 5, pillar: "sommeil" },
  { id: "s40", name: "Chambre fraîche et sombre", emoji: "🌑", category: "sante", section: "Sommeil & récupération", habit_type: "good", pillar: "sommeil" },
  { id: "s41", name: "Pas d'alcool avant de dormir", emoji: "🍷", category: "sante", section: "Sommeil & récupération", habit_type: "good", pillar: "sommeil" },
  { id: "s42", name: "Récupération active", emoji: "🔄", category: "sante", section: "Sommeil & récupération", habit_type: "good", pillar: "corps" },
  { id: "s43", name: "Foam roller", emoji: "🧴", category: "sante", section: "Sommeil & récupération", habit_type: "good", tracking_mode: "duration", target_value: 10, unit: "minutes", increment_step: 1, pillar: "corps" },
  { id: "s44", name: "Massage ou automassage", emoji: "💆", category: "sante", section: "Sommeil & récupération", habit_type: "good", pillar: "corps" },

  // Santé — Santé mentale
  { id: "s45", name: "Méditation guidée", emoji: "🧘", category: "sante", section: "Santé mentale", habit_type: "good", tracking_mode: "duration", target_value: 10, unit: "minutes", increment_step: 1, pillar: "mental" },
  { id: "s46", name: "Respiration 4-7-8", emoji: "🌬️", category: "sante", section: "Santé mentale", habit_type: "good", tracking_mode: "duration", target_value: 5, unit: "minutes", increment_step: 1, pillar: "mental" },
  { id: "s47", name: "Journal des émotions", emoji: "📔", category: "sante", section: "Santé mentale", habit_type: "good", pillar: "mental" },
  { id: "s48", name: "Temps dans la nature", emoji: "🌲", category: "sante", section: "Santé mentale", habit_type: "good", tracking_mode: "duration", target_value: 20, unit: "minutes", increment_step: 5, pillar: "mental" },
  { id: "s49", name: "Digital detox", emoji: "📵", category: "sante", section: "Santé mentale", habit_type: "good", tracking_mode: "duration", target_value: 1, unit: "heures", increment_step: 0.5, pillar: "mental" },
  { id: "s50", name: "Thérapie ou coaching", emoji: "🗣️", category: "sante", section: "Santé mentale", habit_type: "good", pillar: "mental" },
  { id: "s51", name: "Visualisation positive", emoji: "✨", category: "sante", section: "Santé mentale", habit_type: "good", tracking_mode: "duration", target_value: 5, unit: "minutes", increment_step: 1, pillar: "mental" },
  { id: "s52", name: "Pause mindful", emoji: "🧠", category: "sante", section: "Santé mentale", habit_type: "good", tracking_mode: "duration", target_value: 3, unit: "minutes", increment_step: 1, pillar: "mental" },

  // Santé — Hygiène & prévention
  { id: "s53", name: "Se laver les mains", emoji: "🧼", category: "sante", section: "Hygiène & prévention", habit_type: "good", pillar: "corps" },
  { id: "s54", name: "Protection solaire", emoji: "🧴", category: "sante", section: "Hygiène & prévention", habit_type: "good", pillar: "corps" },
  { id: "s55", name: "Bilan de santé annuel", emoji: "🩺", category: "sante", section: "Hygiène & prévention", habit_type: "good", pillar: "corps" },
  { id: "s56", name: "Dentiste 2× par an", emoji: "🦷", category: "sante", section: "Hygiène & prévention", habit_type: "good", pillar: "corps" },
  { id: "s57", name: "Compléments alimentaires", emoji: "💊", category: "sante", section: "Hygiène & prévention", habit_type: "good", pillar: "nutrition" },
  { id: "s58", name: "Posture au bureau", emoji: "🪑", category: "sante", section: "Hygiène & prévention", habit_type: "good", pillar: "corps" },
  { id: "s59", name: "Limiter le bruit (bouchons)", emoji: "🔇", category: "sante", section: "Hygiène & prévention", habit_type: "good", pillar: "corps" },

  // Mauvaises — Les plus populaires
  { id: "m0a", name: "Scroller sans fin", emoji: "📱", category: "mauvaises", section: "Les plus populaires", habit_type: "bad", keywords: ["tiktok", "instagram", "réseaux"] },
  { id: "m0b", name: "Grignoter le soir", emoji: "🍿", category: "mauvaises", section: "Les plus populaires", habit_type: "bad", keywords: ["snack", "nuit"] },
  { id: "m0c", name: "Rester éveillé trop tard", emoji: "🌙", category: "mauvaises", section: "Les plus populaires", habit_type: "bad", keywords: ["sommeil", "coucher"] },
  { id: "m0d", name: "Reporter au lendemain", emoji: "⏰", category: "mauvaises", section: "Les plus populaires", habit_type: "bad", keywords: ["procrastination", "tâche"] },
  { id: "m0e", name: "Boire trop de café", emoji: "☕", category: "mauvaises", section: "Les plus populaires", habit_type: "bad", keywords: ["caféine"] },
  { id: "m0f", name: "Sauter le petit-déjeuner", emoji: "🥐", category: "mauvaises", section: "Les plus populaires", habit_type: "bad" },

  // Mauvaises — Corps
  { id: "m1", name: "Ne pas grignoter", emoji: "🍪", category: "mauvaises", section: "Corps", habit_type: "bad", keywords: ["snack"] },
  { id: "m2", name: "Manger de la malbouffe", emoji: "🍔", category: "mauvaises", section: "Corps", habit_type: "bad", keywords: ["fast food", "junk"] },
  { id: "m3", name: "Ne pas fumer", emoji: "🚬", category: "mauvaises", section: "Corps", habit_type: "bad", keywords: ["cigarette", "tabac"] },
  { id: "m4", name: "Ne pas boire d'alcool", emoji: "🍺", category: "mauvaises", section: "Corps", habit_type: "bad", keywords: ["bière", "vin"] },
  { id: "m5", name: "Passer moins de temps assis", emoji: "🪑", category: "mauvaises", section: "Corps", habit_type: "bad", keywords: ["sédentaire", "bureau"] },
  { id: "m6", name: "Ne pas manger de sucreries", emoji: "🍬", category: "mauvaises", section: "Corps", habit_type: "bad", keywords: ["sucre", "bonbons"] },
  { id: "m13", name: "Ne pas se ronger les ongles", emoji: "💅", category: "mauvaises", section: "Corps", habit_type: "bad" },
  { id: "m14", name: "Limiter les sodas", emoji: "🥤", category: "mauvaises", section: "Corps", habit_type: "bad", keywords: ["coca", "boisson"] },
  { id: "m15", name: "Moins de nourriture ultra-transformée", emoji: "🍟", category: "mauvaises", section: "Corps", habit_type: "bad" },
  { id: "m16", name: "Ne pas sauter de repas", emoji: "🍽️", category: "mauvaises", section: "Corps", habit_type: "bad" },
  { id: "m17", name: "Réduire la malbouffe du week-end", emoji: "🍕", category: "mauvaises", section: "Corps", habit_type: "bad" },
  { id: "m18", name: "Moins d'énergisantes", emoji: "⚡", category: "mauvaises", section: "Corps", habit_type: "bad", keywords: ["red bull", "monster"] },

  // Mauvaises — Bien-être mental
  { id: "m7", name: "Procrastiner", emoji: "⏰", category: "mauvaises", section: "Bien-être mental", habit_type: "bad" },
  { id: "m8", name: "Me coucher tard", emoji: "🌙", category: "mauvaises", section: "Bien-être mental", habit_type: "bad" },
  { id: "m9", name: "Ne pas jurer", emoji: "🤬", category: "mauvaises", section: "Bien-être mental", habit_type: "bad" },
  { id: "m10", name: "Passer du temps avec des gens toxiques", emoji: "☠️", category: "mauvaises", section: "Bien-être mental", habit_type: "bad" },
  { id: "m19", name: "Ruminations", emoji: "🌀", category: "mauvaises", section: "Bien-être mental", habit_type: "bad", keywords: ["penser", "anxiété"] },
  { id: "m20", name: "Se comparer aux autres", emoji: "👀", category: "mauvaises", section: "Bien-être mental", habit_type: "bad", keywords: ["réseaux", "instagram"] },
  { id: "m21", name: "Dire oui à tout", emoji: "🙃", category: "mauvaises", section: "Bien-être mental", habit_type: "bad" },
  { id: "m22", name: "S'autocritiquer", emoji: "😔", category: "mauvaises", section: "Bien-être mental", habit_type: "bad" },
  { id: "m23", name: "Éviter les conversations difficiles", emoji: "🙈", category: "mauvaises", section: "Bien-être mental", habit_type: "bad" },
  { id: "m24", name: "Doomscrolling le matin", emoji: "📰", category: "mauvaises", section: "Bien-être mental", habit_type: "bad", keywords: ["actu", "news"] },

  // Mauvaises — Productivité
  { id: "m11", name: "Passer trop de temps sur les réseaux sociaux", emoji: "📱", category: "mauvaises", section: "Productivité", habit_type: "bad", keywords: ["tiktok", "instagram"] },
  { id: "m12", name: "Répondre aux messages tard le soir", emoji: "💬", category: "mauvaises", section: "Productivité", habit_type: "bad" },
  { id: "m25", name: "Multitâche permanent", emoji: "🔀", category: "mauvaises", section: "Productivité", habit_type: "bad" },
  { id: "m26", name: "Ouvrir trop d'onglets", emoji: "🗂️", category: "mauvaises", section: "Productivité", habit_type: "bad" },
  { id: "m27", name: "Réunions inutiles", emoji: "👥", category: "mauvaises", section: "Productivité", habit_type: "bad" },
  { id: "m28", name: "Travailler sans pause", emoji: "💻", category: "mauvaises", section: "Productivité", habit_type: "bad" },
  { id: "m29", name: "Checker les mails en continu", emoji: "📧", category: "mauvaises", section: "Productivité", habit_type: "bad" },

  // Mauvaises — Sommeil
  { id: "m30", name: "Snooze répété", emoji: "⏰", category: "mauvaises", section: "Sommeil", habit_type: "bad", keywords: ["réveil"] },
  { id: "m31", name: "Écran au lit", emoji: "📺", category: "mauvaises", section: "Sommeil", habit_type: "bad", keywords: ["téléphone", "netflix"] },
  { id: "m32", name: "Café après 16h", emoji: "☕", category: "mauvaises", section: "Sommeil", habit_type: "bad" },
  { id: "m33", name: "Dormir avec la lumière", emoji: "💡", category: "mauvaises", section: "Sommeil", habit_type: "bad" },

  // Mauvaises — Écrans & digital
  { id: "m34", name: "TikTok avant de dormir", emoji: "📱", category: "mauvaises", section: "Écrans & digital", habit_type: "bad", keywords: ["réseaux", "scroll"] },
  { id: "m35", name: "Jeux vidéo tard le soir", emoji: "🎮", category: "mauvaises", section: "Écrans & digital", habit_type: "bad" },
  { id: "m36", name: "Notifications constantes", emoji: "🔔", category: "mauvaises", section: "Écrans & digital", habit_type: "bad" },
  { id: "m37", name: "YouTube en boucle", emoji: "▶️", category: "mauvaises", section: "Écrans & digital", habit_type: "bad" },
  { id: "m38", name: "Téléphone aux repas", emoji: "📲", category: "mauvaises", section: "Écrans & digital", habit_type: "bad" },
  { id: "m39", name: "Shopping en ligne impulsif", emoji: "🛍️", category: "mauvaises", section: "Écrans & digital", habit_type: "bad" },
  { id: "m40", name: "Paris en ligne", emoji: "🎰", category: "mauvaises", section: "Écrans & digital", habit_type: "bad" },
  { id: "m41", name: "Pornographie", emoji: "🔞", category: "mauvaises", section: "Écrans & digital", habit_type: "bad", keywords: ["sexe", "addiction"] },

  // Mauvaises — Alimentation
  { id: "m42", name: "Manger devant un écran", emoji: "📺", category: "mauvaises", section: "Alimentation", habit_type: "bad" },
  { id: "m43", name: "Commander trop souvent", emoji: "🛵", category: "mauvaises", section: "Alimentation", habit_type: "bad", keywords: ["uber eats", "deliveroo"] },
  { id: "m44", name: "Manger par ennui", emoji: "😑", category: "mauvaises", section: "Alimentation", habit_type: "bad" },
  { id: "m45", name: "Trop de café", emoji: "☕", category: "mauvaises", section: "Alimentation", habit_type: "bad" },
  { id: "m46", name: "Boissons sucrées", emoji: "🧃", category: "mauvaises", section: "Alimentation", habit_type: "bad" },
  { id: "m47", name: "Repas trop copieux le soir", emoji: "🌙", category: "mauvaises", section: "Alimentation", habit_type: "bad" },
  { id: "m48", name: "Chocolat en excès", emoji: "🍫", category: "mauvaises", section: "Alimentation", habit_type: "bad" },
  { id: "m49", name: "Apéros trop fréquents", emoji: "🍻", category: "mauvaises", section: "Alimentation", habit_type: "bad" },

  // Mauvaises — Habitudes corporelles
  { id: "m50", name: "Se ronger les lèvres", emoji: "👄", category: "mauvaises", section: "Habitudes corporelles", habit_type: "bad" },
  { id: "m51", name: "Gratter la peau", emoji: "🤏", category: "mauvaises", section: "Habitudes corporelles", habit_type: "bad" },
  { id: "m52", name: "Se cracker les doigts", emoji: "🫰", category: "mauvaises", section: "Habitudes corporelles", habit_type: "bad" },
  { id: "m53", name: "Posture affaissée", emoji: "🦴", category: "mauvaises", section: "Habitudes corporelles", habit_type: "bad" },
  { id: "m54", name: "Retenir d'aller aux toilettes", emoji: "🚽", category: "mauvaises", section: "Habitudes corporelles", habit_type: "bad" },
  { id: "m55", name: "Mâcher du chewing-gum en excès", emoji: "🫧", category: "mauvaises", section: "Habitudes corporelles", habit_type: "bad" },

  // Mauvaises — Finances & consommation
  { id: "m56", name: "Achats impulsifs", emoji: "💳", category: "mauvaises", section: "Finances & consommation", habit_type: "bad" },
  { id: "m57", name: "Abonnements inutiles", emoji: "📺", category: "mauvaises", section: "Finances & consommation", habit_type: "bad" },
  { id: "m58", name: "Dépenser sans budget", emoji: "💸", category: "mauvaises", section: "Finances & consommation", habit_type: "bad" },
  { id: "m59", name: "Livraison express quotidienne", emoji: "📦", category: "mauvaises", section: "Finances & consommation", habit_type: "bad" },

  // À faire — Les plus populaires
  { id: "t1", name: "Déclarer ses impôts", emoji: "💰", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["impôt", "fiscal", "administration"] },
  { id: "t2", name: "Renouveler le passeport", emoji: "🪪", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["identité", "voyage", "admin"] },
  { id: "t3", name: "Planifier des vacances", emoji: "🏝️", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["voyage", "trip"] },
  { id: "t4", name: "Imprimer des documents", emoji: "🖨️", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["papier", "admin"] },
  { id: "t5", name: "Acheter un cadeau", emoji: "🎁", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["anniversaire", "noël"] },
  { id: "t6", name: "S'inscrire à une salle de sport", emoji: "🏋️", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["sport", "gym"] },
  { id: "t7", name: "Planifier une réunion", emoji: "📅", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["rdv", "call", "travail"] },
  { id: "t8", name: "Établir un budget", emoji: "🧮", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["finances", "argent"] },
  { id: "t9", name: "Mettre à jour le CV", emoji: "📄", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["emploi", "job", "recrutement"] },
  { id: "t10", name: "Planifier demain", emoji: "📋", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["organisation"] },
  { id: "t11", name: "Prendre rendez-vous médecin", emoji: "🩺", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["docteur", "santé", "rdv"] },
  { id: "t12", name: "Payer une facture", emoji: "🧾", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["électricité", "loyer", "abonnement"] },
  { id: "t13", name: "Réserver un train / vol", emoji: "🚆", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["billet", "voyage"] },
  { id: "t14", name: "Ranger le bureau", emoji: "🗃️", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["maison", "ordre"] },
  { id: "t15", name: "Faire les courses", emoji: "🛒", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["supermarché", "courses"] },
  { id: "t16", name: "Répondre aux emails importants", emoji: "📧", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["mail", "travail"] },
  { id: "t17", name: "Préparer un entretien", emoji: "💼", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["emploi", "job"] },
  { id: "t18", name: "Signer un contrat", emoji: "✍️", category: "afaire", section: "Les plus populaires", habit_type: "neutral", keywords: ["admin", "travail"] },

  // À faire — Administratif
  { id: "t20", name: "Déclarer un changement d'adresse", emoji: "🏠", category: "afaire", section: "Administratif", habit_type: "neutral", keywords: ["déménagement", "la poste"] },
  { id: "t21", name: "Renouveler carte d'identité", emoji: "🪪", category: "afaire", section: "Administratif", habit_type: "neutral", keywords: ["cni", "admin"] },
  { id: "t22", name: "Faire la carte vitale", emoji: "💳", category: "afaire", section: "Administratif", habit_type: "neutral", keywords: ["sécu", "santé"] },
  { id: "t23", name: "Ouvrir un compte bancaire", emoji: "🏦", category: "afaire", section: "Administratif", habit_type: "neutral", keywords: ["banque"] },
  { id: "t24", name: "Résilier un abonnement", emoji: "📵", category: "afaire", section: "Administratif", habit_type: "neutral", keywords: ["internet", "téléphone"] },
  { id: "t25", name: "Envoyer un recommandé", emoji: "📮", category: "afaire", section: "Administratif", habit_type: "neutral", keywords: ["courrier", "poste"] },
  { id: "t26", name: "Mettre à jour assurance", emoji: "🛡️", category: "afaire", section: "Administratif", habit_type: "neutral", keywords: ["mutuelle", "habitation"] },

  // À faire — Maison & vie
  { id: "t30", name: "Nettoyer le frigo", emoji: "🧊", category: "afaire", section: "Maison & vie", habit_type: "neutral", keywords: ["ménage", "cuisine"] },
  { id: "t31", name: "Changer les draps", emoji: "🛏️", category: "afaire", section: "Maison & vie", habit_type: "neutral", keywords: ["linge", "maison"] },
  { id: "t32", name: "Sortir les poubelles", emoji: "🗑️", category: "afaire", section: "Maison & vie", habit_type: "neutral", keywords: ["déchets"] },
  { id: "t33", name: "Arroser les plantes", emoji: "🪴", category: "afaire", section: "Maison & vie", habit_type: "neutral", keywords: ["plantes"] },
  { id: "t34", name: "Réparer quelque chose", emoji: "🔧", category: "afaire", section: "Maison & vie", habit_type: "neutral", keywords: ["bricolage"] },
  { id: "t35", name: "Trier le placard", emoji: "👕", category: "afaire", section: "Maison & vie", habit_type: "neutral", keywords: ["vêtements", "ranger"] },
  { id: "t36", name: "Préparer la valise", emoji: "🧳", category: "afaire", section: "Maison & vie", habit_type: "neutral", keywords: ["voyage", "départ"] },

  // À faire — Travail & études
  { id: "t40", name: "Rendre un devoir", emoji: "📚", category: "afaire", section: "Travail & études", habit_type: "neutral", keywords: ["école", "fac", "examen"] },
  { id: "t41", name: "Envoyer un dossier", emoji: "📁", category: "afaire", section: "Travail & études", habit_type: "neutral", keywords: ["travail", "projet"] },
  { id: "t42", name: "Préparer une présentation", emoji: "📊", category: "afaire", section: "Travail & études", habit_type: "neutral", keywords: ["slide", "réunion"] },
  { id: "t43", name: "Relancer un contact pro", emoji: "🤝", category: "afaire", section: "Travail & études", habit_type: "neutral", keywords: ["networking", "linkedin"] },
  { id: "t44", name: "Postuler à une offre", emoji: "📝", category: "afaire", section: "Travail & études", habit_type: "neutral", keywords: ["emploi", "candidature"] },
  { id: "t45", name: "Réviser pour un examen", emoji: "🎓", category: "afaire", section: "Travail & études", habit_type: "neutral", keywords: ["bac", "partiel"] },

  // À faire — Finances
  { id: "t50", name: "Comparer les assurances", emoji: "💶", category: "afaire", section: "Finances", habit_type: "neutral", keywords: ["économie", "budget"] },
  { id: "t51", name: "Faire sa déclaration URSSAF", emoji: "🏛️", category: "afaire", section: "Finances", habit_type: "neutral", keywords: ["freelance", "auto-entrepreneur"] },
  { id: "t52", name: "Rembourser une dette", emoji: "💸", category: "afaire", section: "Finances", habit_type: "neutral", keywords: ["prêt", "argent"] },
  { id: "t53", name: "Mettre de côté", emoji: "🐷", category: "afaire", section: "Finances", habit_type: "neutral", keywords: ["épargne"] },
  { id: "t54", name: "Vérifier son relevé bancaire", emoji: "🏦", category: "afaire", section: "Finances", habit_type: "neutral", keywords: ["compte", "banque"] },
  { id: "t55", name: "Négocier un abonnement", emoji: "📉", category: "afaire", section: "Finances", habit_type: "neutral", keywords: ["internet", "téléphone"] },
  { id: "t56", name: "Déclarer revenus locatifs", emoji: "🏠", category: "afaire", section: "Finances", habit_type: "neutral", keywords: ["impôt", "foncier"] },

  // À faire — Santé & famille
  { id: "t60", name: "Vaccin rappel", emoji: "💉", category: "afaire", section: "Santé & famille", habit_type: "neutral", keywords: ["médecin", "santé"] },
  { id: "t61", name: "RDV dentiste", emoji: "🦷", category: "afaire", section: "Santé & famille", habit_type: "neutral", keywords: ["santé"] },
  { id: "t62", name: "RDV ophtalmo", emoji: "👓", category: "afaire", section: "Santé & famille", habit_type: "neutral", keywords: ["yeux", "lunettes"] },
  { id: "t63", name: "Renouveler ordonnance", emoji: "💊", category: "afaire", section: "Santé & famille", habit_type: "neutral", keywords: ["médicament", "pharmacie"] },
  { id: "t64", name: "Inscrire les enfants à une activité", emoji: "⚽", category: "afaire", section: "Santé & famille", habit_type: "neutral", keywords: ["école", "sport"] },
  { id: "t65", name: "Organiser anniversaire", emoji: "🎂", category: "afaire", section: "Santé & famille", habit_type: "neutral", keywords: ["fête", "famille"] },
  { id: "t66", name: "Appeler un parent", emoji: "👴", category: "afaire", section: "Santé & famille", habit_type: "neutral", keywords: ["famille"] },
  { id: "t67", name: "Planifier visites médicales", emoji: "📅", category: "afaire", section: "Santé & famille", habit_type: "neutral", keywords: ["check-up", "santé"] },

  // À faire — Social & communication
  { id: "t70", name: "Répondre à une invitation", emoji: "💌", category: "afaire", section: "Social & communication", habit_type: "neutral", keywords: ["mariage", "événement"] },
  { id: "t71", name: "Envoyer un message de remerciement", emoji: "🙏", category: "afaire", section: "Social & communication", habit_type: "neutral" },
  { id: "t72", name: "Confirmer un dîner", emoji: "🍽️", category: "afaire", section: "Social & communication", habit_type: "neutral" },
  { id: "t73", name: "Relancer un ami", emoji: "👋", category: "afaire", section: "Social & communication", habit_type: "neutral" },
  { id: "t74", name: "Publier une annonce", emoji: "📢", category: "afaire", section: "Social & communication", habit_type: "neutral", keywords: ["leboncoin", "vente"] },
  { id: "t75", name: "Rédiger un avis en ligne", emoji: "⭐", category: "afaire", section: "Social & communication", habit_type: "neutral" },

  // À faire — Numérique & tech
  { id: "t80", name: "Sauvegarder ses fichiers", emoji: "☁️", category: "afaire", section: "Numérique & tech", habit_type: "neutral", keywords: ["backup", "cloud"] },
  { id: "t81", name: "Mettre à jour son téléphone", emoji: "📱", category: "afaire", section: "Numérique & tech", habit_type: "neutral", keywords: ["ios", "android"] },
  { id: "t82", name: "Changer ses mots de passe", emoji: "🔐", category: "afaire", section: "Numérique & tech", habit_type: "neutral", keywords: ["sécurité"] },
  { id: "t83", name: "Trier ses photos", emoji: "🖼️", category: "afaire", section: "Numérique & tech", habit_type: "neutral" },
  { id: "t84", name: "Désinstaller des apps inutiles", emoji: "🗑️", category: "afaire", section: "Numérique & tech", habit_type: "neutral" },
  { id: "t85", name: "Configurer 2FA", emoji: "🛡️", category: "afaire", section: "Numérique & tech", habit_type: "neutral", keywords: ["sécurité", "authentification"] },
  { id: "t86", name: "Nettoyer sa boîte mail", emoji: "📧", category: "afaire", section: "Numérique & tech", habit_type: "neutral", keywords: ["spam", "inbox"] },

  // À faire — Véhicule & déplacements
  { id: "t90", name: "Contrôle technique", emoji: "🚗", category: "afaire", section: "Véhicule & déplacements", habit_type: "neutral", keywords: ["voiture", "auto"] },
  { id: "t91", name: "Renouveler assurance auto", emoji: "📋", category: "afaire", section: "Véhicule & déplacements", habit_type: "neutral" },
  { id: "t92", name: "Révision voiture", emoji: "🔧", category: "afaire", section: "Véhicule & déplacements", habit_type: "neutral" },
  { id: "t93", name: "Renouveler permis", emoji: "🪪", category: "afaire", section: "Véhicule & déplacements", habit_type: "neutral" },
  { id: "t94", name: "Réserver un parking", emoji: "🅿️", category: "afaire", section: "Véhicule & déplacements", habit_type: "neutral" },
];

export function templatesForCategory(category: TemplateCategory): HabitTemplate[] {
  return HABIT_TEMPLATES.filter((t) => t.category === category);
}

export function searchHabitTemplates(
  templates: HabitTemplate[],
  query: string,
): HabitTemplate[] {
  const q = query.trim().toLowerCase();
  if (!q) return templates;
  const tokens = q.split(/\s+/).filter(Boolean);
  return templates.filter((t) => {
    const haystack = [t.name, t.section, t.emoji, ...(t.keywords ?? [])]
      .join(" ")
      .toLowerCase();
    return tokens.every((tok) => haystack.includes(tok));
  });
}

export function groupTemplatesBySection(
  templates: HabitTemplate[],
): { section: string; items: HabitTemplate[] }[] {
  const map = new Map<string, HabitTemplate[]>();
  for (const t of templates) {
    const arr = map.get(t.section) ?? [];
    arr.push(t);
    map.set(t.section, arr);
  }
  return Array.from(map.entries()).map(([section, items]) => ({ section, items }));
}

const TAB_LABEL_BY_CATEGORY = new Map(
  TEMPLATE_TABS.map((tab) => [tab.id, tab.label] as const),
);

/** Regroupe les résultats de recherche globale par onglet + section. */
export function groupTemplatesByCategorySection(
  templates: HabitTemplate[],
): { section: string; items: HabitTemplate[] }[] {
  const groups = new Map<string, HabitTemplate[]>();
  const categoryRank = new Map(
    TEMPLATE_TABS.map((tab, index) => [tab.id, index] as const),
  );

  for (const template of templates) {
    const tabLabel = TAB_LABEL_BY_CATEGORY.get(template.category) ?? template.category;
    const key = `${tabLabel} · ${template.section}`;
    const arr = groups.get(key) ?? [];
    arr.push(template);
    groups.set(key, arr);
  }

  return Array.from(groups.entries())
    .sort(([a], [b]) => {
      const catA = TEMPLATE_TABS.find((tab) => a.startsWith(`${tab.label} ·`))?.id;
      const catB = TEMPLATE_TABS.find((tab) => b.startsWith(`${tab.label} ·`))?.id;
      const rankA = catA != null ? (categoryRank.get(catA) ?? 99) : 99;
      const rankB = catB != null ? (categoryRank.get(catB) ?? 99) : 99;
      if (rankA !== rankB) return rankA - rankB;
      return a.localeCompare(b, "fr");
    })
    .map(([section, items]) => ({ section, items }));
}

export function findDurationTemplateMatch(habit: {
  name: string;
}): HabitTemplate | null {
  const normalized = habit.name.trim();
  return (
    HABIT_TEMPLATES.find(
      (t) =>
        t.tracking_mode === "duration" &&
        t.name.localeCompare(normalized, "fr", { sensitivity: "accent" }) === 0,
    ) ?? null
  );
}
