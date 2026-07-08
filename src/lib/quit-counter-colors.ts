import type { CSSProperties } from "react";
import {
  getQuitCounterTemplate,
  type QuitCounterCategory,
} from "@/lib/quit-counter-templates";

const CATEGORIES: QuitCounterCategory[] = [
  "tabac",
  "alcool",
  "substances",
  "jeux",
  "ecrans",
  "nourriture",
  "sexualite",
  "comportements",
  "autre",
];

export function resolveQuitCounterCategory(counter: {
  category: string;
  template_id?: string | null;
}): QuitCounterCategory {
  if (CATEGORIES.includes(counter.category as QuitCounterCategory)) {
    return counter.category as QuitCounterCategory;
  }
  if (counter.template_id) {
    const template = getQuitCounterTemplate(counter.template_id);
    if (template) return template.category;
  }
  return "autre";
}

function colorVariantKey(category: QuitCounterCategory, seed: string): string {
  const altCategories: QuitCounterCategory[] = [
    "tabac",
    "alcool",
    "ecrans",
    "nourriture",
    "comportements",
    "jeux",
  ];
  if (!altCategories.includes(category)) return category;
  const hash = seed.split("").reduce((n, c) => n + c.charCodeAt(0), 0);
  return hash % 2 === 0 ? category : `${category}-alt`;
}

const COUNTER_TINTS: Record<string, string> = {
  tabac: "168 148 120",
  "tabac-alt": "130 152 162",
  alcool: "176 98 112",
  "alcool-alt": "156 108 128",
  substances: "88 154 118",
  jeux: "142 118 186",
  "jeux-alt": "118 128 186",
  ecrans: "92 132 178",
  "ecrans-alt": "108 118 188",
  nourriture: "118 172 128",
  "nourriture-alt": "148 162 108",
  sexualite: "158 118 168",
  comportements: "108 128 168",
  "comportements-alt": "128 148 148",
  autre: "120 128 148",
  discrete: "120 128 148",
};

export function counterColorVariant(counter: {
  category: string;
  template_id?: string | null;
  id?: string;
  is_discrete?: boolean;
}): string {
  if (counter.is_discrete) return "discrete";
  const category = resolveQuitCounterCategory(counter);
  return colorVariantKey(category, counter.template_id ?? counter.id ?? category);
}

export function counterAccentRgb(counter: {
  category: string;
  template_id?: string | null;
  id?: string;
  is_discrete?: boolean;
}): string {
  const variant = counterColorVariant(counter);
  const tint = COUNTER_TINTS[variant] ?? COUNTER_TINTS.autre;
  return `rgb(${tint})`;
}

export function counterAccentTint(
  counter: {
    category: string;
    template_id?: string | null;
    id?: string;
    is_discrete?: boolean;
  },
  alpha: number,
): string {
  const variant = counterColorVariant(counter);
  const tint = COUNTER_TINTS[variant] ?? COUNTER_TINTS.autre;
  return `rgb(${tint} / ${alpha})`;
}

export function counterSheetStyle(counter: {
  category: string;
  template_id?: string | null;
  id?: string;
  is_discrete?: boolean;
}): CSSProperties {
  const variant = counterColorVariant(counter);
  const tint = COUNTER_TINTS[variant] ?? COUNTER_TINTS.autre;
  return {
    "--counter-sheet-tint": tint,
    "--habit-accent": `rgb(${tint})`,
  } as CSSProperties;
}

export function counterColorClasses(counter: {
  category: string;
  template_id?: string | null;
  id?: string;
  is_discrete?: boolean;
}): { card: string; emojiRing: string } {
  if (counter.is_discrete) {
    return {
      card: "habit-card counter-card counter-card--discrete",
      emojiRing: "counter-emoji-ring counter-emoji-ring--discrete",
    };
  }

  const variant = counterColorVariant(counter);
  return {
    card: `habit-card counter-card counter-card--${variant}`,
    emojiRing: `counter-emoji-ring counter-emoji-ring--${variant}`,
  };
}
