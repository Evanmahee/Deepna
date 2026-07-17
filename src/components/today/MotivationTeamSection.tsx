"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Crown, Flame, Medal, Settings2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TodayHabitPlusButton } from "@/components/today/TodayHabitPlusButton";
import { useLiveElapsed } from "@/components/compteurs/LiveCounterDisplay";
import {
  isCommonGroupShare,
  isImportableGroupShare,
  shareMembersTodayLabel,
  teamGroupSubtitle,
  type MotivationGroupShare,
  type MotivationGroupWithMembers,
  type QuitCounterShareLive,
  type ShareDayStats,
} from "@/lib/motivation-groups";
import { UserAvatar } from "@/components/profile/UserAvatar";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import { TodayHabitGlassCardRow } from "@/components/ui/TodayHabitGlassCardRow";
import { useToast } from "@/components/ui/ToastProvider";
import { EncourageMemberButtons } from "@/components/partage/EncourageMemberButtons";
import { useResolvedColorScheme } from "@/components/ThemeProvider";
import {
  habitEmojiRingPastelStyle,
} from "@/lib/habit-color-utils";
import { getHabitPastelAccent } from "@/lib/habit-pillars";
import { formatBestRecordMs, formatElapsedBadge } from "@/lib/quit-counter-utils";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { celebrateHabitCompletion } from "@/lib/habit-confetti";
import {
  resolveTodaySectionAccent,
} from "@/lib/today-surface-styles";

import {
  CLARTE,
  clarteCounterCardBorder,
  clarteCounterCardGradient,
} from "@/lib/clarte-palette";

import type { HabitRowData } from "@/types/today";

