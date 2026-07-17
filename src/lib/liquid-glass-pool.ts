/** Limite globale de canvas WebGL actifs sur la page Today. */
export const MAX_ACTIVE_LIQUID_GLASS = 8;

/** WebGL réservé aux N premières cartes habit (index 0-based). */
export const MAX_HABIT_WEBGL_PRIORITY = 6;

let activeLiquidGlass = 0;

export function tryAcquireLiquidGlass(): boolean {
  if (activeLiquidGlass >= MAX_ACTIVE_LIQUID_GLASS) return false;
  activeLiquidGlass += 1;
  return true;
}

export function releaseLiquidGlass(): void {
  activeLiquidGlass = Math.max(0, activeLiquidGlass - 1);
}
