"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { finalizeClientSession } from "@/lib/auth-session";
import { LoginTabSwitcher } from "@/components/login/LoginTabSwitcher";
import { LoginGoogleButton } from "@/components/login/LoginGoogleButton";
import {
  authCallbackRedirect,
  translateAuthError,
} from "@/lib/auth-messages";

type Mode = "signin" | "signup" | "forgot";

export function LoginCredentialsForm() {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [messageKind, setMessageKind] = useState<"error" | "success" | "info">("info");
  const [loading, setLoading] = useState(false);
  const [urlError] = useState(() => {
    if (typeof window === "undefined") return null;
    return new URLSearchParams(window.location.search).get("error");
  });

  useEffect(() => {
    if (!urlError) return;
    window.history.replaceState({}, "", "/login");
    setMessage(decodeURIComponent(urlError));
    setMessageKind("error");
  }, [urlError]);

  function switchMode(next: Mode) {
    setMode(next);
    setMessage(null);
    setPassword("");
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    const supabase = createClient();
    const trimmedEmail = email.trim().toLowerCase();

    try {
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
          redirectTo: authCallbackRedirect("/auth/reset-password"),
        });
        if (error) {
          setMessage(translateAuthError(error));
          setMessageKind("error");
          return;
        }
        setMessage(
          "Si un compte existe avec cet email, tu recevras un lien pour réinitialiser ton mot de passe.",
        );
        setMessageKind("success");
        return;
      }

      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: authCallbackRedirect("/"),
          },
        });

        if (error) {
          setMessage(translateAuthError(error));
          setMessageKind("error");
          if (
            error.message.toLowerCase().includes("already registered") ||
            error.code === "user_already_exists"
          ) {
            setMode("signin");
          }
          return;
        }

        if (data.session) {
          setMessage("Compte créé. Redirection…");
          setMessageKind("success");
          await finalizeClientSession("/onboarding");
          return;
        }

        setMessage(
          "Compte créé. Vérifie ta boîte mail et clique sur le lien de confirmation pour te connecter.",
        );
        setMessageKind("success");
        setMode("signin");
        setPassword("");
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setMessage(translateAuthError(error));
        setMessageKind("error");
        return;
      }

      if (!data.session) {
        setMessage(
          "Connexion refusée. Confirme ton email ou utilise « Mot de passe oublié ».",
        );
        setMessageKind("error");
        await supabase.auth.signOut();
        return;
      }

      setMessage("Connexion réussie. Redirection…");
      setMessageKind("success");
      await finalizeClientSession("/");
    } catch (error) {
      const detail =
        error instanceof Error ? error.message : "Erreur réseau ou serveur.";
      setMessage(`Connexion impossible : ${detail}`);
      setMessageKind("error");
    } finally {
      setLoading(false);
    }
  }

  const messageTone =
    messageKind === "error"
      ? "bg-red-50 text-red-700"
      : messageKind === "success"
        ? "bg-emerald-50 text-emerald-800"
        : "bg-indigo-50 text-indigo-800";

  return (
    <div className="login-card">
      <div className="flex flex-col gap-5">
        {mode === "forgot" ? (
          <div className="text-center">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Mot de passe oublié
            </h2>
            <p className="mt-1.5 text-sm leading-snug text-slate-600">
              Entre ton email pour recevoir un lien de réinitialisation.
            </p>
          </div>
        ) : (
          <LoginTabSwitcher
            mode={mode}
            onModeChange={(next) => switchMode(next)}
          />
        )}

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-email" className="text-sm font-semibold text-slate-700">
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="login-input"
              placeholder="toi@exemple.com"
            />
          </div>

          {mode !== "forgot" ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="login-password"
                  className="text-sm font-semibold text-slate-700"
                >
                  Mot de passe
                </label>
                {mode === "signin" ? (
                  <button
                    type="button"
                    className="shrink-0 text-xs font-semibold text-[#4d61ff]"
                    onClick={() => switchMode("forgot")}
                  >
                    Mot de passe oublié ?
                  </button>
                ) : null}
              </div>
              <input
                id="login-password"
                name="password"
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="login-input"
                placeholder="••••••••"
              />
            </div>
          ) : null}

          {message ? (
            <p
              className={`rounded-xl px-3 py-2.5 text-sm leading-snug ${messageTone}`}
              role="status"
            >
              {message}
            </p>
          ) : null}

          <button type="submit" disabled={loading} className="login-primary-btn">
            {loading
              ? "Chargement…"
              : mode === "forgot"
                ? "Envoyer le lien"
                : mode === "signup"
                  ? "Créer un compte"
                  : "Se connecter"}
          </button>

          {mode === "forgot" ? (
            <button
              type="button"
              className="w-full py-1 text-sm font-semibold text-slate-600"
              onClick={() => switchMode("signin")}
            >
              ← Retour à la connexion
            </button>
          ) : null}
        </form>

        {mode !== "forgot" ? (
          <>
            <div className="relative flex items-center justify-center">
              <span className="absolute inset-x-0 h-px bg-slate-200" aria-hidden />
              <span className="relative bg-white/90 px-2.5 text-[0.6875rem] font-bold uppercase tracking-[0.08em] text-slate-500">
                ou
              </span>
            </div>
            <LoginGoogleButton disabled={loading} />
          </>
        ) : null}
      </div>
    </div>
  );
}
