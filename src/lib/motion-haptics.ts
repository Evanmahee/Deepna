import {
  confirm,
  error,
  guidance,
  micro,
  success,
  triggerHaptic,
  warning,
  type HapticPattern,
} from "@/lib/haptics";

/** Niveaux sémantiques du système de mouvement Deepna. */
export type MotionHapticLevel =
  | "selection"
  | "light"
  | "medium"
  | "success"
  | "warning"
  | "error";

const MOTION_HAPTIC_MAP: Record<MotionHapticLevel, HapticPattern> = {
  selection: guidance,
  light: micro,
  medium: confirm,
  success,
  warning,
  error,
};

/**
 * Déclenche un retour haptique contextuel.
 * - selection : onglet, chip, segmented, jour calendrier
 * - light : toggle, bouton secondaire, accordéon
 * - medium : création, archivage, changement important
 * - success : validation, objectif, sauvegarde
 * - warning : action sensible, rechute
 * - error : validation échouée, API en erreur
 */
export function triggerMotionHaptic(
  level: MotionHapticLevel,
  options?: { key?: string; debounceMs?: number },
): boolean {
  return triggerHaptic(MOTION_HAPTIC_MAP[level], options);
}
