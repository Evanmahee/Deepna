"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { translateAuthError } from "@/lib/auth-messages";
import { createClient } from "@/lib/supabase/server";

export type AuthActionResult =
  | { ok: true; message: string; switchToSignIn?: boolean }
  | { ok: false; error: string; switchToSignIn?: boolean };

async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto =
    h.get("x-forwarded-proto") ??
    (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function signInAction(
  email: string,
  password: string,
): Promise<AuthActionResult | void> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    return { ok: false, error: translateAuthError(error) };
  }

  if (!data.session) {
    return {
      ok: false,
      error:
        "Connexion refusée. Confirme ton email ou utilise « Mot de passe oublié ».",
    };
  }

  redirect("/");
}

export async function signUpAction(
  email: string,
  password: string,
): Promise<AuthActionResult | void> {
  const supabase = await createClient();
  const origin = await requestOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/")}`,
    },
  });

  if (error) {
    const switchToSignIn =
      error.message.toLowerCase().includes("already registered") ||
      error.code === "user_already_exists";
    return {
      ok: false,
      error: translateAuthError(error),
      switchToSignIn,
    };
  }

  if (data.session) {
    redirect("/onboarding");
  }

  return {
    ok: true,
    message:
      "Compte créé. Vérifie ta boîte mail et clique sur le lien de confirmation pour te connecter.",
    switchToSignIn: true,
  };
}
