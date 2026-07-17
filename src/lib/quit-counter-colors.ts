import type { CSSProperties } from "react";
import type { ResolvedColorScheme } from "@/lib/color-scheme-prefs";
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

function parseTintRgb(tint: string): { r: number; g: number; b: number } {
  const [r, g, b] = tint.split(" ").map(Number);
  return { r: r!, g: g!, b: b! };
}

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

function counterVariantTintRgb(counter: {
  category: string;
  template_id?: string | null;
  id?: string;
  is_discrete?: boolean;
}): { r: number; g: number; b: number } {
  const variant = counterColorVariant(counter);
  const tint = COUNTER_TINTS[variant] ?? COUNTER_TINTS.autre;
  return parseTintRgb(tint);
}

/** Anneau icône — dérivé des teintes compteur (COUNTER_TINTS), pas des couleurs Today. */
function counterIconRingPastelStyle(
  counter: {
    category: string;
    template_id?: string | null;
    id?: string;
    is_discrete?: boolean;
  },
  scheme: ResolvedColorScheme = "dark",
): CSSProperties {
  const { r, g, b } = counterVariantTintRgb(counter);
  const light = scheme === "light";
  const base = light
    ? { r: 255, g: 255, b: 255 }
    : { r: 11, g: 13, b: 18 };

  return {
    background: `radial-gradient(circle at 50% 36%, rgba(${r}, ${g}, ${b}, ${light ? 0.48 : 0.38}) 0%, rgba(${r}, ${g}, ${b}, ${light ? 0.22 : 0.18}) 44%, rgba(${base.r}, ${base.g}, ${base.b}, ${light ? 0.38 : 0.68}) 100%)`,
    borderColor: `rgba(${r}, ${g}, ${b}, ${light ? 0.54 : 0.42})`,
    boxShadow: light
      ? `
      0 0 22px rgba(${r}, ${g}, ${b}, 0.36),
      0 0 10px rgba(${r}, ${g}, ${b}, 0.22),
      0 3px 10px rgba(15, 20, 25, 0.05),
      inset 0 1px 0 rgba(255, 255, 255, 0.68)
    `
      : `
      inset 0 1px 0 rgba(255, 255, 255, 0.12),
      0 0 14px rgba(${r}, ${g}, ${b}, 0.2)
    `,
  };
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
      card: "counter-card counter-card--discrete",
      emojiRing: "counter-emoji-ring counter-emoji-ring--discrete",
    };
  }

  const variant = counterColorVariant(counter);
  return {
    card: `counter-card counter-card--${variant}`,
    emojiRing: `counter-emoji-ring counter-emoji-ring--${variant}`,
  };
}

/** Couleur symbole — légèrement teintée par la catégorie en thème clair. */
export function counterIconSymbolColor(
  counter: {
    category: string;
    template_id?: string | null;
    id?: string;
    is_discrete?: boolean;
  },
  scheme: ResolvedColorScheme = "dark",
): string {
  if (scheme === "dark") return "rgba(255, 255, 255, 0.92)";
  const { r, g, b } = counterVariantTintRgb(counter);
  return `color-mix(in srgb, rgb(${r} ${g} ${b}) 42%, #14151a)`;
}

/** Anneau icône — teinte alignée sur la catégorie du compteur. */
export function counterIconRingStyle(
  counter: {
    category: string;
    template_id?: string | null;
    id?: string;
    is_discrete?: boolean;
  },
  scheme: ResolvedColorScheme = "dark",
): CSSProperties {
  return counterIconRingPastelStyle(counter, scheme);
}
