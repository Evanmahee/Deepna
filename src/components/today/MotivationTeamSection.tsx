"use client";

import Link from "next/link";
import { Crown, Flame, Medal, Settings2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GroupChevronButton } from "@/components/today/GroupChevronButton";
import { TodayHabitPlusButton } from "@/components/today/TodayHabitPlusButton";
import { useLiveElapsed } from "@/components/compteurs/LiveCounterDisplay";
import {
  isCommonGroupShare,
  shareMembersTodayLabel,
  teamGroupSubtitle,
  type MotivationGroupShare,
  type MotivationGroupWithMembers,
  type QuitCounterShareLive,
  type ShareDayStats,
} from "@/lib/motivation-groups";
import { UserAvatar } from "@/components/profile/UserAvatar";
import { useToast } from "@/components/ui/ToastProvider";
import {
  habitCardSurfaceStyle,
  habitEmojiRingPastelStyle,
  habitPastelAccentHex,
} from "@/lib/habit-color-utils";
import { getHabitPastelAccent } from "@/lib/habit-pillars";
import { formatBestRecordMs, formatElapsedBadge } from "@/lib/quit-counter-utils";
import { celebrateHabitCompletion } from "@/lib/habit-confetti";

import {
  CLARTE,
  clarteCounterCardBorder,
  clarteCounterCardGradient,
} from "@/lib/clarte-palette";

type MotivationTeamSectionProps = {
  group: MotivationGroupWithMembers;
  logDate: string;
  defaultOpen?: boolean;
  focus?: boolean;
  hasFlame?: boolean;
  completedShareIds: Set<string>;
  shareStats: Record<string, ShareDayStats>;
  quitCounterLive: Record<string, QuitCounterShareLive>;
  onShareValidated: (
    shareId: string,
    completed: boolean,
    wasCompleted: boolean,
  ) => void;
  onOpenSettings: () => void;
  onRefresh?: () => void;
};

function rankBarClass(pct: number, isYou: boolean): string {
  if (isYou) return "today-team-rank-row__bar-fill today-team-rank-row__bar-fill--you";
  if (pct >= 100) return "today-team-rank-row__bar-fill today-team-rank-row__bar-fill--done";
  if (pct >= 40) return "today-team-rank-row__bar-fill";
  return "today-team-rank-row__bar-fill today-team-rank-row__bar-fill--dim";
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span className="today-team-rank-row__badge" aria-label="1er">
        <Crown className="h-4 w-4 text-amber-400" strokeWidth={2} aria-hidden />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span className="today-team-rank-row__badge" aria-label="2e">
        <Medal className="h-4 w-4 text-neutral-300" strokeWidth={2} aria-hidden />
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span className="today-team-rank-row__badge" aria-label="3e">
        <Medal className="h-4 w-4 text-amber-700" strokeWidth={2} aria-hidden />
      </span>
    );
  }
  return <span className="today-team-rank-row__rank">{rank}</span>;
}

function HabitShareRow({
  share,
  completed,
  stats,
  busy,
  onToggle,
}: {
  share: MotivationGroupShare;
  completed: boolean;
  stats?: ShareDayStats;
  busy?: boolean;
  onToggle: (next: boolean) => Promise<boolean>;
}) {
  const rowRef = useRef<HTMLLIElement>(null);
  const accent = getHabitPastelAccent(share.id);
  const isCommon = isCommonGroupShare(share);
  const allDone =
    stats != null && stats.member_count > 0 && stats.completed_count >= stats.member_count;
  const showComplete = completed || allDone;
  const progressPct = showComplete ? 100 : 0;

  const activate = useCallback(async () => {
    if (busy || !isCommon) return false;
    const wasCompleted = completed;
    const next = !completed;
    const ok = await onToggle(next);
    if (ok && next && !wasCompleted) {
      celebrateHabitCompletion({
        accentColor: accent,
        anchor: rowRef.current,
      });
    }
    return ok;
  }, [accent, busy, completed, isCommon, onToggle]);

  function handleCardClick(e: React.MouseEvent) {
    if ((e.target as HTMLElement).closest("[data-habit-action]")) return;
    void activate();
  }

  function handleCardKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    void activate();
  }

  return (
    <li
      ref={rowRef}
      role={isCommon ? "button" : undefined}
      tabIndex={isCommon && !busy ? 0 : undefined}
      onClick={isCommon ? handleCardClick : undefined}
      onKeyDown={isCommon ? handleCardKeyDown : undefined}
      className={`today-surface-card today-surface-card--habit habit-card ${
        isCommon ? "today-team-habit-row--actionable" : ""
      } ${showComplete ? "today-team-habit-row--done" : ""} ${busy ? "pointer-events-none opacity-60" : ""}`}
      style={{
        ...habitCardSurfaceStyle(accent, true),
        ["--habit-accent" as string]: accent,
        ["--habit-accent-pastel" as string]: habitPastelAccentHex(accent),
      }}
    >
      <span
        className="today-habit-icon"
        style={habitEmojiRingPastelStyle(accent)}
        aria-hidden
      >
        {share.icon_emoji ?? "⭐"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.9375rem] font-semibold leading-tight tracking-tight text-white">
          {share.title}
        </p>
        <p className="today-habit-subtitle today-habit-subtitle--accent truncate">
          {shareMembersTodayLabel(stats)}
        </p>
        {isCommon ? (
          <div className="today-habit-card__progress" aria-hidden>
            <span
              className="today-habit-card__progress-fill"
              style={{
                width: `${progressPct}%`,
                backgroundColor:
                  progressPct >= 100 ? "rgba(255, 255, 255, 0.72)" : accent,
              }}
            />
          </div>
        ) : null}
      </div>
      {isCommon ? (
        <TodayHabitPlusButton
          variant={completed ? "check" : "plus"}
          completed={completed}
          disabled={busy}
          onClick={(e) => {
            e.stopPropagation();
            void activate();
          }}
          ariaLabel={completed ? "Marquer non fait" : "Valider"}
          ariaPressed={completed}
        />
      ) : null}
    </li>
  );
}

