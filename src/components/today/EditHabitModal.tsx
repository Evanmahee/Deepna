"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { HabitPillar, HabitRowData, HabitTrackingMode, TimeBlockRow } from "@/types/today";
import { HabitColorPicker } from "@/components/today/HabitColorPicker";
import { HabitDescriptionPicker } from "@/components/today/HabitDescriptionPicker";
import { HabitGroupPicker } from "@/components/today/HabitGroupPicker";
import { HabitIconPicker } from "@/components/today/HabitIconPicker";
import { HabitNotificationPicker } from "@/components/today/HabitNotificationPicker";
import { HabitPillarPicker } from "@/components/today/HabitPillarPicker";
import { EditHabitFormMain } from "@/components/today/EditHabitFormMain";
import { resolveHabitPillar } from "@/lib/habit-pillars";
import { formatNotifyTime } from "@/lib/habit-emojis";
import {
  ALL_NOTIFICATION_DAYS,
  type NotificationDayId,
} from "@/lib/notification-days";
import { habitColorLabel, normalizeHabitColor } from "@/lib/habit-colors";
import { confirmDestructiveAction } from "@/lib/confirm-destructive";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { useMounted } from "@/lib/use-mounted";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type EditHabitModalProps = {
  habit: HabitRowData | null;
  onClose: () => void;
};

type Panel = "main" | "icon" | "color" | "pillar" | "group" | "notifications" | "description";

export function EditHabitModal({ habit, onClose }: EditHabitModalProps) {
  const mounted = useMounted();
  if (!habit || !mounted) return null;
  return createPortal(
    <EditHabitModalForm key={habit.id} habit={habit} onClose={onClose} />,
    document.body,
  );
}

