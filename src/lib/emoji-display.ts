/**
 * Helpers d'affichage — emoji stocké en base → Material Symbol au rendu.
 */

const LEADING_EMOJI_RE =
  /^(\p{Extended_Pictographic}(?:\uFE0F)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F)?)*)\s+/u;

export function splitLeadingEmoji(text: string): {
  emoji: string | null;
  label: string;
} {
  const match = text.match(LEADING_EMOJI_RE);
  if (!match?.[1]) {
    return { emoji: null, label: text };
  }
  return {
    emoji: match[1],
    label: text.slice(match[0].length).trim(),
  };
}
