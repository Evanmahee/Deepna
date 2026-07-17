"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { translateAuthError } from "@/lib/auth-messages";
import { glassInputClass } from "@/lib/glass";

const inputClass = `${glassInputClass} py-2.5 outline-none`;

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (password.length < 6) {
      setMessage("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (password !== confirm) {
      setMessage("Les mots de passe ne correspondent pas.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setMessage(translateAuthError(error));
        return;
      }
      setMessage("Mot de passe mis à jour. Redirection…");
      window.setTimeout(() => {
        router.replace("/");
        router.refresh();
      }, 800);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-full flex-1 flex-col items-center justify-center px-4 py-12 pt-safe pb-safe">
      <div className="mb-8 w-full max-w-sm text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-white">Nouveau mot de passe</h1>
        <p className="mt-2 text-sm text-neutral-400">
          Choisis un nouveau mot de passe pour ton compte Deepna.
        </p>
      </div>

      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-600">
            Nouveau mot de passe
          </label>
          <input
            id="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="confirm" className="mb-1 block text-sm font-medium text-slate-600">
            Confirmer
          </label>
          <input
            id="confirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={inputClass}
          />
        </div>

        {message ? (
          <p className="text-sm text-slate-600" role="status">
            {message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-neutral-900 px-4 py-3 text-sm font-semibold text-white shadow-md disabled:opacity-60"
        >
          {loading ? "Enregistrement…" : "Enregistrer le mot de passe"}
        </button>
      </form>
    </div>
  );
}