function CounterElapsedBadge({ startedAt }: { startedAt: string }) {
  const elapsed = useLiveElapsed(startedAt);
  return (
    <span className="today-team-counter-badge tabular-nums">{formatElapsedBadge(elapsed)}</span>
  );
}

function CounterShareRow({
  share,
  live,
}: {
  share: MotivationGroupShare;
  live?: QuitCounterShareLive;
}) {
  const bestLabel =
    live && live.best_ms > 0 ? formatBestRecordMs(live.best_ms) : null;

  return (
    <li
      className="today-team-counter-row"
      style={{
        background: clarteCounterCardGradient(),
        borderColor: clarteCounterCardBorder(),
        boxShadow: "0 8px 26px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.06)",
        ["--habit-accent" as string]: CLARTE.counter.amber.accent,
        ["--habit-accent-pastel" as string]: CLARTE.counter.amber.accentLabel,
      }}
    >
      <span
        className="today-habit-icon"
        style={{
          background: `radial-gradient(circle at 50% 38%, rgba(${CLARTE.counter.amber.tint.r}, ${CLARTE.counter.amber.tint.g}, ${CLARTE.counter.amber.tint.b}, 0.34) 0%, rgba(${CLARTE.counter.amber.tint.r}, ${CLARTE.counter.amber.tint.g}, ${CLARTE.counter.amber.tint.b}, 0.14) 55%, rgba(11, 13, 18, 0.72) 100%)`,
          borderColor: clarteCounterCardBorder(),
        }}
        aria-hidden
      >
        {share.icon_emoji ?? "🛡️"}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.9375rem] font-semibold leading-tight tracking-tight text-white">
          {share.title}
        </p>
        <p className="today-habit-subtitle today-habit-subtitle--accent truncate">
          Arrêt collectif
          {bestLabel ? ` · record ${bestLabel}` : share.description ? ` · ${share.description}` : ""}
        </p>
      </div>
      {live?.started_at ? (
        <CounterElapsedBadge startedAt={live.started_at} />
      ) : share.payload?.elapsed_label ? (
        <span className="today-team-counter-badge tabular-nums">
          {share.payload.elapsed_label.replace(/^Série en cours\s*:\s*/i, "")}
        </span>
      ) : null}
    </li>
  );
}

