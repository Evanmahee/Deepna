import { describe, expect, it } from "vitest";
import {
  authRequiredMessage,
  isAuthApiError,
} from "@/lib/ensure-server-session";

describe("ensure-server-session", () => {
  it("détecte les erreurs d'authentification", () => {
    expect(isAuthApiError("Non authentifié")).toBe(true);
    expect(isAuthApiError("Erreur serveur")).toBe(false);
  });

  it("propose un message actionnable", () => {
    expect(authRequiredMessage()).toContain("session");
  });
});
