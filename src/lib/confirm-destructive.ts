export type DestructiveVerb = "supprimer" | "quitter" | "retirer";

export function confirmDestructiveMessage(
  verb: DestructiveVerb,
  target: string,
): string {
  return `Cette action est définitive. Êtes-vous sûr de vouloir ${verb} ${target} ?`;
}

export function confirmDestructiveAction(
  verb: DestructiveVerb,
  target: string,
): boolean {
  if (typeof window === "undefined") return false;
  return window.confirm(confirmDestructiveMessage(verb, target));
}
