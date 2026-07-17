import { isNativeApp } from "@/lib/capacitor";

/**
 * Restauration des achats in-app (App Store / Play).
 * Abonnements Deepna passent par Stripe — pas d'IAP natif branché pour l'instant.
 */
export function isRestorePurchasesSupported(): boolean {
  void isNativeApp;
  return false;
}

export async function restorePurchases(): Promise<void> {
  throw new Error("Restauration des achats non disponible sur cet appareil.");
}
