"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { hardNavigate } from "@/lib/auth-session";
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
import { SettingsVacationSheet } from "@/components/settings/SettingsVacationSheet";
import { PromoCodeSheet } from "@/components/settings/PromoCodeSheet";
import { FreshStartSheet } from "@/components/settings/FreshStartSheet";
import { DataExportSheet } from "@/components/settings/DataExportSheet";
import { DeleteAccountSheet } from "@/components/settings/DeleteAccountSheet";
import { DeleteAllDataSheet } from "@/components/settings/DeleteAllDataSheet";
import { SettingsSearch } from "@/components/settings/SettingsSearch";
import {
  SettingsSubscriptionCard,
  SubscriptionCheckoutSuccess,
} from "@/components/settings/SettingsSubscriptionCard";
import { PageLoadingState } from "@/components/ui/PageLoadingState";
import { TodayTeamsSettingsClient, todayTeamsPrefsSummary } from "@/components/settings/TodayTeamsSettingsClient";
import { readTodayTeamsPrefs, TEAMS_PREF_EVENT } from "@/lib/today-teams-prefs";
import { openAppStoreReview, shareDeepnaApp } from "@/lib/app-share";
import { openStripePortal, startStripeCheckout } from "@/lib/stripe-client";
import {
  readVacationModeEnabled,
  writeVacationModeEnabled,
} from "@/lib/vacation-mode-prefs";
import {
  isSettingsFromProfile,
  profileHrefWithAccount,
  settingsHref,
} from "@/lib/profile-settings-nav";
import type { SettingsActionId } from "@/lib/settings-registry";
import {
  formatLastExportLabel,
  readLastExportAt,
} from "@/lib/data-export";

type ProfileData = {
  subscription_status: string;
};

function settingsPathWithoutCheckout(searchParams: URLSearchParams): string {
  const params = new URLSearchParams(searchParams.toString());
  params.delete("checkout");
  const query = params.toString();
  return query ? `/settings?${query}` : "/settings";
}

