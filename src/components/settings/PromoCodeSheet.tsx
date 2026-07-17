"use client";

import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { SheetOverlay } from "@/components/ui/SheetOverlay";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type PromoCodeSheetProps = {
  open: boolean;
  loading?: boolean;
  onClose: () => void;
  onSubmit: (code: string) => void;
};

export function PromoCodeSheet({
  open,
  loading = false,
  onClose,
  onSubmit,
}: PromoCodeSheetProps) {
  useHideBottomNav(open);

  if (!open) return null;

  return (
    <SheetOverlay onClose={onClose} placement="center">
      <AppSheetBody shader={false} className="w-full rounded-2xl p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const code = new FormData(e.currentTarget).get("code");
            if (typeof code === "string" && code.trim()) {
              onSubmit(code.trim());
            }
          }}
        >
          <h3 className="text-lg font-semibold text-white">Code d&apos;offre</h3>
          <p className="mt-2 text-sm text-neutral-400">
            Saisis ton code promotionnel pour l&apos;appliquer à l&apos;abonnement Deepna Pro.
          </p>
          <input
            name="code"
            placeholder="Ex. BIENVENUE20"
            autoFocus
            className="glass-input mt-4 w-full rounded-xl px-3 py-2.5 text-sm text-white"
          />
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-xl border border-white/10 py-2.5 text-sm text-neutral-300"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-medium text-white disabled:opacity-50"
            >
              {loading ? "…" : "Continuer"}
            </button>
          </div>
        </form>
      </AppSheetBody>
    </SheetOverlay>
  );
}
