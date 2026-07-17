type AuthErrorLike = {
  message?: string;
  code?: string;
  status?: number;
};

export function translateAuthError(error: AuthErrorLike | null | undefined): string {
  if (!error?.message) return "Une erreur est survenue.";

  const msg = error.message.toLowerCase();
  const code = error.code?.toLowerCase() ?? "";

  if (
    code === "user_already_exists" ||
    msg.includes("already registered") ||
    msg.includes("already been registered")
  ) {
    return "Un compte existe déjà avec cet email. Connecte-toi ou utilise « Mot de passe oublié ».";
  }

  if (
    msg.includes("invalid login credentials") ||
    msg.includes("invalid credentials")
  ) {
    return "Email ou mot de passe incorrect.";
  }

  if (msg.includes("email not confirmed")) {
    return "Confirme d'abord ton email via le lien reçu, ou demande un nouvel envoi.";
  }

  if (msg.includes("password") && msg.includes("least")) {
    return "Le mot de passe doit contenir au moins 6 caractères.";
  }

  if (msg.includes("rate limit") || msg.includes("too many")) {
    return "Trop de tentatives. Réessaie dans quelques minutes.";
  }

  if (msg.includes("signup is disabled")) {
    return "Les inscriptions sont temporairement désactivées.";
  }

  return error.message;
}

export function authCallbackRedirect(next: string): string {
  if (typeof window === "undefined") return "/auth/callback";
  const nextPath = next.startsWith("/") ? next : `/${next}`;
  return `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`;
}
