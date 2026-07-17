"use client";

import { useEffect, useState } from "react";
import { FieldHelpTip } from "@/components/checkin/FieldHelpTip";
import { CHECKIN_FIELD_HELP } from "@/lib/checkin-copy";
import { buildHourlyCheckinRowFromSubmit } from "@/lib/hourly-checkins";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { useFeedback } from "@/lib/use-feedback";
import { moodEmoji, type HourlyCheckinRow } from "@/types/hourly";

const MOODS: { v: 1 | 2 | 3 }[] = [{ v: 1 }, { v: 2 }, { v: 3 }];

function moodButtonClass(mood: 1 | 2 | 3, selected: boolean): string {
  const base =
    "flex flex-1 flex-col items-center gap-1 rounded-xl border py-3 text-2xl transition-all duration-200";

  if (!selected) {
    return `${base} border-white/10 bg-white/5 hover:bg-white/10`;
  }

  if (mood === 1) {
    return `${base} border-primary/35 bg-primary/10`;
  }
  if (mood === 3) {
    return `${base} border-emerald-500/50 bg-emerald-500/20`;
  }
  return `${base} border-white/30 bg-white/10`;
}

function productiveButtonClass(value: boolean, selected: boolean): string {
  const base =
    "flex flex-1 flex-col items-center gap-1 rounded-xl border py-3 text-2xl transition-all duration-200";

  if (!selected) {
    return `${base} border-white/10 bg-white/5 hover:bg-white/10`;
  }

  if (value) {
    return `${base} border-emerald-500/50 bg-emerald-500/20`;
  }
  return `${base} border-red-500/50 bg-red-500/20`;
}

const PRODUCTIVE_OPTIONS: { v: boolean; label: string }[] = [
  { v: true, label: "Productif" },
  { v: false, label: "Peu productif" },
];

type CheckinFormProps = {
  onSuccess: (row: HourlyCheckinRow) => void;
  /** Appelé au tap sur Envoyer (geste synchrone pour le sheet horaire). */
  onSubmitTap?: () => void;
};

export function CheckinForm({ onSuccess, onSubmitTap }: CheckinFormProps) {
  const { showError } = useFeedback();
  const [note, setNote] = useState("");
  const [mood, setMood] = useState<1 | 2 | 3>(2);
  const [productive, setProductive] = useState(true);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!success) {
      return;
    }
    const t = window.setTimeout(() => {
      setNote("");
      setMood(2);
      setProductive(true);
      setSuccess(false);
    }, 2000);
    return () => window.clearTimeout(t);
  }, [success]);

  async function send() {
    setErr(null);
    setSuccess(false);
    setLoading(true);
    try {
      const res = await fetch("/api/checkin/hourly", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: note.trim() || null, mood, productive }),
      });
      const j = (await res.json()) as {
        row?: Partial<HourlyCheckinRow> & { id?: string };
        id?: string;
        error?: string;
        supabase?: { message?: string };
      };
      if (!res.ok) {
        const parts: string[] = [];
        if (j.error) parts.push(j.error);
        if (j.supabase?.message) parts.push(j.supabase.message);
        throw new Error(parts.length > 0 ? parts.join(" — ") : "Erreur");
      }

      const responseId = j.row?.id ?? j.id;
      if (!responseId) {
        throw new Error("Réponse serveur invalide");
      }

      const savedRow = buildHourlyCheckinRowFromSubmit(
        { ...j.row, id: responseId },
        { note, mood, productive },
      );

      setSuccess(true);
      onSuccess(savedRow);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Erreur";
      setErr(message);
      showError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass rounded-xl p-4 shadow-sm">
      <p className="mb-3 text-sm font-medium text-neutral-400">Humeur</p>
      <div className="flex gap-2">
        {MOODS.map(({ v }) => (
          <button
            key={v}
            type="button"
            onClick={() => {
              triggerMotionHaptic("light");
              setMood(v);
            }}
            className={moodButtonClass(v, mood === v)}
            aria-label={`Humeur ${v}`}
            aria-pressed={mood === v}
          >
            {moodEmoji(v)}
          </button>
        ))}
      </div>
      <p className="mb-3 mt-4 text-sm font-medium text-neutral-400">Productif ?</p>
      <div className="flex gap-2">
        {PRODUCTIVE_OPTIONS.map(({ v, label }) => (
          <button
            key={String(v)}
            type="button"
            onClick={() => {
              triggerMotionHaptic("light");
              setProductive(v);
            }}
            className={productiveButtonClass(v, productive === v)}
            aria-label={label}
            aria-pressed={productive === v}
          >
            {v ? "👍" : "👎"}
          </button>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-1.5">
        <label
          htmlFor="checkin-note"
          className="text-sm font-medium text-neutral-300"
        >
          Qu&apos;as-tu fait cette heure ?
        </label>
        <FieldHelpTip text={CHECKIN_FIELD_HELP} />
      </div>
      <textarea
        id="checkin-note"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        rows={4}
        className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-white/30 focus:border-white/30 focus:outline-none"
        placeholder="Décris ce que tu as accompli…"
      />
      {success ? (
        <p className="mt-2 text-sm font-medium text-emerald-400" role="status">
          ✓ Enregistré !
        </p>
      ) : null}
      {err ? <p className="mt-2 text-xs text-red-400">{err}</p> : null}
      <button
        type="button"
        disabled={loading}
        onClick={() => {
          if (onSubmitTap) {
            onSubmitTap();
          } else {
            triggerMotionHaptic("light");
          }
          void send();
        }}
        className="mt-4 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-white hover:bg-primary-deep disabled:opacity-50"
      >
        {loading ? "Envoi…" : "Envoyer"}
      </button>
    </div>
  );
}
