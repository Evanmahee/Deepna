"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { GoalTerm } from "@/types/goals";

import { glassInputClass } from "@/lib/glass";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

const inputClass = `${glassInputClass} placeholder:text-neutral-500`;

type CreateGoalModalProps = {
  open: boolean;
  onClose: () => void;
  initialTerm?: GoalTerm;
};

function CreateGoalModalForm({
  initialTerm,
  onClose,
}: {
  initialTerm: GoalTerm;
  onClose: () => void;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [term, setTerm] = useState<GoalTerm>(initialTerm);
  const [targetDate, setTargetDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useHideBottomNav();

  async function submit() {
    setErr(null);
    setLoading(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          term,
          target_date: targetDate || null,
        }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(j.error ?? "Erreur");
      }
      setTitle("");
      setDescription("");
      setTargetDate("");
      onClose();
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass-overlay motion-sheet-host fixed inset-0 z-50 flex flex-col justify-end" data-motion-phase="enter">
      <button
        type="button"
        className="flex-1 cursor-default"
        aria-label="Fermer"
        onClick={onClose}
      />
      <AppSheetBody expanded className="overflow-y-auto rounded-t-2xl px-4 pb-8 pt-4">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />
        <h3 className="mb-3 text-lg font-semibold text-white">Nouvel objectif</h3>
        <div className="space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Titre"
            className={inputClass}
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            rows={3}
            className={inputClass}
          />
          <div className="flex gap-2">
            {(["short", "mid", "long"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTerm(t)}
                className={`flex-1 rounded-xl border py-2 text-xs font-semibold ${
                  term === t
                    ? "border-primary/40 bg-primary/20 text-white"
                    : "glass-pill text-neutral-400"
                }`}
              >
                {t === "short" ? "Court" : t === "mid" ? "Moyen" : "Long"}
              </button>
            ))}
          </div>
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
            className={inputClass}
          />
          {err ? <p className="text-xs text-red-400">{err}</p> : null}
          <button
            type="button"
            disabled={loading || !title.trim()}
            onClick={() => void submit()}
            className="btn-primary w-full py-3 text-sm disabled:opacity-50"
          >
            {loading ? "…" : "Créer"}
          </button>
        </div>
      </AppSheetBody>
    </div>
  );
}

export function CreateGoalModal({
  open,
  onClose,
  initialTerm = "short",
}: CreateGoalModalProps) {
  if (!open) return null;
  return <CreateGoalModalForm key={initialTerm} initialTerm={initialTerm} onClose={onClose} />;
}
