"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronRight,
  Crown,
  Globe,
  Plus,
  Settings2,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { useFeedback } from "@/lib/use-feedback";
import { authedFetch, formatApiError, toActionErrorMessage } from "@/lib/ensure-server-session";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { PageEmptyState } from "@/components/ui/PageEmptyState";
import { PageErrorState } from "@/components/ui/PageErrorState";
import { PageLoadingState } from "@/components/ui/PageLoadingState";
import {
  GROUP_EMOJI_OPTIONS,
  normalizeInviteCode,
  type MotivationGroupWithMembers,
} from "@/lib/motivation-groups";
import { EditMotivationTeamSheet } from "@/components/today/EditMotivationTeamSheet";
import { PageHeader } from "@/components/nav/PageHeader";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";

function GroupCard({
  group,
  expanded,
  onToggle,
  onEdit,
}: {
  group: MotivationGroupWithMembers;
  expanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
}) {
  const you = group.members.find((m) => m.is_you);

  return (
    <article className="partage-team-card glass overflow-hidden rounded-2xl">
      <button
        type="button"
        onClick={() => {
          triggerMotionHaptic("light", { key: "partage-accordion" });
          onToggle();
        }}
        className="partage-team-card__header motion-press-subtle flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors"
      >
        <span className="partage-team-card__emoji flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
          <HabitEmojiDisplay emoji={group.emoji} size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="partage-team-card__name truncate text-sm font-semibold">
              {group.name}
            </h3>
            {group.your_rank === 1 ? (
              <Crown className="partage-team-card__crown h-3.5 w-3.5 shrink-0" aria-hidden />
            ) : null}
          </div>
          <p className="partage-team-card__meta mt-0.5 text-[0.6875rem] leading-tight">
            {group.member_count} membre{group.member_count > 1 ? "s" : ""}
            {you ? ` · toi ${you.today_pct}%` : ""}
          </p>
        </div>
        <ChevronDown
          className={`partage-team-card__chevron today-section-label__chevron h-4 w-4 shrink-0 ${
            expanded ? "today-section-label__chevron--open" : ""
          }`}
        />
      </button>

      <div
        className={[
          "motion-accordion-content",
          expanded ? "motion-accordion-content--open" : "",
        ].join(" ")}
        aria-hidden={!expanded}
      >
        <div className="motion-accordion-content__inner partage-team-card__panel border-t px-3 pb-3 pt-2.5">
          <button
            type="button"
            onClick={onEdit}
            className="partage-team-card__settings motion-press-subtle flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors"
          >
            <span className="partage-team-card__settings-icon partage-icon-well flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
              <Settings2 className="h-4 w-4" strokeWidth={2} />
            </span>
            <span className="partage-team-card__settings-copy min-w-0 flex-1">
              <span className="partage-team-card__settings-title block text-sm font-semibold">
                Réglages de l&apos;équipe
              </span>
              <span className="partage-team-card__settings-desc mt-0.5 block text-[0.6875rem] leading-snug">
                Membres, code, partages…
              </span>
            </span>
            <span className="partage-team-card__settings-chevron-wrap partage-inset-well partage-inset-well--round flex h-7 w-7 shrink-0 items-center justify-center">
              <ChevronRight className="partage-team-card__settings-chevron h-3.5 w-3.5" strokeWidth={2} />
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}

export function PartagePageClient() {
  const { showToast, showError } = useFeedback();
  const [groups, setGroups] = useState<MotivationGroupWithMembers[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);
  const [migrationPending, setMigrationPending] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [createName, setCreateName] = useState("");
  const [createEmoji, setCreateEmoji] = useState<string>(GROUP_EMOJI_OPTIONS[0]);
  const [creating, setCreating] = useState(false);

  const [joinCode, setJoinCode] = useState("");
  const [joining, setJoining] = useState(false);
  const [editTeamGroup, setEditTeamGroup] = useState<MotivationGroupWithMembers | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  /** Annule le zoom résiduel iOS après focus d’un champ < 16px / fermeture de formulaire. */
  function resetIosInputZoom() {
    if (typeof document === "undefined") return;
    const active = document.activeElement;
    if (active instanceof HTMLElement) active.blur();
    const y = window.scrollY;
    window.scrollTo(0, y + 1);
    window.scrollTo(0, y);
  }

  useEffect(() => {
    if (!createOpen) resetIosInputZoom();
  }, [createOpen]);

  useEffect(() => {
    const onPageShow = () => resetIosInputZoom();
    window.addEventListener("pageshow", onPageShow);
    window.addEventListener("focus", onPageShow);
    resetIosInputZoom();
    return () => {
      window.removeEventListener("pageshow", onPageShow);
      window.removeEventListener("focus", onPageShow);
    };
  }, []);

  const loadGroups = useCallback(async () => {
    setErr(null);
    const res = await fetch("/api/groups");
    const json = (await res.json()) as {
      groups?: MotivationGroupWithMembers[];
      migration_pending?: boolean;
      error?: string;
      supabase?: { message?: string };
    };
    if (!res.ok) {
      if (json.migration_pending) {
        setMigrationPending(true);
        setGroups([]);
        return [];
      }
      throw new Error(json.error ?? json.supabase?.message ?? "Erreur");
    }
    const next = json.groups ?? [];
    setGroups(next);
    setMigrationPending(Boolean(json.migration_pending));
    return next;
  }, []);

  const load = loadGroups;

  async function handleRetry() {
    setRetrying(true);
    setLoading(true);
    try {
      const next = await loadGroups();
      if (next.length > 0) {
        setExpandedId((id) => id ?? next[0].id);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
      setRetrying(false);
    }
  }

  useEffect(() => {
    void (async () => {
      try {
        const next = await load();
        if (next.length > 0) {
          setExpandedId((id) => id ?? next[0].id);
        }
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Erreur");
      } finally {
        setLoading(false);
      }
    })();
  }, [load]);

  const hasGroups = groups.length > 0;

  const visibleGroups = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return groups;
    return groups.filter((g) => g.name.toLowerCase().includes(q));
  }, [groups, searchQuery]);

  const heroCopy = useMemo(() => {
    if (hasGroups) {
      return "Compare ta journée avec tes proches et avancez ensemble.";
    }
    return "Crée une équipe et transformez la discipline en jeu collectif.";
  }, [hasGroups]);

  function startCreate() {
    const name = createName.trim();
    if (name.length < 2) {
      showToast("Choisis un nom d'au moins 2 caractères", { type: "error" });
      return;
    }
    triggerMotionHaptic("success");
    setCreating(true);
    void (async () => {
      try {
        const res = await authedFetch("/api/groups", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, emoji: createEmoji }),
        });
        const json = (await res.json()) as {
          group?: MotivationGroupWithMembers;
          error?: string;
          supabase?: { message?: string };
        };
        if (!res.ok) {
          const detail = json.supabase?.message;
          throw new Error(
            formatApiError(
              res,
              detail
                ? `${json.error ?? "Création impossible"} (${detail})`
                : json.error,
              "Création impossible",
            ),
          );
        }
        if (json.group) {
          setGroups((prev) => [json.group!, ...prev.filter((g) => g.id !== json.group!.id)]);
          setExpandedId(json.group.id);
        }
        setCreateName("");
        setCreateOpen(false);
        showToast("Groupe créé — partage le code à tes potes", { type: "success" });
      } catch (e) {
        showError(toActionErrorMessage(e));
      } finally {
        setCreating(false);
      }
    })();
  }

  function handleCreate() {
    startCreate();
  }

  function startJoin() {
    triggerMotionHaptic("success");
    setJoining(true);
    void (async () => {
      try {
        const res = await authedFetch("/api/groups/join", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: normalizeInviteCode(joinCode) }),
        });
        const json = (await res.json()) as {
          group_id?: string;
          already_member?: boolean;
          group_name?: string;
          error?: string;
        };
        if (!res.ok) throw new Error(formatApiError(res, json.error, "Impossible de rejoindre"));
        await load();
        if (json.group_id) setExpandedId(json.group_id);
        setJoinCode("");
        showToast(
          json.already_member
            ? "Tu es déjà dans ce groupe"
            : `Bienvenue dans ${json.group_name ?? "le groupe"} !`,
        );
      } catch (e) {
        showError(toActionErrorMessage(e));
      } finally {
        setJoining(false);
      }
    })();
  }

  async function handleJoin() {
    const code = normalizeInviteCode(joinCode);
    if (code.length < 4) {
      showToast("Entre un code valide", { type: "error" });
      return;
    }
    startJoin();
  }

  return (
    <>
      <PageHeader
        title="Partage"
        subtitle="Équipes & motivation collective"
        icon="partage"
        action="search"
        onAction={() => {
          setSearchOpen((open) => {
            const next = !open;
            if (!next) setSearchQuery("");
            return next;
          });
        }}
      />

    <div className="partage-page-body mx-auto flex w-full max-w-lg flex-col gap-3 pt-3 pb-24">
      {searchOpen ? (
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher une équipe…"
          autoFocus
          className="partage-search-input glass-input w-full rounded-xl px-3 py-2 text-base"
        />
      ) : null}

      <section className="partage-hero-card">
        <div className="partage-hero-card__body">
          <span className="partage-hero-card__icon partage-icon-well flex h-8 w-8 shrink-0 items-center justify-center rounded-xl">
            <Sparkles className="h-4 w-4" strokeWidth={2} />
          </span>
          <div className="partage-hero-card__copy min-w-0">
            <h2 className="partage-hero-card__title">Motivation collective</h2>
            <p className="partage-hero-card__desc">{heroCopy}</p>
          </div>
        </div>
      </section>

      {migrationPending ? (
        <div className="glass rounded-xl px-4 py-3 text-sm text-amber-200/90">
          <p>Les groupes ne sont pas encore activés sur ta base Supabase.</p>
          <p className="mt-2 text-xs text-amber-100/80">
            Ouvre Supabase → SQL Editor, exécute le fichier{" "}
            <code className="rounded bg-black/30 px-1 py-0.5">supabase/migrations/apply_motivation_groups_all.sql</code>
            , puis recharge cette page.
          </p>
        </div>
      ) : null}

      {loading ? (
        <PageLoadingState variant="list" />
      ) : err ? (
        <PageErrorState
          message="Tes équipes n'ont pas pu être chargées. Vérifie ta connexion et réessaie."
          onRetry={() => void handleRetry()}
          retrying={retrying}
        />
      ) : hasGroups ? (
        <div className="partage-teams-section space-y-2">
          <h3 className="partage-section-label px-1">Tes équipes</h3>
          {visibleGroups.map((group) => (
            <GroupCard
              key={group.id}
              group={group}
              expanded={expandedId === group.id}
              onToggle={() =>
                setExpandedId((id) => (id === group.id ? null : group.id))
              }
              onEdit={() => setEditTeamGroup(group)}
            />
          ))}
        </div>
      ) : !migrationPending ? (
        <PageEmptyState
          emoji="🤝"
          title="Aucune équipe pour l'instant"
          description="Lance un groupe avec tes amis ou rejoins-en un avec un code d'invitation."
        />
      ) : null}

      <section className="partage-join-card glass rounded-2xl px-3.5 py-3">
        <div className="partage-join-card__head flex items-center gap-2">
          <UserPlus className="partage-join-card__icon h-3.5 w-3.5" />
          <h3 className="partage-join-card__title text-sm font-semibold">
            Rejoindre avec un code
          </h3>
        </div>
        <div className="mt-2 flex min-w-0 gap-2">
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="EX. 123456"
            maxLength={8}
            className="partage-join-card__input glass-input min-w-0 flex-1 rounded-xl px-3 py-2 font-mono text-base uppercase tracking-widest"
          />
          <button
            type="button"
            disabled={joining}
            onClick={() => void handleJoin()}
            className="partage-join-card__btn shrink-0"
          >
            {joining ? "…" : "Rejoindre"}
          </button>
        </div>
      </section>

      {createOpen ? (
        <section className="glass rounded-2xl px-3.5 py-3">
          <h3 className="text-sm font-semibold text-white">Nouvelle équipe</h3>
          <input
            type="text"
            value={createName}
            onChange={(e) => setCreateName(e.target.value)}
            placeholder="Nom du groupe (ex. Run Club)"
            maxLength={40}
            className="glass-input mt-2 w-full rounded-xl px-3 py-2 text-base"
          />
          <p className="mt-2 text-xs text-neutral-500">Emoji du groupe</p>
          <div className="mt-1.5 grid grid-cols-7 gap-1.5">
            {GROUP_EMOJI_OPTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setCreateEmoji(emoji)}
                className={`flex aspect-square w-full items-center justify-center rounded-xl transition-all ${
                  createEmoji === emoji
                    ? "bg-primary/20 ring-2 ring-primary"
                    : "bg-white/5 hover:bg-white/10"
                }`}
                aria-label={`Emoji ${emoji}`}
                aria-pressed={createEmoji === emoji}
              >
                <HabitEmojiDisplay emoji={emoji} size={18} />
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="flex-1 rounded-xl border border-white/10 py-2 text-sm text-neutral-300"
            >
              Annuler
            </button>
            <button
              type="button"
              disabled={creating}
              onClick={() => void handleCreate()}
              className="btn-primary flex-1 py-2 text-sm disabled:opacity-50"
            >
              {creating ? "Création…" : "Créer"}
            </button>
          </div>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="partage-create-btn"
        >
          <span className="partage-create-btn__icon" aria-hidden>
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          </span>
          Créer une équipe
        </button>
      )}

      <section className="partage-public-card glass rounded-2xl px-3.5 py-3">
        <div className="partage-public-card__head flex items-start gap-2.5">
          <span className="partage-public-card__icon" aria-hidden>
            <Globe className="h-4 w-4" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <p className="partage-public-card__title text-sm font-medium">Partage public</p>
            <p className="partage-public-card__desc mt-0.5 text-[0.6875rem] leading-snug">
              Génère un lien public pour montrer ta progression.
            </p>
          </div>
        </div>
        <Link href="/share" className="partage-public-card__link mt-2 inline-flex text-sm font-medium">
          Ouvrir les réglages de partage →
        </Link>
      </section>
    </div>

    <EditMotivationTeamSheet
      key={editTeamGroup?.id ?? "closed"}
      group={editTeamGroup}
      onClose={() => setEditTeamGroup(null)}
      onUpdated={() => {
        setEditTeamGroup(null);
        void loadGroups().then((next) => {
          if (editTeamGroup && !next.some((g) => g.id === editTeamGroup.id)) {
            setExpandedId(null);
          }
        });
      }}
    />
    </>
  );
}