function EditHabitModalForm({
  habit,
  onClose,
}: {
  habit: HabitRowData;
  onClose: () => void;
}) {
  const router = useRouter();
  const [panel, setPanel] = useState<Panel>("main");
  const [title, setTitle] = useState(habit.name);
  const [emoji, setEmoji] = useState(habit.icon_emoji || "⭐");
  const [iconColor, setIconColor] = useState(() => normalizeHabitColor(habit.icon_color));
  const [pillar, setPillar] = useState<HabitPillar>(() =>
    resolveHabitPillar(habit.pillar, habit.id),
  );
  const [description, setDescription] = useState(habit.description ?? "");
  const [blockId, setBlockId] = useState(habit.time_block_id ?? "");
  const [newLabel, setNewLabel] = useState("Nouveau groupe");
  const [newStart, setNewStart] = useState("09:00");
  const [newEnd, setNewEnd] = useState("10:00");
  const [durationMinutes, setDurationMinutes] = useState<number | "">(
    habit.duration_minutes ?? "",
  );
  const [trackingMode, setTrackingMode] = useState<HabitTrackingMode>(
    habit.tracking_mode ?? "boolean",
  );
  const [targetValue, setTargetValue] = useState(habit.target_value ?? 1.5);
  const [unit, setUnit] = useState(habit.unit ?? "L");
  const [incrementStep, setIncrementStep] = useState(habit.increment_step ?? 0.25);
  const [timeBlocks, setTimeBlocks] = useState<TimeBlockRow[]>([]);
  const [notifyEnabled, setNotifyEnabled] = useState(false);
  const [notifyTime, setNotifyTime] = useState("09:00");
  const [notifyDays, setNotifyDays] = useState<NotificationDayId[]>([
    ...ALL_NOTIFICATION_DAYS,
  ]);
  const [notifyMessage, setNotifyMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useHideBottomNav();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    void (async () => {
      try {
        const [tbRes, notifRes] = await Promise.all([
          fetch("/api/time-blocks", { signal: controller.signal }),
          fetch(`/api/notifications/habit/${habit.id}`, { signal: controller.signal }),
        ]);
        if (cancelled) return;
        const tbJson = (await tbRes.json()) as { time_blocks?: TimeBlockRow[] };
        setTimeBlocks(tbJson.time_blocks ?? []);
        if (notifRes.ok) {
          const n = (await notifRes.json()) as {
            enabled?: boolean;
            scheduled_time?: string;
            days?: NotificationDayId[];
            message?: string;
          };
          setNotifyEnabled(n.enabled ?? false);
          setNotifyTime(n.scheduled_time ?? "09:00");
          setNotifyDays(n.days ?? [...ALL_NOTIFICATION_DAYS]);
          setNotifyMessage(n.message ?? "");
        }
      } catch {
        // non bloquant (fermeture modale, recompilation dev, réseau)
      }
    })();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [habit.id]);

  const groupLabel = useMemo(() => {
    if (!blockId) return "Aucun";
    const block = timeBlocks.find((b) => b.id === blockId);
    if (!block) return "Groupe";
    const blockEmoji = block.icon_emoji ? ` ${block.icon_emoji}` : "";
    return `${block.title}${blockEmoji}`;
  }, [blockId, timeBlocks]);

  const notifyLabel = notifyEnabled ? formatNotifyTime(notifyTime) : "Aucune";

  const colorLabel = habitColorLabel(normalizeHabitColor(iconColor));

  async function archiveHabit() {
    if (actionLoading) return;
    setErr(null);
    setActionLoading(true);
    try {
      const res = await fetch(`/api/habits/${habit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ archived: true }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(j.error ?? "Archivage impossible");
      onClose();
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setActionLoading(false);
    }
  }

  async function deleteHabit() {
    if (actionLoading) return;
    if (!confirmDestructiveAction("supprimer", "cette habitude")) {
      return;
    }
    setErr(null);
    setActionLoading(true);
    try {
      const res = await fetch(`/api/habits/${habit.id}`, { method: "DELETE" });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(j.error ?? "Suppression impossible");
      onClose();
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setActionLoading(false);
    }
  }

  async function submit() {
    setErr(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/habits/${habit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: title.trim(),
          icon_emoji: emoji.trim() || "⭐",
          icon_color: normalizeHabitColor(iconColor),
          pillar,
          description: description.trim() || null,
          time_block_id: blockId || null,
          duration_minutes:
            trackingMode === "duration" && durationMinutes !== ""
              ? Number(durationMinutes)
              : null,
          tracking_mode: trackingMode,
          ...(trackingMode === "measurable" || trackingMode === "duration"
            ? {
                target_value: targetValue,
                unit,
                increment_step: incrementStep,
              }
            : {}),
        }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(j.error ?? "Mise à jour impossible");

      const notifRes = await fetch(`/api/notifications/habit/${habit.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled: notifyEnabled,
          scheduled_time: notifyTime,
          days: notifyDays,
          message: notifyMessage.trim() || `${emoji} ${title.trim()}`,
        }),
      });
      const nj = (await notifRes.json()) as { error?: string };
      if (!notifRes.ok) throw new Error(nj.error ?? "Notifications impossible");

      onClose();
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }

  function handleHeaderLeft() {
    if (panel !== "main") {
      setPanel("main");
      return;
    }
    onClose();
  }

  const saveAndClose = () => {
    triggerMotionHaptic("light");
    void submit();
  };

  function cycleDuration() {
    setDurationMinutes((current) => {
      if (current === "") return 10;
      if (current === 10) return 25;
      if (current === 25) return 45;
      return "";
    });
  }

  let panelContent: ReactNode;

  if (panel === "icon") {
    panelContent = (
      <HabitIconPicker
        emoji={emoji}
        color={iconColor}
        name={title}
        onSelect={setEmoji}
        onBack={() => setPanel("main")}
        onSave={saveAndClose}
        saveDisabled={!title.trim()}
        saveLoading={loading || actionLoading}
      />
    );
  } else if (panel === "color") {
    panelContent = (
      <HabitColorPicker
        color={iconColor}
        emoji={emoji}
        name={title}
        onSelect={setIconColor}
        onBack={() => setPanel("main")}
        onSave={saveAndClose}
        saveDisabled={!title.trim()}
        saveLoading={loading || actionLoading}
      />
    );
  } else if (panel === "pillar") {
    panelContent = (
      <HabitPillarPicker
        pillar={pillar}
        onSelect={(p) => {
          setPillar(p);
          setPanel("main");
        }}
        onBack={() => setPanel("main")}
        onSave={saveAndClose}
        saveDisabled={!title.trim()}
        saveLoading={loading || actionLoading}
      />
    );
  } else if (panel === "group") {
    panelContent = (
      <HabitGroupPicker
        timeBlocks={timeBlocks}
        blockId={blockId}
        onBlockIdChange={setBlockId}
        onTimeBlocksChange={setTimeBlocks}
        newLabel={newLabel}
        setNewLabel={setNewLabel}
        newStart={newStart}
        setNewStart={setNewStart}
        newEnd={newEnd}
        setNewEnd={setNewEnd}
        onBack={() => setPanel("main")}
        onSave={saveAndClose}
        saveDisabled={!title.trim()}
        saveLoading={loading || actionLoading}
      />
    );
  } else if (panel === "notifications") {
    panelContent = (
      <HabitNotificationPicker
        enabled={notifyEnabled}
        onEnabledChange={setNotifyEnabled}
        time={notifyTime}
        onTimeChange={setNotifyTime}
        days={notifyDays}
        onDaysChange={setNotifyDays}
        message={notifyMessage || `${emoji} ${title}`.trim()}
        onMessageChange={setNotifyMessage}
        habitName={title}
        onBack={() => setPanel("main")}
        onSave={saveAndClose}
        saveDisabled={!title.trim()}
        saveLoading={loading || actionLoading}
      />
    );
  } else if (panel === "description") {
    panelContent = (
      <HabitDescriptionPicker
        description={description}
        onChange={setDescription}
        onBack={() => setPanel("main")}
        onSave={saveAndClose}
        saveDisabled={!title.trim()}
        saveLoading={loading || actionLoading}
      />
    );
  } else {
    panelContent = (
      <EditHabitFormMain
        title={title}
        onTitleChange={setTitle}
        emoji={emoji}
        colorLabel={colorLabel}
        iconColor={iconColor}
        pillar={pillar}
        groupLabel={groupLabel}
        groupMuted={!blockId}
        durationLabel={durationMinutes === "" ? "Aucune" : `${durationMinutes} min`}
        durationMuted={durationMinutes === ""}
        trackingMode={trackingMode}
        onTrackingModeChange={setTrackingMode}
        targetValue={targetValue}
        onTargetValueChange={setTargetValue}
        unit={unit}
        onUnitChange={setUnit}
        incrementStep={incrementStep}
        onIncrementStepChange={setIncrementStep}
        notifyLabel={notifyLabel}
        notifyMuted={!notifyEnabled}
        description={description}
        loading={loading || actionLoading}
        err={err}
        onHeaderLeft={handleHeaderLeft}
        onSubmit={() => void submit()}
        onIconClick={() => setPanel("icon")}
        onColorClick={() => setPanel("color")}
        onPillarClick={() => setPanel("pillar")}
        onGroupClick={() => setPanel("group")}
        onDurationClick={cycleDuration}
        onNotificationsClick={() => setPanel("notifications")}
        onDescriptionClick={() => setPanel("description")}
        onArchive={() => void archiveHabit()}
        onDelete={() => void deleteHabit()}
      />
    );
  }

  return (
    <div className="motion-sheet-host fixed inset-0 z-[250] flex flex-col justify-end" data-motion-phase="enter">
      <button
        type="button"
        className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
        aria-label="Fermer"
        onClick={onClose}
      />
      <AppSheetBody
        expanded
        className="flex w-full flex-col overflow-hidden rounded-t-[32px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {panelContent}
        </div>
      </AppSheetBody>
    </div>
  );
}
