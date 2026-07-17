"use client";

import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { SheetOverlay } from "@/components/ui/SheetOverlay";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type AppIconHelpSheetProps = {
  open: boolean;
  onClose: () => void;
};

export function AppIconHelpSheet({ open, onClose }: AppIconHelpSheetProps) {
  useHideBottomNav(open);

  if (!open) return null;

  return (
    <SheetOverlay onClose={onClose} placement="center">
      <AppSheetBody shader={false} className="w-full rounded-2xl p-5">
        <h3 className="text-lg font-semibold text-white">
          Ajouter Deepna à l&apos;écran d&apos;accueil
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-neutral-400">
          Crée un raccourci Safari vers Deepna — ce n&apos;est pas un changement d&apos;icône
          native comme sur une app App Store.
        </p>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm text-neutral-300">
          <li>Ouvre Deepna dans Safari.</li>
          <li>Appuie sur Partager puis « Sur l&apos;écran d&apos;accueil ».</li>
          <li>Confirme le nom « Deepna ».</li>
        </ol>
        <p className="mt-4 text-xs text-neutral-500">
          Le choix d&apos;icônes alternatives (apps natives) n&apos;est pas disponible en PWA.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-xl bg-primary py-2.5 text-sm font-medium text-white"
        >
          Compris
        </button>
      </AppSheetBody>
    </SheetOverlay>
  );
}
