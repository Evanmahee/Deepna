"use client";

import { useEffect, useState } from "react";
import { MoreVertical, Plus, Trash2, X } from "lucide-react";
import {
  GROUP_EMOJI_OPTIONS,
  type MotivationGroupShare,
  type MotivationGroupWithMembers,
} from "@/lib/motivation-groups";
import { UserAvatar } from "@/components/profile/UserAvatar";
import { useFeedback } from "@/lib/use-feedback";
import { confirmDestructiveAction } from "@/lib/confirm-destructive";
import { confirm, soft, triggerHaptic, warning } from "@/lib/haptics";
import { CreateHabitModal } from "@/components/today/CreateHabitModal";
import { CreateCounterModal } from "@/components/compteurs/CreateCounterModal";

type EditMotivationTeamSheetProps = {
  group: MotivationGroupWithMembers | null;
  onClose: () => void;
  onUpdated: () => void;
};

function canRemoveShare(
  share: MotivationGroupShare,
  viewerId: string | undefined,
  isGroupOwner: boolean,
): boolean {
  if (!viewerId) return false;
  return share.created_by === viewerId || isGroupOwner;
}

function shareVisualKind(
  share: MotivationGroupShare,
): "counter" | "habit" | "group" {
  if (share.share_kind === "quit_counter") return "counter";
  if (share.share_kind === "habit_group") return "group";
  return "habit";
}

function shareKindShortLabel(share: MotivationGroupShare): string {
  const kind = shareVisualKind(share);
  if (kind === "counter") return "Compteur";
  if (kind === "group") return "Groupe";
  return "Habitude";
}

function IosToggle({
  checked,
  disabled,
  onChange,
  label,
}: {
  checked: boolean;
  disabled?: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`team-settings-toggle ${checked ? "team-settings-toggle--on" : ""}`}
    >
      <span className="team-settings-toggle-knob" aria-hidden />
    </button>
  );
}

