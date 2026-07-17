import { describe, expect, it, vi, afterEach } from "vitest";
import type { NextRequest } from "next/server";

const { mockCreateServerClient } = vi.hoisted(() => ({
  mockCreateServerClient: vi.fn(),
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: mockCreateServerClient,
}));

import { POST } from "./route";

function makeRequest(body: unknown): NextRequest {
  return new Request("https://app.example.com/api/auth/sync", {
    method: "POST",
    body: JSON.stringify(body),
  }) as unknown as NextRequest;
}

function fakeSupabaseClient(options: {
  setSessionResult?: { data: { session: unknown }; error: unknown };
  getUserResult?: { data: { user: unknown }; error: unknown };
}) {
  return {
    auth: {
      setSession: vi.fn(
        async () =>
          options.setSessionResult ?? {
            data: { session: { access_token: "a" } },
            error: null,
          },
      ),
      getUser: vi.fn(
        async () =>
          options.getUserResult ?? { data: { user: { id: "user-1" } }, error: null },
      ),
    },
  };
}

describe("POST /api/auth/sync", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("cas nominal : tokens valides renvoie ok=true", async () => {
    mockCreateServerClient.mockReturnValue(fakeSupabaseClient({}));

    const response = await POST(
      makeRequest({ access_token: "access", refresh_token: "refresh" }),
    );
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.ok).toBe(true);
  });

  it("cas erreur de validation : body sans tokens retombe sur getUser et échoue si non authentifié", async () => {
    mockCreateServerClient.mockReturnValue(
      fakeSupabaseClient({ getUserResult: { data: { user: null }, error: null } }),
    );

    const response = await POST(makeRequest({}));
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.ok).toBe(false);
  });

  it("cas erreur serveur : session Supabase invalide renvoie 401 avec le message d'erreur", async () => {
    mockCreateServerClient.mockReturnValue(
      fakeSupabaseClient({
        setSessionResult: {
          data: { session: null },
          error: { message: "refresh token expiré" },
        },
      }),
    );

    const response = await POST(
      makeRequest({ access_token: "access", refresh_token: "refresh" }),
    );
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.ok).toBe(false);
    expect(json.error).toBe("refresh token expiré");
  });
});
