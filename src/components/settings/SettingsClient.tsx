"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  SettingsCard,
  SettingsChevron,
  SettingsFootnote,
  SettingsIcon,
  SettingsIosSwitch,
  SettingsRow,
  SettingsSection,
  SettingsValue,
} from "@/components/settings/SettingsIos";
import { SortHabitsModal } from "@/components/today/SortHabitsModal";
import { HabitSortSettingsClient } from "@/components/settings/HabitSortSettingsClient";
import { FeedbackSheet } from "@/components/settings/FeedbackSheet";
import { PageLoadingState } from "@/components/ui/PageLoadingState";
import { glassInputClass } from "@/lib/glass";
import { confirmDestructiveMessage } from "@/lib/confirm-destructive";
import {
  readTeamsDefaultExpanded,
  writeTeamsDefaultExpanded,
} from "@/lib/today-teams-prefs";

const inputClass = glassInputClass;

type ProfileData = {
  subscription_status: string;
};

function soon(setMsg: (m: string) => void, label: string) {
  return () => setMsg(`${label} — bientôt disponible.`);
}

export function SettingsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [billingLoading, setBillingLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [sortModalOpen, setSortModalOpen] = useState(false);
  const sortView = searchParams.get("sort") === "1";
  const [teamsExpanded, setTeamsExpanded] = useState(() => readTeamsDefaultExpanded());
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const profRes = await fetch("/api/profile");
        const prof = (await profRes.json()) as ProfileData & { error?: string };
        if (!profRes.ok) throw new Error(prof.error ?? "Erreur profil");
        setProfile(prof);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Erreur");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const checkoutMsg =
    searchParams.get("checkout") === "success"
      ? "Abonnement activé — merci !"
      : null;
  const displayMsg = msg ?? checkoutMsg;

  async function exportData() {
    setExporting(true);
    setErr(null);
    try {
      const res = await fetch("/api/export");
      if (!res.ok) throw new Error("Export impossible");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `deepna-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMsg("Export téléchargé.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setExporting(false);
    }
  }

  async function checkout() {
    setBillingLoading(true);
    setErr(null);
    try {
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      const j = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !j.url) throw new Error(j.error ?? "Checkout impossible");
      window.location.assign(j.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setBillingLoading(false);
    }
  }

  async function portal() {
    setBillingLoading(true);
    setErr(null);
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const j = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !j.url) throw new Error(j.error ?? "Portail impossible");
      window.location.assign(j.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setBillingLoading(false);
    }
  }

  async function logout() {
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  async function deleteAccount() {
    if (deleteConfirm !== "SUPPRIMER") {
      setErr('Tape « SUPPRIMER » pour confirmer.');
      return;
    }
    setDeleting(true);
    setErr(null);
    try {
      const res = await fetch("/api/profile", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: "SUPPRIMER" }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(j.error ?? "Suppression impossible");
      await createClient().auth.signOut();
      router.push("/");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setDeleting(false);
    }
  }

  if (sortView) {
    return (
      <>
        <HabitSortSettingsClient
          onReorder={() => setSortModalOpen(true)}
        />
        <SortHabitsModal open={sortModalOpen} onClose={() => setSortModalOpen(false)} />
      </>
    );
  }

  if (loading) {
    return (
      <div className="settings-ios-page px-4 pb-28 pt-2">
        <PageLoadingState variant="list" label="Chargement des réglages…" />
      </div>
    );
  }

  const isPro = profile?.subscription_status === "active";

  return (
    <div className="settings-ios-page">
      <SettingsSection title="Équipes">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="🤝" tone="blue" />}
            label="Déplier les équipes sur Aujourd'hui"
            trailing={
              <SettingsIosSwitch
                label="Équipes dépliées par défaut"
                checked={teamsExpanded}
                onChange={(v) => {
                  setTeamsExpanded(v);
                  writeTeamsDefaultExpanded(v);
                }}
              />
            }
          />
        </SettingsCard>
        <SettingsFootnote>
          Par défaut, les cartes équipe sont repliées comme les groupes Matin / Soir
        </SettingsFootnote>
      </SettingsSection>

      <SettingsSection title="Données">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="▦" tone="blue" />}
            label="Groupes"
            trailing={<SettingsChevron />}
            onClick={soon(setMsg, "Groupes")}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🏖️" tone="green" />}
            label="Vacances"
            trailing={<SettingsChevron />}
            onClick={soon(setMsg, "Vacances")}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🏆" tone="yellow" />}
            label="Réalisations"
            trailing={<SettingsChevron />}
            href="/stats"
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📦" tone="pink" />}
            label="Habitudes archivées"
            trailing={<SettingsChevron />}
            onClick={soon(setMsg, "Habitudes archivées")}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Synchronisation et exportation">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="⭐" tone="yellow" />}
            label="Abonnement"
            subtitle={isPro ? "Plan Pro actif" : "Plan gratuit"}
            trailing={
              <>
                <SettingsValue>{isPro ? "Pro" : "Gratuit"}</SettingsValue>
                <SettingsChevron />
              </>
            }
            onClick={() => void (isPro ? portal() : checkout())}
            disabled={billingLoading}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📋" tone="teal" />}
            label="Exporter pour analyse"
            trailing={<SettingsChevron />}
            onClick={() => void exportData()}
            disabled={exporting}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🔄" tone="orange" />}
            label="Nouveau départ"
            trailing={<SettingsChevron />}
            onClick={soon(setMsg, "Nouveau départ")}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🗑️" tone="red" />}
            label="Supprimer toutes les données"
            trailing={<SettingsChevron />}
            onClick={() => {
              setDeleteConfirm("");
              setDeleteModalOpen(true);
            }}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Aide et support">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="💡" tone="yellow" />}
            label="Suggérer une amélioration"
            subtitle="Idées et modifications"
            trailing={<SettingsChevron />}
            onClick={() => setFeedbackOpen(true)}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="⭐" tone="yellow" />}
            label="Avis sur l'App Store"
            trailing={<SettingsChevron />}
            onClick={soon(setMsg, "Avis")}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🎁" tone="pink" />}
            label="Utiliser un code d'offre"
            trailing={<SettingsChevron />}
            onClick={soon(setMsg, "Code d'offre")}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="💬" tone="blue" />}
            label="Obtenir de l'assistance"
            trailing={<SettingsChevron />}
            onClick={soon(setMsg, "Assistance")}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="↗️" tone="green" />}
            label="Partager l'application"
            trailing={<SettingsChevron />}
            onClick={soon(setMsg, "Partage")}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🎙️" tone="purple" />}
            label="Raccourcis"
            trailing={<SettingsChevron />}
            onClick={soon(setMsg, "Raccourcis")}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🔒" tone="gray" />}
            label="Confidentialité"
            trailing={<SettingsChevron />}
            href="/legal/privacy"
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📄" tone="indigo" />}
            label="Conditions d'utilisation"
            trailing={<SettingsChevron />}
            href="/legal/terms"
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🚪" tone="orange" />}
            label="Se déconnecter"
            trailing={<SettingsChevron />}
            onClick={() => void logout()}
          />
        </SettingsCard>
      </SettingsSection>

      <p className="settings-ios-version">Version actuelle : 0.1.0</p>

      {displayMsg ? <p className="px-3 pt-3 text-sm text-emerald-400">{displayMsg}</p> : null}
      {err ? <p className="px-3 pt-1 text-sm text-red-400">{err}</p> : null}

      {deleteModalOpen ? (
        <div className="fixed inset-0 z-[300] flex items-end justify-center bg-black/70 p-4 sm:items-center">
          <div className="glass-sheet-dark w-full max-w-md rounded-2xl p-5">
            <h3 className="text-lg font-semibold text-white">Supprimer le compte ?</h3>
            <p className="mt-2 text-sm text-neutral-400">
              {confirmDestructiveMessage("supprimer", "votre compte")} Cette action efface toutes
              tes données.
            </p>
            <p className="mt-4 text-xs text-neutral-500">
              Tape <strong className="text-white">SUPPRIMER</strong> :
            </p>
            <input
              value={deleteConfirm}
              onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="SUPPRIMER"
              className={`mt-2 ${inputClass}`}
              autoFocus
            />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteModalOpen(false)}
                className="flex-1 rounded-xl border border-white/10 py-2.5 text-sm text-neutral-300"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={deleting || deleteConfirm !== "SUPPRIMER"}
                onClick={() => void deleteAccount()}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-medium text-white disabled:opacity-50"
              >
                {deleting ? "…" : "Supprimer définitivement"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <SortHabitsModal open={sortModalOpen} onClose={() => setSortModalOpen(false)} />
      <FeedbackSheet
        key={feedbackOpen ? "feedback-open" : "feedback-closed"}
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        onSuccess={() => setMsg("Suggestion envoyée — merci !")}
      />
    </div>
  );
}
