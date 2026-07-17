"use client";

import { useCallback, useRef } from "react";
import { ChevronDown, ChevronUp, Clock, Folder, Pencil } from "lucide-react";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import {
  bumpTimeValue,
  formatGroupScheduleSummary,
  minutesFromTimelinePointer,
  minutesToTimeValue,
  timeRangePercents,
  timeToMinutes,
} from "@/lib/time-block-suggestions";

type NameFieldProps = {
  label: string;
  setLabel: (v: string) => void;
  iconEmoji?: string | null;
};

type ScheduleFieldProps = {
  start: string;
  setStart: (v: string) => void;
  end: string;
  setEnd: (v: string) => void;
};

const DAY_MINUTES = 24 * 60;
const MIN_RANGE_MINUTES = 15;

const DAY_MARKS = [
  { pct: 0, label: "0h" },
  { pct: 25, label: "6h" },
  { pct: 50, label: "12h" },
  { pct: 75, label: "18h" },
  { pct: 100, label: "24h" },
] as const;

function TimeStepper({
  value,
  onChange,
  ariaLabel,
}: {
  value: string;
  onChange: (v: string) => void;
  ariaLabel: string;
}) {
  return (
    <div className="group-edit-time-field">
      <Clock className="group-edit-time-field__clock" strokeWidth={2} aria-hidden />
      <input
        type="time"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="group-edit-time-field__input"
        aria-label={ariaLabel}
      />
      <div className="group-edit-time-field__steppers">
        <button
          type="button"
          className="group-edit-time-field__step"
          aria-label={`Augmenter ${ariaLabel}`}
          onClick={() => onChange(bumpTimeValue(value, 15))}
        >
          <ChevronUp className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>
        <button
          type="button"
          className="group-edit-time-field__step"
          aria-label={`Diminuer ${ariaLabel}`}
          onClick={() => onChange(bumpTimeValue(value, -15))}
        >
          <ChevronDown className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
}

function GroupTimeTimeline({
  start,
  end,
  onStartChange,
  onEndChange,
}: {
  start: string;
  end: string;
  onStartChange: (v: string) => void;
  onEndChange: (v: string) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const dragHandleRef = useRef<"start" | "end" | null>(null);

  const startM = timeToMinutes(start);
  const endM = timeToMinutes(end);
  const { startPct, endPct, spansMidnight } = timeRangePercents(start, end);

  const readMinutes = useCallback((clientX: number) => {
    const track = trackRef.current;
    if (!track) return 0;
    return minutesFromTimelinePointer(clientX, track.getBoundingClientRect());
  }, []);

  const commitStart = useCallback(
    (minutes: number) => {
      if (spansMidnight) {
        onStartChange(minutesToTimeValue(minutes));
        return;
      }
      const maxStart = endM - MIN_RANGE_MINUTES;
      onStartChange(minutesToTimeValue(Math.max(0, Math.min(maxStart, minutes))));
    },
    [spansMidnight, endM, onStartChange],
  );

  const commitEnd = useCallback(
    (minutes: number) => {
      if (spansMidnight) {
        onEndChange(minutesToTimeValue(minutes));
        return;
      }
      const minEnd = startM + MIN_RANGE_MINUTES;
      onEndChange(minutesToTimeValue(Math.max(minEnd, Math.min(DAY_MINUTES, minutes))));
    },
    [spansMidnight, startM, onEndChange],
  );

  const pickNearestHandle = useCallback(
    (minutes: number): "start" | "end" => {
      const distStart = Math.abs(minutes - startM);
      const distEnd = Math.abs(minutes - endM);
      return distStart <= distEnd ? "start" : "end";
    },
    [startM, endM],
  );

  const onTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest(".group-edit-timeline__handle")) return;
    e.preventDefault();
    const minutes = readMinutes(e.clientX);
    const handle = pickNearestHandle(minutes);
    dragHandleRef.current = handle;
    if (handle === "start") commitStart(minutes);
    else commitEnd(minutes);
    trackRef.current?.setPointerCapture(e.pointerId);
  };

  const onTrackPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragHandleRef.current) return;
    const minutes = readMinutes(e.clientX);
    if (dragHandleRef.current === "start") commitStart(minutes);
    else commitEnd(minutes);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragHandleRef.current) {
      dragHandleRef.current = null;
      trackRef.current?.releasePointerCapture(e.pointerId);
    }
  };

  const beginHandleDrag =
    (handle: "start" | "end") => (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      dragHandleRef.current = handle;
      e.currentTarget.setPointerCapture(e.pointerId);
    };

  const onHandlePointerMove =
    (handle: "start" | "end") => (e: React.PointerEvent<HTMLButtonElement>) => {
      if (dragHandleRef.current !== handle) return;
      const minutes = readMinutes(e.clientX);
      if (handle === "start") commitStart(minutes);
      else commitEnd(minutes);
    };

  const onHandlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragHandleRef.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  return (
    <div className="group-edit-timeline" role="group" aria-label="Plage horaire sur la journée">
      <div
        ref={trackRef}
        className="group-edit-timeline__track"
        onPointerDown={onTrackPointerDown}
        onPointerMove={onTrackPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="group-edit-timeline__dash" />
        {spansMidnight ? (
          <>
            <div
              className="group-edit-timeline__fill"
              style={{ left: `${startPct}%`, width: `${100 - startPct}%` }}
            />
            <div
              className="group-edit-timeline__fill"
              style={{ left: "0%", width: `${endPct}%` }}
            />
          </>
        ) : (
          <div
            className="group-edit-timeline__fill"
            style={{ left: `${startPct}%`, width: `${Math.max(0, endPct - startPct)}%` }}
          />
        )}
        <button
          type="button"
          role="slider"
          aria-label={`Heure de début : ${start}`}
          aria-valuemin={0}
          aria-valuemax={DAY_MINUTES}
          aria-valuenow={startM}
          className="group-edit-timeline__handle"
          style={{ left: `${startPct}%` }}
          onPointerDown={beginHandleDrag("start")}
          onPointerMove={onHandlePointerMove("start")}
          onPointerUp={onHandlePointerUp}
          onPointerCancel={onHandlePointerUp}
        />
        <button
          type="button"
          role="slider"
          aria-label={`Heure de fin : ${end}`}
          aria-valuemin={0}
          aria-valuemax={DAY_MINUTES}
          aria-valuenow={endM}
          className="group-edit-timeline__handle"
          style={{ left: `${endPct}%` }}
          onPointerDown={beginHandleDrag("end")}
          onPointerMove={onHandlePointerMove("end")}
          onPointerUp={onHandlePointerUp}
          onPointerCancel={onHandlePointerUp}
        />
      </div>
      <div className="group-edit-timeline__marks" aria-hidden>
        {DAY_MARKS.map((mark) => (
          <span
            key={mark.label}
            className="group-edit-timeline__mark"
            style={{ left: `${mark.pct}%` }}
          >
            {mark.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function EditGroupNameField({ label, setLabel, iconEmoji }: NameFieldProps) {
  const nameRef = useRef<HTMLInputElement>(null);

  return (
    <section className="group-edit-sheet__section">
      <p className="group-edit-sheet__section-label">Paramètres</p>
      <p className="group-edit-sheet__field-label">Nom du groupe</p>
      <div className="group-edit-name-row">
        <span className="group-edit-name-row__folder" aria-hidden>
          <Folder className="h-4 w-4" strokeWidth={2} />
        </span>
        {iconEmoji ? (
          <span className="group-edit-name-row__emoji" aria-hidden>
            <HabitEmojiDisplay emoji={iconEmoji} size={18} />
          </span>
        ) : null}
        <input
          ref={nameRef}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="group-edit-name-row__input"
          placeholder="Matin, Soir, Travail…"
        />
        <button
          type="button"
          className="group-edit-name-row__edit"
          aria-label="Modifier le nom"
          onClick={() => nameRef.current?.focus()}
        >
          <Pencil className="h-4 w-4" strokeWidth={2} />
        </button>
      </div>
    </section>
  );
}

export function EditGroupScheduleFields({
  start,
  setStart,
  end,
  setEnd,
}: ScheduleFieldProps) {
  return (
    <section className="group-edit-sheet__section">
      <p className="group-edit-sheet__section-label">Horaires</p>
      <div className="group-edit-schedule-grid">
        <label className="group-edit-schedule-col">
          <span className="group-edit-sheet__field-label">Début</span>
          <TimeStepper value={start} onChange={setStart} ariaLabel="Heure de début" />
        </label>
        <span className="group-edit-schedule-arrow" aria-hidden>
          →
        </span>
        <label className="group-edit-schedule-col">
          <span className="group-edit-sheet__field-label">Fin</span>
          <TimeStepper value={end} onChange={setEnd} ariaLabel="Heure de fin" />
        </label>
      </div>
      <GroupTimeTimeline
        start={start}
        end={end}
        onStartChange={setStart}
        onEndChange={setEnd}
      />
      <p className="group-edit-schedule-summary tabular-nums">
        {formatGroupScheduleSummary(start, end)}
      </p>
    </section>
  );
}

/** @deprecated Utiliser EditGroupNameField + EditGroupScheduleFields */
export function EditGroupSheetFields({
  label,
  setLabel,
  iconEmoji,
  start,
  setStart,
  end,
  setEnd,
}: NameFieldProps & ScheduleFieldProps) {
  return (
    <>
      <EditGroupNameField label={label} setLabel={setLabel} iconEmoji={iconEmoji} />
      <EditGroupScheduleFields start={start} setStart={setStart} end={end} setEnd={setEnd} />
    </>
  );
}
