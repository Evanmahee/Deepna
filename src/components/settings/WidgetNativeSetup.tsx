"use client";

import { AppLink } from "@/components/ui/AppLink";
import { useState } from "react";
import {
  copyText,
  isNativeApp,
  isWidgetTokenPluginAvailable,
  saveWidgetTokenNative,
} from "@/lib/widget-native-token";

type WidgetNativeSetupProps = {
  hasToken: boolean;
  tokenDraft: string | null;
  onMsg: (msg: string) => void;
  onErr: (err: string) => void;
};

export function WidgetNativeSetup({
  hasToken,
  tokenDraft,
  onMsg,
  onErr,
}: WidgetNativeSetupProps) {
  const native = isNativeApp();
  const [actionState, setActionState] = useState<"idle" | "saved" | "copied">("idle");

  async function persistToken() {
    if (!tokenDraft) {
      onErr(
        "Le token secret n'est affiché qu'une fois. Révoque l'ancien et génère-en un nouveau ci-dessus.",
      );
      return;
    }

    setActionState("idle");
    try {
      const saved = await saveWidgetTokenNative(tokenDraft);
      if (saved) {
        onMsg(
          native
            ? "Token + URL API enregistrés pour les widgets. Retire puis rajoute le widget si besoin."
            : "Token enregistré.",
        );
        setActionState("saved");
        window.setTimeout(() => setActionState("idle"), 2500);
        return;
      }

      if (native) {
        onErr(
          isWidgetTokenPluginAvailable()
            ? "Échec d’écriture App Group. Vérifie App Groups (group.com.deepna.app) puis rebuild dans Xcode."
            : "Plugin WidgetToken non chargé. Stoppe l’app, rebuild dans Xcode (scheme App), puis réessaie.",
        );
        return;
      }

      const copiedOk = await copyText(tokenDraft);
      if (copiedOk) {
        onMsg("Token copié dans le presse-papiers.");
        setActionState("copied");
        window.setTimeout(() => setActionState("idle"), 2500);
        return;
      }

      onErr(
        "Copie bloquée par le navigateur. Sélectionne le token manuellement dans la zone ci-dessus.",
      );
    } catch {
      onErr("Impossible d'enregistrer le token. Réessaie ou copie-le manuellement.");
    }
  }

  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-neutral-200/80 bg-white/95 p-4 shadow-sm">
      <div>
        <h3 className="text-base font-bold text-neutral-900">Suite — App native</h3>
        <p className="mt-1 text-xs leading-relaxed text-neutral-500">
          Les widgets d&apos;écran d&apos;accueil passent par l&apos;app iOS ou Android, pas la
          PWA web.
        </p>
      </div>

      <ol className="flex flex-col gap-2 text-sm text-neutral-700">
        <li className="flex gap-2">
          <span className="font-semibold text-neutral-400">1.</span>
          <span>{hasToken ? "✅ Token généré" : "Génère un token ci-dessus"}</span>
        </li>
        <li className="flex gap-2">
          <span className="font-semibold text-neutral-400">2.</span>
          <span>
            Terminal : <code className="text-xs">npm run dev</code> puis{" "}
            <code className="text-xs">npm run cap:dev:ios</code>
          </span>
        </li>
        <li className="flex gap-2">
          <span className="font-semibold text-neutral-400">3.</span>
          <span>Xcode → Widget Extension « DeepnaWidget »</span>
        </li>
        <li className="flex gap-2">
          <span className="font-semibold text-neutral-400">4.</span>
          <span>Écran d&apos;accueil → + → widget Deepna</span>
        </li>
      </ol>

      <button
        type="button"
        className="w-full rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!tokenDraft}
        onClick={() => void persistToken()}
      >
        {actionState === "saved"
          ? "✓ Enregistré !"
          : actionState === "copied"
            ? "✓ Copié !"
            : native
              ? "Enregistrer le token dans l'app"
              : tokenDraft
                ? "Copier le token pour Xcode"
                : "Token indisponible — regénère-en un"}
      </button>

      {!tokenDraft && hasToken ? (
        <p className="text-xs leading-relaxed text-amber-800">
          Tu as déjà un token actif, mais le secret n&apos;est plus affiché. Révoque-le puis clique
          sur « Générer un token widget » pour en obtenir un nouveau à copier.
        </p>
      ) : null}

      <AppLink
        href="/settings/widgets/guide"
        className="text-center text-sm font-medium text-blue-600"
      >
        Guide détaillé iOS / Android →
      </AppLink>
    </section>
  );
}