export function MotivationTeamSection({
  group,
  logDate,
  defaultOpen = false,
  focus = false,
  hasFlame = false,
  completedShareIds,
  shareStats,
  quitCounterLive,
  onShareValidated,
  onOpenSettings,
  onRefresh,
}: MotivationTeamSectionProps) {
  const { showToast } = useToast();
  const sectionRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(defaultOpen || focus);
  const [busyShareId, setBusyShareId] = useState<string | null>(null);

  const habitShares = useMemo(
    () => group.shares.filter((s) => s.share_kind !== "quit_counter"),
    [group.shares],
  );
  const counterShares = useMemo(
    () => group.shares.filter((s) => s.share_kind === "quit_counter"),
    [group.shares],
  );

  useEffect(() => {
    if (!open || !onRefresh) return;
    const id = window.setInterval(() => onRefresh(), 45_000);
    return () => window.clearInterval(id);
  }, [open, onRefresh]);

  useEffect(() => {
    if (!focus) return;
    setOpen(true);
    const el = sectionRef.current;
    if (!el) return;
    const timer = window.setTimeout(() => {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [focus]);

  const toggleShare = useCallback(
    async (shareId: string, completed: boolean): Promise<boolean> => {
      const wasCompleted = completedShareIds.has(shareId);
      setBusyShareId(shareId);
      try {
        const res = await fetch(`/api/groups/${group.id}/shares/${shareId}/complete`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ logged_on: logDate, completed }),
        });
        if (!res.ok) {
          const json = (await res.json()) as { error?: string };
          showToast(json.error ?? "Impossible de valider");
          return false;
        }
        onShareValidated(shareId, completed, wasCompleted);
        if (completed) {
          showToast("Habitude cochée ✓");
        }
        onRefresh?.();
        return true;
      } catch {
        showToast("Connexion interrompue. Réessaie.");
        return false;
      } finally {
        setBusyShareId(null);
      }
    },
    [
      group.id,
      logDate,
      completedShareIds,
      onShareValidated,
      onRefresh,
      showToast,
    ],
  );

  const detailsKey = `${group.id}-${defaultOpen ? "open" : "closed"}`;

  return (
    <section
      ref={sectionRef}
      key={detailsKey}
      id={`today-team-${group.id}`}
      className={`today-team-section ${open ? "today-team-section--open" : ""}`}
    >
      <button
        type="button"
        className="today-team-header"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="today-group-card__icon" aria-hidden>
          {group.emoji}
        </span>
        <div className="min-w-0 flex-1 text-left">
          <p className="today-group-card__title truncate">{group.name}</p>
          <p className="today-group-card__subtitle truncate">
            {teamGroupSubtitle(group.member_count)}
          </p>
        </div>
        {hasFlame ? (
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-orange-400"
            title="Un membre a terminé toutes ses tâches aujourd'hui"
          >
            <Flame className="h-4 w-4" aria-hidden />
          </span>
        ) : null}
        <GroupChevronButton expanded={open} />
      </button>

      {open ? (
        <div className="today-team-panel">
          <div className="today-team-panel-head">
            <p className="today-team-section-label">Classement du jour</p>
            <div className="today-team-panel-actions">
              <button
                type="button"
                onClick={onOpenSettings}
                className="today-team-panel-settings"
                aria-label="Réglages de l'équipe"
              >
                <Settings2 className="h-4 w-4" strokeWidth={2} aria-hidden />
              </button>
              <Link href="/partage" className="today-team-panel-link">
                Partage →
              </Link>
            </div>
          </div>

          <ul className="today-team-rank-list">
            {group.members.map((member, index) => (
              <li
                key={member.user_id}
                className={`today-team-rank-row ${
                  member.is_you ? "today-team-rank-row--you" : ""
                }`}
              >
                <RankBadge rank={index + 1} />
                <UserAvatar
                  name={member.display_name}
                  avatarUrl={member.avatar_url}
                  size={32}
                  highlight={member.is_you}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-white">
                    {member.display_name}
                    {member.is_you ? (
                      <span className="ml-1 text-xs text-[var(--ts-muted)]">(toi)</span>
                    ) : null}
                    {member.today_pct >= 100 ? (
                      <Flame className="ml-1 inline h-3.5 w-3.5 text-orange-400" aria-hidden />
                    ) : null}
                  </p>
                  <p className="text-[11px] text-[var(--ts-muted-dim)]">
                    {member.habits_done}/{member.habits_total} habitudes
                  </p>
                </div>
                <div className="today-team-rank-row__pct">
                  <span className="text-xs font-semibold tabular-nums text-white">
                    {member.today_pct}%
                  </span>
                  <div className="today-team-rank-row__bar" aria-hidden>
                    <span
                      className={rankBarClass(member.today_pct, member.is_you)}
                      style={{ width: `${member.today_pct}%` }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {habitShares.length > 0 || counterShares.length > 0 ? (
            <div className="today-team-divider" aria-hidden />
          ) : null}

          {habitShares.length > 0 ? (
            <div className="today-team-shares-block">
              <p className="today-team-section-label">Habitudes du groupe</p>
              <ul className="today-habit-stack">
                {habitShares.map((share) => (
                  <HabitShareRow
                    key={share.id}
                    share={share}
                    completed={completedShareIds.has(share.id)}
                    stats={shareStats[share.id]}
                    busy={busyShareId === share.id}
                    onToggle={(next) => toggleShare(share.id, next)}
                  />
                ))}
              </ul>
            </div>
          ) : null}

          {counterShares.length > 0 ? (
            <div className="today-team-shares-block">
              <p className="today-team-section-label">Compteurs du groupe</p>
              <ul className="today-habit-stack">
                {counterShares.map((share) => (
                  <CounterShareRow
                    key={share.id}
                    share={share}
                    live={quitCounterLive[share.id]}
                  />
                ))}
              </ul>
            </div>
          ) : null}

          {habitShares.length === 0 && counterShares.length === 0 ? (
            <p className="today-team-empty">
              Rien de partagé — ajoute des éléments depuis{" "}
              <Link href="/partage" className="text-primary">
                Partage
              </Link>
            </p>
          ) : null}

          {busyShareId ? (
            <p className="today-team-saving">Enregistrement…</p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
