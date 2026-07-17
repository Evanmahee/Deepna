import { afterEach, describe, expect, it, vi } from "vitest";

const { mockCreateRouteHandlerClient } = vi.hoisted(() => ({
  mockCreateRouteHandlerClient: vi.fn(),
}));

vi.mock("@/lib/supabase/route-handler", () => ({
  createRouteHandlerClient: mockCreateRouteHandlerClient,
}));

import { GET, POST } from "./route";

function makeGetRequest(scope?: string) {
  const url = new URL("https://app.example.com/api/checkin/hourly");
  if (scope) url.searchParams.set("scope", scope);
  return new Request(url, { method: "GET" });
}

function makePostRequest(body: unknown) {
  return new Request("https://app.example.com/api/checkin/hourly", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

function fakeSupabaseClient(options: {
  user?: { id: string } | null;
  selectResult?: { data: unknown; error: unknown };
  insertResult?: { data: unknown; error: unknown };
}) {
  const user = "user" in options ? options.user : { id: "user-1" };
  const selectResult = options.selectResult ?? { data: [], error: null };
  const insertResult =
    options.insertResult ??
    ({
      data: {
        id: "checkin-1",
        user_id: "user-1",
        slot_hour: 10,
        note: null,
        mood: 2,
        productive: true,
        created_at: "2026-07-17T10:00:00.000Z",
      },
      error: null,
    } as { data: unknown; error: unknown });

  const query = {
    eq: vi.fn(() => query),
    gte: vi.fn(() => query),
    order: vi.fn(() => query),
    limit: vi.fn(() => query),
    then: (resolve: (v: unknown) => void) => resolve(selectResult),
  };

  return {
    auth: {
      getUser: vi.fn(async () => ({ data: { user } })),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => query),
      insert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(async () => insertResult),
        })),
      })),
    })),
  };
}

describe("GET /api/checkin/hourly", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("cas nominal : retourne la liste des check-ins de l'utilisateur", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(
      fakeSupabaseClient({
        selectResult: {
          data: [{ id: "c1", user_id: "user-1", slot_hour: 9, note: null, mood: 3, productive: true, created_at: "2026-07-17T09:00:00.000Z" }],
          error: null,
        },
      }),
    );

    const response = await GET(makeGetRequest("today"));
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.rows).toHaveLength(1);
    expect(json.rows[0].id).toBe("c1");
  });

  it("cas erreur de validation : utilisateur non authentifié renvoie 401", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(fakeSupabaseClient({ user: null }));

    const response = await GET(makeGetRequest());
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.error).toBe("Non authentifié");
  });

  it("cas erreur serveur : erreur Supabase renvoie 500", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(
      fakeSupabaseClient({
        selectResult: { data: null, error: { message: "connection lost", code: "500" } },
      }),
    );

    const response = await GET(makeGetRequest());
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.error).toBe("Impossible de charger les check-ins");
  });
});

describe("POST /api/checkin/hourly", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("cas nominal : crée un check-in et retourne la ligne normalisée", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(fakeSupabaseClient({}));

    const response = await POST(
      makePostRequest({ mood: 2, productive: true, note: "ça va", slot_hour: 10 }),
    );
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.id).toBe("checkin-1");
    expect(json.row.mood).toBe(2);
  });

  it("cas erreur de validation : mood hors de [1,2,3] renvoie 400", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(fakeSupabaseClient({}));

    const response = await POST(makePostRequest({ mood: 5, productive: true }));
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error).toBe("mood doit être 1, 2 ou 3");
  });

  it("cas erreur de validation : productive manquant renvoie 400", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(fakeSupabaseClient({}));

    const response = await POST(makePostRequest({ mood: 2 }));
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error).toBe("productive doit être true ou false");
  });

  it("cas erreur serveur : échec d'insertion Supabase renvoie 500", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(
      fakeSupabaseClient({
        insertResult: {
          data: null,
          error: { message: "column productive does not exist", code: "42703" },
        },
      }),
    );

    const response = await POST(makePostRequest({ mood: 2, productive: true }));
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.error).toBe("Impossible d'enregistrer le check-in");
  });
});