type MotivationTeamSectionProps = {
  group: MotivationGroupWithMembers;
  logDate: string;
  defaultOpen?: boolean;
  showCollectiveMotivation?: boolean;
  focus?: boolean;
  hasFlame?: boolean;
  accentByHabitId?: Map<string, string>;
  habitsById?: Map<string, HabitRowData>;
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

function ImportShareButton({
  busy,
  onImport,
}: {
  busy?: boolean;
  onImport: () => Promise<boolean>;
}) {
  return (
    <button
      type="button"
      className="today-team-import-btn shrink-0 rounded-lg border border-white/22 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-white/16 disabled:opacity-50"
      disabled={busy}
      onClick={(e) => {
        e.stopPropagation();
        void onImport();
      }}
    >
      Importer
    </button>
  );
}

function HabitShareRow({
  share,
  completed,
  stats,
  busy,
  onToggle,
  onImport,
}: {
  share: MotivationGroupShare;
  completed: boolean;
  stats?: ShareDayStats;
  busy?: boolean;
  onToggle: (next: boolean) => Promise<boolean>;
  onImport?: () => Promise<boolean>;
}) {
  const rowRef = useRef<HTMLLIElement>(null);
  const colorScheme = useResolvedColorScheme();
  const accent = getHabitPastelAccent(share.id);
  const isCommon = isCommonGroupShare(share);
  const importable = isImportableGroupShare(share);
  const allDone =
    stats != null && stats.member_count > 0 && stats.completed_count >= stats.member_count;
  const showComplete = completed || allDone;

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

  function handleCardKeyDown(e: React.KeyboardEvent) {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    void activate();
  }

  return (
    <TodayHabitGlassCardRow
      ref={rowRef}
      as="li"
      accentColor={accent}
      emoji={share.icon_emoji ?? "⭐"}
      emojiStyle={habitEmojiRingPastelStyle(accent, colorScheme)}
      title={share.title}
      subtitle={shareMembersTodayLabel(stats)}
      className={`habit-card ${
        isCommon ? "today-team-habit-row--actionable" : ""
      } ${showComplete ? "today-team-habit-row--done" : ""} ${busy ? "pointer-events-none opacity-60" : ""}`}
      shellProps={{
        role: isCommon ? "button" : undefined,
        tabIndex: isCommon && !busy ? 0 : undefined,
        onKeyDown: isCommon ? handleCardKeyDown : undefined,
      }}
      onBodyClick={
        isCommon
          ? (e) => {
              if ((e.target as HTMLElement).closest("[data-habit-action]")) return;
              void activate();
            }
          : undefined
      }
      trailing={
        isCommon ? (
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
        ) : importable && onImport ? (
          <ImportShareButton busy={busy} onImport={onImport} />
        ) : null
      }
    />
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
  busy,
  onImport,
}: {
  share: MotivationGroupShare;
  live?: QuitCounterShareLive;
  busy?: boolean;
  onImport: () => Promise<boolean>;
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
        <HabitEmojiDisplay emoji={share.icon_emoji ?? "🛡️"} size={21} />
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
      <ImportShareButton busy={busy} onImport={onImport} />
    </li>
  );
}

export function MotivationTeamSection({
  group,
  logDate,
  defaultOpen = false,
  showCollectiveMotivation = true,
  focus = false,
  hasFlame = false,
  accentByHabitId,
  habitsById,
  completedShareIds,
  shareStats,
  quitCounterLive,
  onShareValidated,
  onOpenSettings,
  onRefresh,
}: MotivationTeamSectionProps) {
  const { showToast } = useToast();
  const router = useRouter();
  const colorScheme = useResolvedColorScheme();
  const sectionRef = useRef<HTMLDivElement>(null);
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
    if (focus) return;
    setOpen(defaultOpen);
  }, [defaultOpen, focus]);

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
          showToast(json.error ?? "Impossible de valider", { type: "error" });
          return false;
        }
        onShareValidated(shareId, completed, wasCompleted);
        if (completed) {
          showToast("Habitude cochée ✓", { type: "success" });
        }
        onRefresh?.();
        return true;
      } catch {
        showToast("Connexion interrompue. Réessaie.", { type: "error" });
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

  const importShare = useCallback(
    async (shareId: string): Promise<boolean> => {
      setBusyShareId(shareId);
      try {
        const res = await fetch(`/api/groups/${group.id}/shares/${shareId}/import`, {
          method: "POST",
        });
        const json = (await res.json()) as {
          error?: string;
          kind?: string;
          habit?: { name: string };
          counter?: { name: string };
          block?: { title: string };
          habits?: { id: string; name: string }[];
        };
        if (!res.ok) {
          showToast(json.error ?? "Import impossible", { type: "error" });
          return false;
        }
        if (json.kind === "habit" && json.habit) {
          showToast(`« ${json.habit.name} » ajoutée à ton Today`);
        } else if (json.kind === "quit_counter" && json.counter) {
          showToast(`« ${json.counter.name} » ajouté à tes compteurs`);
        } else if (json.kind === "habit_group" && json.block) {
          const count = json.habits?.length ?? 0;
          showToast(
            `Groupe « ${json.block.title} » importé (${count} habitude${count > 1 ? "s" : ""})`,
          );
        } else {
          showToast("Élément importé");
        }
        onRefresh?.();
        router.refresh();
        return true;
      } catch {
        showToast("Connexion interrompue. Réessaie.", { type: "error" });
        return false;
      } finally {
        setBusyShareId(null);
      }
    },
    [group.id, onRefresh, router, showToast],
  );

  const detailsKey = `${group.id}-${defaultOpen ? "open" : "closed"}`;

  const sectionAccent = useMemo(() => {
    const primary = habitShares[0];
    const linkedHabits = habitShares
      .map((s) => (s.habit_id ? habitsById?.get(s.habit_id) : null))
      .filter((h): h is HabitRowData => h != null);
    return resolveTodaySectionAccent({
      sectionId: group.id,
      accentByHabitId,
      linkedHabitIds: habitShares.map((s) => s.habit_id),
      linkedHabits,
      fallbackEntityId: primary ? (primary.habit_id ?? primary.id) : undefined,
    });
  }, [habitShares, group.id, accentByHabitId, habitsById]);

  const sectionIconStyle = useMemo(
    () => habitEmojiRingPastelStyle(sectionAccent, colorScheme),
    [sectionAccent, colorScheme],
  );

  return (
    <div
      className={[
        "today-block-panel",
        open ? "today-block-panel--open" : "today-block-panel--collapsed",
      ].join(" ")}
    >
      <TodayHabitGlassCardRow
        key={detailsKey}
        ref={sectionRef}
        accentColor={sectionAccent}
        liquidKind="team"
        emoji={group.emoji}
        emojiStyle={sectionIconStyle}
        title={group.name}
        subtitle={teamGroupSubtitle(group.member_count)}
        shellProps={{ id: `today-team-${group.id}` }}
        bodyButtonProps={{ "aria-expanded": open }}
        onBodyClick={() => {
          triggerMotionHaptic("light", { key: "today-accordion" });
          setOpen((v) => !v);
        }}
        trailing={
          <>
            {hasFlame ? (
              <span
                className="today-action-btn relative z-10 flex items-center justify-center border-orange-400/25 bg-orange-500/15 text-orange-400"
                title="Un membre a terminé toutes ses tâches aujourd'hui"
              >
                <Flame className="h-4 w-4" aria-hidden />
              </span>
            ) : null}
            <TodayHabitPlusButton
              variant="chevron"
              expanded={open}
              ariaLabel={open ? "Replier l'équipe" : "Déplier l'équipe"}
              onClick={(e) => {
                e.stopPropagation();
                triggerMotionHaptic("light", { key: "today-accordion" });
                setOpen((v) => !v);
              }}
            />
          </>
        }
      />

      <div
        className={[
          "motion-accordion-content",
          open ? "motion-accordion-content--open" : "",
        ].join(" ")}
        aria-hidden={!open}
      >
        <div className="motion-accordion-content__inner today-team-panel">
          {showCollectiveMotivation ? (
            <>
              <div className="today-team-panel-head">
                <p className="today-team-section-label">Classement du jour</p>
                <div className="today-team-panel-actions">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerMotionHaptic("light");
                      onOpenSettings();
                    }}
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
                          <span className="ml-1 text-xs text-[var(--ts-muted)]">
                            (toi)
                          </span>
                        ) : null}
                        {member.today_pct >= 100 ? (
                          <Flame
                            className="ml-1 inline h-3.5 w-3.5 text-orange-400"
                            aria-hidden
                          />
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
                    {!member.is_you ? (
                      <EncourageMemberButtons
                        groupId={group.id}
                        targetUserId={member.user_id}
                        targetName={member.display_name}
                        compact
                      />
                    ) : null}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="today-team-panel-head">
              <p className="today-team-section-label">Équipe</p>
              <div className="today-team-panel-actions">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerMotionHaptic("light");
                    onOpenSettings();
                  }}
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
          )}

          {showCollectiveMotivation &&
          (habitShares.length > 0 || counterShares.length > 0) ? (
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
                    onImport={
                      isImportableGroupShare(share)
                        ? () => importShare(share.id)
                        : undefined
                    }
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
                    busy={busyShareId === share.id}
                    onImport={() => importShare(share.id)}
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
      </div>
    </div>
  );
}
