"use client";

import { useState } from "react";
import { glassInputClass } from "@/lib/glass";
import { InlineAlert } from "@/components/ui/InlineAlert";

const MIN_LEN = 10;
const MAX_LEN = 2000;

type FeedbackSheetProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

export function FeedbackSheet({ open, onClose, onSuccess }: FeedbackSheetProps) {
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (!open) return null;

  const trimmed = message.trim();
  const canSubmit = trimmed.length >= MIN_LEN && trimmed.length <= MAX_LEN && !submitting;

  async function handleSubmit() {
    if (!canSubmit) return;
    setErr(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const json = (await res.json()) as { error?: string; migration_pending?: boolean };
      if (!res.ok) {
        throw new Error(json.error ?? "Envoi impossible");
      }
      setDone(true);
      onSuccess?.();
      window.setTimeout(() => onClose(), 1400);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Envoi impossible");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="glass-overlay fixed inset-0 z-[300] flex flex-col justify-end">
      <button type="button" className="flex-1" aria-label="Fermer" onClick={onClose} />
      <div className="glass-sheet-dark max-h-[85vh] overflow-y-auto rounded-t-2xl px-4 pb-8 pt-4">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" />

        {done ? (
          <div className="py-8 text-center">
            <p className="text-4xl" aria-hidden>
              ✨
            </p>
            <p className="mt-4 text-base font-semibold text-white">Merci pour ton retour</p>
            <p className="mt-2 text-sm text-white/45">
              On lit chaque suggestion pour faire évoluer Deepna.
            </p>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-semibold text-white">Suggérer une amélioration</h2>
            <p className="mt-1 text-sm leading-relaxed text-white/45">
              Qu&apos;est-ce qui manque ? Qu&apos;est-ce qu&apos;on pourrait modifier ou ajouter ?
            </p>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ex. J'aimerais pouvoir… / Ce serait mieux si… / Il manque…"
              maxLength={MAX_LEN}
              rows={6}
              className={`${glassInputClass} mt-4 w-full resize-none rounded-xl px-3 py-3 text-sm leading-relaxed placeholder:text-white/30`}
              autoFocus
            />

            <div className="mt-2 flex items-center justify-between px-0.5 text-xs text-white/35">
              <span>Minimum {MIN_LEN} caractères</span>
              <span className="tabular-nums">
                {trimmed.length}/{MAX_LEN}
              </span>
            </div>

            {err ? <InlineAlert message={err} /> : null}

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={submitting}
                className="flex-1 rounded-xl border border-white/10 py-3 text-sm text-white/70 disabled:opacity-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={!canSubmit}
                className="btn-primary flex-1 py-3 text-sm font-medium disabled:opacity-40"
              >
                {submitting ? "Envoi…" : "Envoyer"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
