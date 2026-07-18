"use client";

import { useCallback, useEffect, useState } from "react";
import {
  SettingsCard,
  SettingsFootnote,
  SettingsRow,
  SettingsSection,
  SettingsValue,
} from "@/components/settings/SettingsIos";
import { WidgetConfigSheet } from "@/components/settings/WidgetConfigSheet";
import { WidgetNativeSetup } from "@/components/settings/WidgetNativeSetup";
import { WidgetPreviewGallery } from "@/components/settings/WidgetPreviewGallery";
import { PageLoadingState } from "@/components/ui/PageLoadingState";
import { glassInputClass } from "@/lib/glass";
import { WIDGET_MIGRATION_HINT } from "@/lib/widget-migration";
import {
  copyText,
  isNativeApp,
  readWidgetTokenDraft,
  saveWidgetTokenNative,
  syncNativeWidgets,
  writeWidgetTokenDraft,
} from "@/lib/widget-native-token";
import type {
  WidgetSlotKey,
  WidgetSnapshot,
  WidgetSourceKind,
  WidgetTokenRow,
} from "@/types/widgets";

type NewTokenResponse = {
  token: string;
  token_meta: WidgetTokenRow;
  message: string;
  error?: string;
  migration_required?: boolean;
};

const selectClass = `${glassInputClass} w-full rounded-xl px-3 py-2 text-sm`;

