"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronRight,
  Crown,
  Plus,
  Settings2,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { useFeedback } from "@/lib/use-feedback";
import { success, triggerHaptic } from "@/lib/haptics";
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
    <article className="glass overflow-hidden rounded-2xl">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-white/[0.03]"
      >
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/8 text-2xl">
          {group.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-base font-semibold text-white">{group.name}</h3>
            {group.your_rank === 1 ? (
              <Crown className="h-4 w-4 shrink-0 text-amber-400" aria-hidden />
            ) : null}
          </div>
          <p className="mt-0.5 text-xs text-neutral-400">
            {group.member_count} membre{group.member_count > 1 ? "s" : ""}
            {you ? ` · toi ${you.today_pct}%` : ""}
          </p>
        </div>
        <ChevronDown
          className={`h-5 w-5 shrink-0 text-neutral-500 transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </button>

      {expanded ? (
        <div className="border-t border-white/8 px-4 pb-4 pt-3">
          <button
            type="button"
            onClick={onEdit}
            className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-left transition-colors hover:bg-white/[0.07]"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Settings2 className="h-5 w-5" strokeWidth={2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-white">
                Réglages de l&apos;équipe
              </span>
              <span className="mt-0.5 block text-xs text-neutral-500">
                Membres, code d&apos;invitation, partages, notifications…
              </span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-neutral-500" strokeWidth={2} />
          </button>
        </div>
      ) : null}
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
      return "Compare ta journée avec tes proches et garde le rythme ensemble.";
    }
    return "Crée une équipe, invite tes potes et transformez la discipline en jeu collectif.";
  }, [hasGroups]);

  function startCreate() {
    const name = createName.trim();
    if (name.length < 2) {
      showToast("Choisis un nom d'au moins 2 caractères");
      return;
    }
    triggerHaptic(success);
    setCreating(true);
    void (async () => {
      try {
        const res = await fetch("/api/groups", {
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
            detail
              ? `${json.error ?? "Création impossible"} (${detail})`
              : (json.error ?? "Création impossible"),
          );
        }
        if (json.group) {
          setGroups((prev) => [json.group!, ...prev.filter((g) => g.id !== json.group!.id)]);
          setExpandedId(json.group.id);
        }
        setCreateName("");
        setCreateOpen(false);
        showToast("Groupe créé — partage le code à tes potes");
      } catch (e) {
        showError(e instanceof Error ? e.message : "Erreur");
      } finally {
        setCreating(false);
      }
    })();
  }

  function handleCreate() {
    startCreate();
  }

  function startJoin() {
    triggerHaptic(success);
    setJoining(true);
    void (async () => {
      try {
        const res = await fetch("/api/groups/join", {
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
        if (!res.ok) throw new Error(json.error ?? "Impossible de rejoindre");
        await load();
        if (json.group_id) setExpandedId(json.group_id);
        setJoinCode("");
        showToast(
          json.already_member
            ? "Tu es déjà dans ce groupe"
            : `Bienvenue dans ${json.group_name ?? "le groupe"} !`,
        );
      } catch (e) {
        showError(e instanceof Error ? e.message : "Erreur");
      } finally {
        setJoining(false);
      }
    })();
  }

  async function handleJoin() {
    const code = normalizeInviteCode(joinCode);
    if (code.length < 4) {
      showToast("Entre un code valide");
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

    <div className="mx-auto flex max-w-lg flex-col gap-5 px-4 py-6 pb-28">
      {searchOpen ? (
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Rechercher une équipe…"
          autoFocus
          className="glass-input w-full rounded-xl px-3 py-2.5 text-sm"
        />
      ) : null}

      <section className="glass relative overflow-hidden rounded-2xl p-5">
        <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-primary/15 blur-2xl" />
        <div className="relative flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/20 text-primary">
            <Sparkles className="h-5 w-5" strokeWidth={2} />
          </span>
          <div>
            <h2 className="text-lg font-semibold text-white">Motivation collective</h2>
            <p className="mt-1 text-sm leading-relaxed text-neutral-400">{heroCopy}</p>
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
        <div className="space-y-3">
          <h3 className="px-1 text-xs font-medium uppercase tracking-wide text-neutral-500">
            Tes équipes
          </h3>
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

      <section className="glass rounded-2xl p-4">
        <div className="flex items-center gap-2 text-white">
          <UserPlus className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Rejoindre avec un code</h3>
        </div>
        <div className="mt-3 flex gap-2">
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="Ex. AB12CD"
            maxLength={8}
            className="glass-input min-w-0 flex-1 rounded-xl px-3 py-2.5 font-mono text-sm uppercase tracking-widest"
          />
          <button
            type="button"
            disabled={joining}
            onClick={() => void handleJoin()}
            className="btn-primary shrink-0 px-4 py-2.5 text-sm disabled:opacity-50"
          >
            {joining ? "…" : "Rejoindre"}
          </button>
        </div>
      </section>

      {createOpen ? (
        <section className="glass rounded-2xl p-4">
          <h3 className="text-sm font-semibold text-white">Nouvelle équipe</h3>
          <input
            type="text"
            value={createName}
            onChange={(e) => setCreateName(e.target.value)}
            placeholder="Nom du groupe (ex. Run Club)"
            maxLength={40}
            className="glass-input mt-3 w-full rounded-xl px-3 py-2.5 text-sm"
          />
          <p className="mt-3 text-xs text-neutral-500">Emoji du groupe</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {GROUP_EMOJI_OPTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setCreateEmoji(emoji)}
                className={`flex h-10 w-10 items-center justify-center rounded-xl text-xl transition-all ${
                  createEmoji === emoji
                    ? "bg-primary/20 ring-2 ring-primary"
                    : "bg-white/5 hover:bg-white/10"
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="flex-1 rounded-xl border border-white/10 py-2.5 text-sm text-neutral-300"
            >
              Annuler
            </button>
            <button
              type="button"
              disabled={creating}
              onClick={() => void handleCreate()}
              className="btn-primary flex-1 py-2.5 text-sm disabled:opacity-50"
            >
              {creating ? "Création…" : "Créer"}
            </button>
          </div>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="btn-primary flex w-full items-center justify-center gap-2 py-3 text-sm font-medium"
        >
          <Plus className="h-4 w-4" />
          Créer une équipe
        </button>
      )}

      <section className="glass rounded-2xl p-4">
        <p className="text-sm font-medium text-white">Partage public</p>
        <p className="mt-1 text-xs leading-relaxed text-neutral-500">
          En dehors des équipes, tu peux aussi générer un lien public pour montrer ta progression.
        </p>
        <Link
          href="/share"
          className="mt-3 inline-flex text-sm font-medium text-primary hover:text-primary/90"
        >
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