export function EditMotivationTeamSheet({
  group,
  onClose,
  onUpdated,
}: EditMotivationTeamSheetProps) {
  const { showToast, showError } = useFeedback();
  const [name, setName] = useState("");
  const [emoji, setEmoji] = useState("🔥");
  const [notifyPeers, setNotifyPeers] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [settingsAvailable, setSettingsAvailable] = useState(true);
  const [createHabitOpen, setCreateHabitOpen] = useState(false);
  const [createCounterOpen, setCreateCounterOpen] = useState(false);
  const [memberMenuId, setMemberMenuId] = useState<string | null>(null);

  const open = Boolean(group);

  useEffect(() => {
    if (!group) return;
    setName(group.name);
    setEmoji(group.emoji);
    setCreateHabitOpen(false);
    setCreateCounterOpen(false);
    setMemberMenuId(null);
  }, [group]);

  useEffect(() => {
    if (!group) return;
    let cancelled = false;
    const controller = new AbortController();
    setSettingsLoading(true);
    void (async () => {
      try {
        const settingsRes = await fetch(`/api/groups/${group.id}/settings`, {
          signal: controller.signal,
        });
        if (cancelled) return;

        const settingsJson = (await settingsRes.json()) as {
          settings?: { notify_peer_complete?: boolean };
        };
        if (settingsRes.ok) {
          setSettingsAvailable(true);
          setNotifyPeers(settingsJson.settings?.notify_peer_complete ?? true);
        } else {
          setSettingsAvailable(false);
        }
      } catch {
        if (!cancelled) setSettingsAvailable(false);
      } finally {
        if (!cancelled) setSettingsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [group]);

  const viewerId = group?.members.find((m) => m.is_you)?.user_id;
  const isGroupOwner = viewerId === group?.owner_id;

  if (!open || !group) return null;

  const canEditName = isGroupOwner;

  async function shareCreatedHabit(habitId: string) {
    triggerHaptic(confirm);
    const res = await fetch(`/api/groups/${group!.id}/shares`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ share_kind: "existing_habit", habit_id: habitId }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) throw new Error(json.error ?? "Erreur");
    showToast("Habitude ajoutée au groupe");
    onUpdated();
  }

  async function shareCreatedCounter(counterId: string) {
    triggerHaptic(confirm);
    const res = await fetch(`/api/groups/${group!.id}/shares`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        share_kind: "quit_counter",
        quit_counter_ids: [counterId],
      }),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) throw new Error(json.error ?? "Erreur");
    showToast("Compteur ajouté au groupe");
    onUpdated();
  }

  async function removeShare(share: MotivationGroupShare) {
    if (!canRemoveShare(share, viewerId, isGroupOwner)) return;
    if (!confirmDestructiveAction("retirer", `« ${share.title} » du groupe`)) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/groups/${group!.id}/shares/${share.id}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Erreur");
      showToast("Retiré du groupe");
      onUpdated();
    } catch (e) {
      showError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  async function expelMember(userId: string, displayName: string) {
    if (!canEditName) return;
    setMemberMenuId(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/groups/${group!.id}/members/${userId}`, {
        method: "DELETE",
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Erreur");
      showToast(`${displayName} a été retiré(e)`);
      onUpdated();
    } catch (e) {
      showError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  function handleExpelMember(userId: string, displayName: string) {
    if (!confirmDestructiveAction("retirer", `${displayName} du groupe`)) return;
    triggerHaptic(warning);
    void expelMember(userId, displayName);
  }

  function handleLeaveGroup() {
    if (!confirmDestructiveAction("quitter", "cette équipe")) return;
    triggerHaptic(warning);
    void leaveGroup();
  }

  async function leaveGroup() {
    setSaving(true);
    try {
      const res = await fetch(`/api/groups/${group!.id}`, { method: "DELETE" });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error ?? "Erreur");
      showToast("Tu as quitté l'équipe");
      onUpdated();
      onClose();
    } catch (e) {
      showError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  function copyInviteCode() {
    triggerHaptic(confirm);
    void (async () => {
      try {
        await navigator.clipboard.writeText(group!.invite_code);
        showToast("Code d'invitation copié");
      } catch {
        showToast(group!.invite_code);
      }
    })();
  }

  function handleSaveAll() {
    triggerHaptic(soft);
    void saveAll();
  }

  async function saveAll() {
    setSaving(true);
    try {
      const tasks: Array<{ label: string; promise: Promise<Response> }> = [];

      if (canEditName && (name.trim() !== group!.name || emoji !== group!.emoji)) {
        const trimmed = name.trim();
        if (trimmed.length < 2) {
          showToast("Nom trop court");
          setSaving(false);
          return;
        }
        tasks.push({
          label: "groupe",
          promise: fetch(`/api/groups/${group!.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: trimmed, emoji }),
          }),
        });
      }

      if (settingsAvailable) {
        tasks.push({
          label: "notifications",
          promise: fetch(`/api/groups/${group!.id}/settings`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ notify_peer_complete: notifyPeers }),
          }),
        });
      }

      if (tasks.length === 0) {
        if (!settingsAvailable && notifyPeers !== true) {
          showToast("Réglages notifications indisponibles — migration SQL requise");
        } else {
          showToast("Aucune modification");
        }
        setSaving(false);
        return;
      }

      const results = await Promise.all(
        tasks.map(async (task) => ({
          label: task.label,
          res: await task.promise,
        })),
      );

      const failures = results.filter(({ res }) => !res.ok);
      if (failures.length === results.length) {
        const json = (await failures[0]!.res.json()) as { error?: string };
        throw new Error(json.error ?? "Erreur");
      }

      if (failures.length > 0) {
        const json = (await failures[0]!.res.json()) as { error?: string };
        showToast(json.error ?? "Une partie n'a pas pu être enregistrée");
      } else {
        showToast("Modifications enregistrées");
      }

      onUpdated();
      onClose();
    } catch (e) {
      showError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/60"
        aria-label="Fermer"
        onClick={onClose}
      />
      <div className="team-settings-sheet">
        <header className="team-settings-header">
          <span className="team-settings-header__icon" aria-hidden>
            {group.emoji}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="team-settings-header__title truncate">{group.name}</h2>
            <p className="team-settings-header__subtitle">Réglages de l&apos;équipe</p>
          </div>
          <button
            type="button"
            className="team-settings-close"
            onClick={onClose}
            aria-label="Fermer"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </header>

        <section className="team-settings-section">
          <p className="team-settings-section-label">Habitudes & compteurs</p>
          {group.shares.length > 0 ? (
            <ul className="team-settings-shares">
              {group.shares.map((share) => {
                const visual = shareVisualKind(share);
                const removable = canRemoveShare(share, viewerId, isGroupOwner);
                return (
                  <li
                    key={share.id}
                    className={`team-settings-share-row team-settings-share-row--${visual}`}
                  >
                    <span
                      className={`team-settings-share-icon team-settings-share-icon--${visual}`}
                      aria-hidden
                    >
                      {share.icon_emoji ?? "⭐"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="team-settings-share-title truncate">{share.title}</p>
                      <p
                        className={`team-settings-share-kind team-settings-share-kind--${visual}`}
                      >
                        {shareKindShortLabel(share)}
                      </p>
                    </div>
                    {removable ? (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => void removeShare(share)}
                        className="team-settings-share-remove"
                        aria-label={`Retirer ${share.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="team-settings-empty">Aucun élément dans ce groupe.</p>
          )}
        </section>

        <section className="team-settings-section">
          <p className="team-settings-section-label">Ajouter au groupe</p>
          <div className="team-settings-add-grid team-settings-add-grid--two">
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                triggerHaptic(confirm);
                setCreateHabitOpen(true);
              }}
              className="team-settings-add-btn team-settings-add-btn--habit"
            >
              <span className="team-settings-add-btn__icon" aria-hidden>
                <Plus className="h-4 w-4" strokeWidth={2} />
              </span>
              <span className="team-settings-add-btn__label">Habitude</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => {
                triggerHaptic(confirm);
                setCreateCounterOpen(true);
              }}
              className="team-settings-add-btn team-settings-add-btn--counter"
            >
              <span className="team-settings-add-btn__icon" aria-hidden>
                <Plus className="h-4 w-4" strokeWidth={2} />
              </span>
              <span className="team-settings-add-btn__label">Compteur</span>
            </button>
          </div>
        </section>

        {canEditName ? (
          <section className="team-settings-section">
            <p className="team-settings-section-label">Nom & emoji</p>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              className="team-settings-name-input"
              aria-label="Nom du groupe"
            />
            <div className="team-settings-emoji-grid">
              {GROUP_EMOJI_OPTIONS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`team-settings-emoji-btn ${
                    emoji === e ? "team-settings-emoji-btn--selected" : ""
                  }`}
                  aria-label={`Emoji ${e}`}
                  aria-pressed={emoji === e}
                >
                  {e}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <section className="team-settings-section">
          <p className="team-settings-section-label">Notifications</p>
          <div className="team-settings-toggle-row">
            <span className="team-settings-toggle-label">
              Alerte quand un membre termine ses tâches
            </span>
            <IosToggle
              checked={notifyPeers}
              disabled={settingsLoading || saving || !settingsAvailable}
              onChange={setNotifyPeers}
              label="Alerte quand un membre termine ses tâches"
            />
          </div>
          {!settingsLoading && !settingsAvailable ? (
            <p className="team-settings-hint">
              Réglages indisponibles — exécute la migration SQL des équipes dans Supabase.
            </p>
          ) : null}
        </section>

        <section className="team-settings-section">
          <div className="team-settings-members-head">
            <p className="team-settings-section-label">
              Membres · {group.member_count}
            </p>
            <button
              type="button"
              onClick={copyInviteCode}
              className="team-settings-invite"
            >
              Inviter
            </button>
          </div>
          <ul className="team-settings-members">
            {group.members.map((member) => {
              const isOwner = member.user_id === group.owner_id;
              const showMenu = canEditName && !member.is_you && !isOwner;
              return (
                <li
                  key={member.user_id}
                  className={`team-settings-member-row ${
                    member.is_you ? "team-settings-member-row--you" : ""
                  }`}
                >
                  <UserAvatar
                    name={member.display_name}
                    avatarUrl={member.avatar_url}
                    size={32}
                    highlight={member.is_you}
                  />
                  <p className="team-settings-member-name truncate">
                    {member.display_name}
                    {member.is_you ? (
                      <span className="text-[var(--ts-muted)]"> (toi)</span>
                    ) : null}
                  </p>
                  {isOwner ? (
                    <span className="team-settings-creator-badge">Créateur</span>
                  ) : showMenu ? (
                    <div className="team-settings-member-menu">
                      <button
                        type="button"
                        className="team-settings-member-menu-btn"
                        aria-label={`Options pour ${member.display_name}`}
                        onClick={() =>
                          setMemberMenuId((id) =>
                            id === member.user_id ? null : member.user_id,
                          )
                        }
                      >
                        <MoreVertical className="h-4 w-4" strokeWidth={2} />
                      </button>
                      {memberMenuId === member.user_id ? (
                        <div className="team-settings-member-menu-pop">
                          <button
                            type="button"
                            disabled={saving}
                            className="team-settings-member-menu-item"
                            onClick={() =>
                              handleExpelMember(member.user_id, member.display_name)
                            }
                          >
                            Retirer du groupe
                          </button>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>

        <div className="team-settings-actions">
          <button
            type="button"
            disabled={saving}
            onClick={handleLeaveGroup}
            className="team-settings-leave"
          >
            Quitter l&apos;équipe
          </button>
          <button
            type="button"
            disabled={settingsLoading || saving}
            onClick={handleSaveAll}
            className="team-settings-save"
          >
            Enregistrer les modifications
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="team-settings-close-bottom"
          >
            Fermer
          </button>
        </div>
      </div>
    </div>

    <CreateHabitModal
      open={createHabitOpen}
      onClose={() => setCreateHabitOpen(false)}
      skipPostGroupStep
      onHabitCreated={async (habit) => {
        try {
          await shareCreatedHabit(habit.id);
        } catch (e) {
          showError(e instanceof Error ? e.message : "Erreur");
        }
      }}
    />
    <CreateCounterModal
      open={createCounterOpen}
      onClose={() => setCreateCounterOpen(false)}
      onCounterCreated={async (counter) => {
        try {
          await shareCreatedCounter(counter.id);
        } catch (e) {
          showError(e instanceof Error ? e.message : "Erreur");
        }
      }}
    />
    </>
  );
}
