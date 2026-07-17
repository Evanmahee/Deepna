"use client";

import { useState } from "react";
import { Heart, Sparkles, Zap } from "lucide-react";
import { authedFetch, formatApiError, toActionErrorMessage } from "@/lib/ensure-server-session";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { useFeedback } from "@/lib/use-feedback";

const ACTIONS = [
  { kind: "bravo" as const, label: "Bravo", Icon: Sparkles },
  { kind: "force" as const, label: "Force", Icon: Zap },
  { kind: "on_y_croit" as const, label: "On y croit", Icon: Heart },
];

type EncourageMemberButtonsProps = {
  groupId: string;
  targetUserId: string;
  targetName: string;
  compact?: boolean;
};

export function EncourageMemberButtons({
  groupId,
  targetUserId,
  targetName,
  compact = false,
}: EncourageMemberButtonsProps) {
  const { showToast, showError } = useFeedback();
  const [busyKind, setBusyKind] = useState<string | null>(null);
  const [sentKind, setSentKind] = useState<string | null>(null);

  async function send(kind: (typeof ACTIONS)[number]["kind"]) {
    if (busyKind) return;
    setBusyKind(kind);
    triggerMotionHaptic("medium");
    try {
      const res = await authedFetch(`/api/groups/${groupId}/encouragements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to_user_id: targetUserId, kind }),
      });
      const json = (await res.json()) as {
        error?: string;
        label?: string;
        migration_pending?: boolean;
      };
      if (!res.ok) {
        if (json.migration_pending) {
          throw new Error("Migration SQL encouragements à appliquer");
        }
        throw new Error(formatApiError(res, json.error, "Envoi impossible"));
      }
      setSentKind(kind);
      window.setTimeout(() => setSentKind(null), 1800);
      showToast(`Tu as encouragé ${targetName} — ${json.label ?? "Bravo"}`, {
        type: "success",
      });
    } catch (e) {
      showError(toActionErrorMessage(e));
    } finally {
      setBusyKind(null);
    }
  }

  return (
    <div
      className={[
        "encourage-member-actions",
        compact ? "" : "encourage-member-actions--full",
      ].join(" ")}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      {ACTIONS.map(({ kind, label, Icon }) => (
        <button
          key={kind}
          type="button"
          disabled={busyKind !== null}
          onClick={() => void send(kind)}
          className={[
            "encourage-member-btn",
            compact ? "encourage-member-btn--compact" : "encourage-member-btn--full",
            `encourage-member-btn--${kind}`,
            sentKind === kind ? "encourage-member-btn--sent" : "",
          ].join(" ")}
          aria-label={`${label} — ${targetName}`}
          title={label}
        >
          <Icon
            className={compact ? "h-3.5 w-3.5" : "h-3.5 w-3.5"}
            strokeWidth={2.2}
          />
          {!compact ? label : null}
        </button>
      ))}
    </div>
  );
}