export function SettingsWidgetsClient() {
  const [snapshot, setSnapshot] = useState<WidgetSnapshot | null>(null);
  const [tokens, setTokens] = useState<WidgetTokenRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [tokenLoading, setTokenLoading] = useState(false);
  const [prefsLoading, setPrefsLoading] = useState(false);
  const [newToken, setNewToken] = useState<string | null>(() => readWidgetTokenDraft());
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const [platform, setPlatform] = useState<"ios" | "android" | "unknown">("ios");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [migrationRequired, setMigrationRequired] = useState(false);
  const [configSlot, setConfigSlot] = useState<WidgetSlotKey | null>(null);

  const loadData = useCallback(async () => {
    setErr(null);
    try {
      const [snapshotRes, tokensRes] = await Promise.all([
        fetch("/api/widget/snapshot?meta=1"),
        fetch("/api/widget/tokens"),
      ]);
      const snapshotJson = (await snapshotRes.json()) as WidgetSnapshot & {
        error?: string;
      };
      const tokensJson = (await tokensRes.json()) as {
        tokens?: WidgetTokenRow[];
        error?: string;
        migration_required?: boolean;
        hint?: string;
      };

      if (!snapshotRes.ok) {
        throw new Error(snapshotJson.error ?? "Impossible de charger les widgets");
      }

      setSnapshot(snapshotJson);
      setMigrationRequired(
        Boolean(snapshotJson.migration_required || tokensJson.migration_required),
      );

      if (tokensJson.migration_required) {
        setTokens([]);
      } else if (!tokensRes.ok) {
        throw new Error(tokensJson.error ?? "Impossible de charger les tokens");
      } else {
        setTokens(tokensJson.tokens ?? []);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function createToken() {
    setTokenLoading(true);
    setErr(null);
    setNewToken(null);
    try {
      const res = await fetch("/api/widget/tokens", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label:
            platform === "ios"
              ? "Widget iOS"
              : platform === "android"
                ? "Widget Android"
                : "Widget",
          device_platform: platform,
        }),
      });
      const json = (await res.json()) as NewTokenResponse;
      if (!res.ok) throw new Error(json.error ?? "Création impossible");
      setNewToken(json.token);
      writeWidgetTokenDraft(json.token);
      setTokens((prev) => [json.token_meta, ...prev]);
      setCopyState("idle");
      setMigrationRequired(false);

      if (isNativeApp()) {
        const saved = await saveWidgetTokenNative(json.token);
        setMsg(
          saved
            ? "Token généré et enregistré pour les widgets (App Group)."
            : json.message,
        );
        if (!saved) {
          setErr(
            "Token créé, mais pas encore dans l’App Group. Rebuild Xcode puis appuie sur « Enregistrer le token dans l'app ».",
          );
        }
      } else {
        setMsg(json.message);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setTokenLoading(false);
    }
  }

  async function revokeToken(id: string) {
    setErr(null);
    try {
      const res = await fetch(`/api/widget/tokens/${id}`, { method: "DELETE" });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Révocation impossible");
      setTokens((prev) => prev.filter((t) => t.id !== id));
      setMsg("Token révoqué.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    }
  }

  async function saveSlotConfig(payload: {
    slot: WidgetSlotKey;
    source_kind: WidgetSourceKind;
    source_id: string | null;
  }) {
    setPrefsLoading(true);
    setErr(null);
    try {
      const res = await fetch("/api/widget/prefs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as WidgetSnapshot["prefs"] & {
        error?: string;
        migration_required?: boolean;
      };
      if (!res.ok) throw new Error(json.error ?? "Mise à jour impossible");

      const snapshotRes = await fetch("/api/widget/snapshot?meta=1");
      const snapshotJson = (await snapshotRes.json()) as WidgetSnapshot;
      if (snapshotRes.ok) setSnapshot(snapshotJson);

      setConfigSlot(null);
      setMsg("Widget configuré.");
      setMigrationRequired(false);
      void syncNativeWidgets(0);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setPrefsLoading(false);
    }
  }

  async function copyTokenDraft() {
    if (!newToken) {
      setErr(
        "Token introuvable. Révoque l'ancien token puis génère-en un nouveau pour l'afficher à nouveau.",
      );
      return;
    }
    setErr(null);
    const ok = await copyText(newToken);
    if (ok) {
      setCopyState("copied");
      setMsg("Token copié dans le presse-papiers.");
      window.setTimeout(() => setCopyState("idle"), 2500);
    } else {
      setCopyState("error");
      setErr("Copie impossible — sélectionne le token dans la zone grise et copie-le à la main (⌘C).");
    }
  }

  if (loading) {
    return <PageLoadingState label="Chargement des widgets…" />;
  }

  const meta = snapshot?.meta ?? {
    habit_options: [],
    group_options: [],
    counter_options: [],
    team_share_options: [],
  };

  return (
    <div className="settings-ios-page flex flex-col gap-4 pb-28">
      {migrationRequired ? (
        <p className="settings-ios-banner settings-ios-banner--warning" role="status">
          Migration base de données requise pour sauvegarder les tokens et la configuration.
          <code>{WIDGET_MIGRATION_HINT}</code>
        </p>
      ) : null}

      {msg ? (
        <p className="settings-ios-banner settings-ios-banner--success" role="status">
          {msg}
        </p>
      ) : null}
      {err ? (
        <p className="settings-ios-banner settings-ios-banner--error" role="alert">
          {err}
        </p>
      ) : null}

      <div className="rounded-2xl border border-neutral-200/80 bg-white/95 px-4 py-3 shadow-sm">
        <p className="text-sm leading-relaxed text-neutral-600">
          Chaque carte ci-dessous = un widget pour ton écran d&apos;accueil. Touche une taille
          (Petit, Moyen, Grand) pour choisir quelle habitude, groupe ou compteur afficher.
        </p>
      </div>

      <SettingsSection title="Tes widgets">
        {snapshot ? (
          <WidgetPreviewGallery
            snapshot={snapshot}
            onConfigure={(slot) => setConfigSlot(slot)}
          />
        ) : null}
      </SettingsSection>

      <SettingsSection title="Accès API (app native)">
        <SettingsCard>
          <div className="space-y-3 px-4 py-3">
            <label className="block">
              <span className="mb-1 block text-sm font-medium">Plateforme</span>
              <select
                className={selectClass}
                value={platform}
                onChange={(e) =>
                  setPlatform(e.target.value as "ios" | "android" | "unknown")
                }
              >
                <option value="ios">iOS (WidgetKit)</option>
                <option value="android">Android (Glance)</option>
                <option value="unknown">Autre</option>
              </select>
            </label>

            <button
              type="button"
              className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
              disabled={tokenLoading || migrationRequired}
              onClick={() => void createToken()}
            >
              {tokenLoading ? "Génération…" : "Générer un token widget"}
            </button>

            {newToken ? (
              <div>
                <p className="mb-1 text-xs font-medium text-neutral-500">
                  Token à copier maintenant (conservé le temps de cette session)
                </p>
                <p className="widget-token-box break-all font-mono text-xs">{newToken}</p>
                <button
                  type="button"
                  className="mt-2 w-full rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-800"
                  onClick={() => void copyTokenDraft()}
                >
                  {copyState === "copied" ? "✓ Copié !" : "Copier le token"}
                </button>
              </div>
            ) : null}
          </div>
        </SettingsCard>

        {tokens.length > 0 ? (
          <SettingsCard>
            {tokens.map((token) => (
              <SettingsRow
                key={token.id}
                icon={
                  <SettingsValue>{token.device_platform === "ios" ? "📱" : "🤖"}</SettingsValue>
                }
                label={token.label}
                subtitle={
                  token.last_used_at
                    ? `Dernière utilisation : ${new Date(token.last_used_at).toLocaleDateString("fr-FR")}`
                    : "Jamais utilisé"
                }
                trailing={
                  <button
                    type="button"
                    className="text-xs font-medium text-red-600"
                    onClick={() => void revokeToken(token.id)}
                  >
                    Révoquer
                  </button>
                }
              />
            ))}
          </SettingsCard>
        ) : null}
      </SettingsSection>

      <WidgetNativeSetup
        hasToken={tokens.length > 0 || Boolean(newToken)}
        tokenDraft={newToken}
        onMsg={setMsg}
        onErr={setErr}
      />

      <SettingsSection title="Installation native">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsValue>📖</SettingsValue>}
            label="Guide widgets natifs"
            subtitle="WidgetKit (iOS) et Glance (Android)"
            href="/settings/widgets/guide"
          />
        </SettingsCard>
      </SettingsSection>

      <WidgetConfigSheet
        open={Boolean(configSlot)}
        slot={configSlot}
        preview={configSlot && snapshot?.slots ? snapshot.slots[configSlot] ?? null : null}
        meta={meta}
        saving={prefsLoading}
        onClose={() => setConfigSlot(null)}
        onSave={(payload) => void saveSlotConfig(payload)}
      />
    </div>
  );
}