export function SettingsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [billingLoading, setBillingLoading] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [deleteAllDataOpen, setDeleteAllDataOpen] = useState(false);
  const [lastExportSubtitle, setLastExportSubtitle] = useState(() => {
    const label = formatLastExportLabel(readLastExportAt());
    return label ? `Dernier export : ${label}` : "Télécharger une copie JSON de tes données";
  });
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [sortModalOpen, setSortModalOpen] = useState(false);
  const sortView = searchParams.get("sort") === "1";
  const teamsView = searchParams.get("teams") === "1";
  const fromProfile = isSettingsFromProfile(searchParams.get("from"));
  const [vacationOpen, setVacationOpen] = useState(false);
  const [vacationEnabled, setVacationEnabled] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [freshStartOpen, setFreshStartOpen] = useState(false);
  const [teamsSummary, setTeamsSummary] = useState(() =>
    todayTeamsPrefsSummary(readTodayTeamsPrefs()),
  );
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);
  const checkoutHandledRef = useRef(false);

  const loadProfile = useCallback(async () => {
    const profRes = await fetch("/api/profile");
    const prof = (await profRes.json()) as ProfileData & { error?: string };
    if (!profRes.ok) throw new Error(prof.error ?? "Erreur profil");
    setProfile(prof);
    return prof;
  }, []);

  useEffect(() => {
    const refreshTeamsSummary = () => {
      setTeamsSummary(todayTeamsPrefsSummary(readTodayTeamsPrefs()));
    };
    refreshTeamsSummary();
    window.addEventListener(TEAMS_PREF_EVENT, refreshTeamsSummary);
    return () => window.removeEventListener(TEAMS_PREF_EVENT, refreshTeamsSummary);
  }, []);

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    requestAnimationFrame(() => {
      document.getElementById(hash)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, []);

  useEffect(() => {
    setVacationEnabled(readVacationModeEnabled());
  }, [vacationOpen]);

  useEffect(() => {
    void (async () => {
      try {
        await loadProfile();
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Erreur");
      } finally {
        setLoading(false);
      }
    })();
  }, [loadProfile]);

  useEffect(() => {
    if (searchParams.get("checkout") !== "success") return;
    if (checkoutHandledRef.current) return;
    checkoutHandledRef.current = true;

    setCheckoutSuccess(true);
    router.replace(settingsPathWithoutCheckout(searchParams), { scroll: false });

    void (async () => {
      try {
        await loadProfile();
      } catch {
        /* le bandeau s'affiche quand même — le webhook peut mettre quelques secondes */
      }
      window.setTimeout(() => {
        void loadProfile().catch(() => {});
      }, 2500);
    })();
  }, [loadProfile, router, searchParams]);

  async function checkout(promotionCode?: string) {
    setBillingLoading(true);
    setErr(null);
    try {
      const url = await startStripeCheckout(promotionCode);
      window.location.assign(url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setBillingLoading(false);
    }
  }

  async function portal() {
    setBillingLoading(true);
    setErr(null);
    try {
      const url = await openStripePortal();
      window.location.assign(url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setBillingLoading(false);
    }
  }

  async function logout() {
    await createClient().auth.signOut();
    hardNavigate("/login");
  }

  if (sortView) {
    return (
      <>
        <HabitSortSettingsClient onReorder={() => setSortModalOpen(true)} />
        <SortHabitsModal open={sortModalOpen} onClose={() => setSortModalOpen(false)} />
      </>
    );
  }

  if (teamsView) {
    return <TodayTeamsSettingsClient />;
  }

  if (loading) {
    return (
      <div className="settings-ios-page px-4 pb-28 pt-2">
        <PageLoadingState variant="list" label="Chargement des réglages…" />
      </div>
    );
  }


  const sortHref = settingsHref({ sort: true, fromProfile });
  const teamsHref = settingsHref({ teams: true, fromProfile });
  const widgetsHref = fromProfile ? "/settings/widgets?from=profile" : "/settings/widgets";
  const shortcutsHref = fromProfile ? "/settings/shortcuts?from=profile" : "/settings/shortcuts";
  const archivedHref = fromProfile ? "/settings/archived?from=profile" : "/settings/archived";
  const privacyHref = fromProfile ? "/settings/privacy?from=profile" : "/settings/privacy?from=settings";

  function handleSearchAction(action: SettingsActionId) {
    switch (action) {
      case "export":
        setExportOpen(true);
        break;
      case "delete-all-data":
        setDeleteAllDataOpen(true);
        break;
      case "fresh-start":
        setFreshStartOpen(true);
        break;
      case "delete-account":
        setDeleteModalOpen(true);
        break;
      case "logout":
        void logout();
        break;
      case "feedback":
        setFeedbackOpen(true);
        break;
      case "rate-app":
        if (!openAppStoreReview()) {
          setMsg(
            "Lien App Store non configuré — envoie-nous ton avis via « Suggérer une amélioration ».",
          );
        }
        break;
      case "share-app":
        void (async () => {
          const result = await shareDeepnaApp();
          if (result === "shared") setMsg("Lien partagé.");
          else if (result === "copied") setMsg("Lien copié dans le presse-papiers.");
          else setErr("Partage indisponible sur cet appareil.");
        })();
        break;
      case "promo-code":
        setPromoOpen(true);
        break;
      case "vacation":
        setVacationOpen(true);
        break;
      default:
        break;
    }
  }

  return (
    <div className="settings-ios-page">
      <SettingsSearch fromProfile={fromProfile} onAction={handleSearchAction} />
      <SettingsSection title="Compte">
        {checkoutSuccess ? (
          <SubscriptionCheckoutSuccess onDismiss={() => setCheckoutSuccess(false)} />
        ) : null}
        <SettingsSubscriptionCard
          subscriptionStatus={profile?.subscription_status ?? "free"}
          loading={billingLoading}
          onSubscribe={() => void checkout()}
          onManage={() => void portal()}
          onPromoCode={() => setPromoOpen(true)}
        />
        <div className="mt-3">
          <SettingsCard>
            <SettingsRow
              icon={<SettingsIcon emoji="👤" tone="blue" />}
              label="Profil et adresse email"
              trailing={<SettingsChevron />}
              href={profileHrefWithAccount()}
            />
            <SettingsRow
              icon={<SettingsIcon emoji="🚪" tone="orange" />}
              label="Se déconnecter"
              trailing={<SettingsChevron />}
              onClick={() => void logout()}
            />
          </SettingsCard>
        </div>
      </SettingsSection>

      <SettingsSection title="Organisation" id="settings-section-organisation">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="↕️" tone="green" />}
            label="Tri et affichage"
            subtitle="Ordre, visibilité et groupes sur Aujourd'hui"
            trailing={<SettingsChevron />}
            href={sortHref}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🤝" tone="blue" />}
            label="Équipes sur Aujourd'hui"
            subtitle="Section, ouverture et classement sur Aujourd'hui"
            trailing={
              <>
                <SettingsValue>{teamsSummary}</SettingsValue>
                <SettingsChevron />
              </>
            }
            href={teamsHref}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🏖️" tone="green" />}
            label="Mode vacances"
            subtitle={vacationEnabled ? "Mode vacances actif" : "Désactivé"}
            trailing={
              <>
                <SettingsValue>{vacationEnabled ? "Actif" : "Off"}</SettingsValue>
                <SettingsChevron />
              </>
            }
            onClick={() => setVacationOpen(true)}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📦" tone="pink" />}
            label="Habitudes archivées"
            trailing={<SettingsChevron />}
            href={archivedHref}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🏆" tone="yellow" />}
            label="Statistiques et réalisations"
            trailing={<SettingsChevron />}
            href="/stats"
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Intégrations">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="📲" tone="teal" />}
            label="Widgets d'écran d'accueil"
            subtitle="Suivre ta progression depuis l'écran d'accueil"
            trailing={<SettingsChevron />}
            href={widgetsHref}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🎙️" tone="purple" />}
            label="Raccourcis et actions rapides"
            trailing={<SettingsChevron />}
            href={shortcutsHref}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🗓️" tone="gray" />}
            label="Calendrier"
            subtitle="Demander cette intégration"
            trailing={
              <>
                <SettingsValue>Bientôt disponible</SettingsValue>
                <SettingsChevron />
              </>
            }
            href={
              fromProfile
                ? "/settings/experience/notifications?from=profile#settings-section-journee"
                : "/settings/experience/notifications#settings-section-journee"
            }
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Données et confidentialité">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="🛡️" tone="blue" />}
            label="Confidentialité et données"
            subtitle="Stockage local, synchronisation, équipes, widgets"
            trailing={<SettingsChevron />}
            href={privacyHref}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📋" tone="teal" />}
            label="Exporter mes données"
            subtitle={lastExportSubtitle}
            trailing={<SettingsChevron />}
            onClick={() => setExportOpen(true)}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🔄" tone="orange" />}
            label="Archiver toutes mes habitudes"
            subtitle="Réversible — restaurable depuis Habitudes archivées"
            trailing={<SettingsChevron />}
            onClick={() => setFreshStartOpen(true)}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🧹" tone="red" />}
            label="Supprimer toutes mes données"
            subtitle="Effacer habitudes, historique et objectifs — compte conservé"
            trailing={<SettingsChevron />}
            onClick={() => setDeleteAllDataOpen(true)}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🔒" tone="gray" />}
            label="Politique de confidentialité"
            subtitle="Texte juridique complet"
            trailing={<SettingsChevron />}
            href="/legal/privacy"
          />
          <SettingsRow
            icon={<SettingsIcon emoji="📄" tone="indigo" />}
            label="Conditions d'utilisation"
            subtitle="Texte juridique complet"
            trailing={<SettingsChevron />}
            href="/legal/terms"
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🗑️" tone="red" />}
            label="Supprimer mon compte"
            subtitle="Suppression définitive du compte et des données"
            trailing={<SettingsChevron />}
            onClick={() => {
              setDeleteModalOpen(true);
            }}
          />
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Aide">
        <SettingsCard>
          <SettingsRow
            icon={<SettingsIcon emoji="💡" tone="yellow" />}
            label="Suggérer une amélioration"
            subtitle="Idées et modifications"
            trailing={<SettingsChevron />}
            onClick={() => setFeedbackOpen(true)}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="💬" tone="blue" />}
            label="Assistance"
            trailing={<SettingsChevron />}
            href={fromProfile ? "/support?from=profile" : "/support?from=settings"}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="⭐" tone="yellow" />}
            label="Noter l'application"
            trailing={<SettingsChevron />}
            onClick={() => {
              if (!openAppStoreReview()) {
                setMsg(
                  "Lien App Store non configuré — envoie-nous ton avis via « Suggérer une amélioration ».",
                );
              }
            }}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="↗️" tone="green" />}
            label="Partager Deepna"
            trailing={<SettingsChevron />}
            onClick={() => {
              void (async () => {
                const result = await shareDeepnaApp();
                if (result === "shared") setMsg("Lien partagé.");
                else if (result === "copied") setMsg("Lien copié dans le presse-papiers.");
                else setErr("Partage indisponible sur cet appareil.");
              })();
            }}
          />
          <SettingsRow
            icon={<SettingsIcon emoji="🎁" tone="pink" />}
            label="Utiliser un code d'offre"
            trailing={<SettingsChevron />}
            onClick={() => setPromoOpen(true)}
          />
        </SettingsCard>
      </SettingsSection>

      <p className="settings-ios-version">Version actuelle : 0.1.0</p>

      {msg ? <p className="px-3 pt-3 text-sm text-emerald-400">{msg}</p> : null}
      {err ? <p className="px-3 pt-1 text-sm text-red-400">{err}</p> : null}

      <DeleteAccountSheet
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onExport={() => {
          setDeleteModalOpen(false);
          setExportOpen(true);
        }}
      />

      <FeedbackSheet
        key={feedbackOpen ? "feedback-open" : "feedback-closed"}
        open={feedbackOpen}
        onClose={() => setFeedbackOpen(false)}
        onSuccess={() => setMsg("Suggestion envoyée — merci !")}
      />
      <SettingsVacationSheet
        open={vacationOpen}
        onClose={() => setVacationOpen(false)}
        onChange={(enabled) => {
          setVacationEnabled(enabled);
          writeVacationModeEnabled(enabled);
          setMsg(enabled ? "Mode vacances activé." : "Mode vacances désactivé.");
        }}
      />
      <PromoCodeSheet
        open={promoOpen}
        loading={billingLoading}
        onClose={() => setPromoOpen(false)}
        onSubmit={(code) => {
          setPromoOpen(false);
          void checkout(code);
        }}
      />
      <FreshStartSheet
        open={freshStartOpen}
        archivedHref={archivedHref}
        onClose={() => setFreshStartOpen(false)}
        onSuccess={() => router.refresh()}
      />
      <DataExportSheet
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        onSuccess={() => {
          const label = formatLastExportLabel(readLastExportAt());
          if (label) {
            setLastExportSubtitle(`Dernier export : ${label}`);
          }
        }}
      />
      <DeleteAllDataSheet
        open={deleteAllDataOpen}
        onClose={() => {
          setDeleteAllDataOpen(false);
          router.refresh();
        }}
        onExport={() => {
          setDeleteAllDataOpen(false);
          setExportOpen(true);
        }}
        onSuccess={() => {
          setLastExportSubtitle("Télécharger une copie JSON de tes données");
        }}
        onDismissSuccess={() => hardNavigate("/")}
      />
    </div>
  );
}
