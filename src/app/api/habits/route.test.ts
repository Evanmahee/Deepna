import { afterEach, describe, expect, it, vi } from "vitest";

const { mockCreateRouteHandlerClient } = vi.hoisted(() => ({
  mockCreateRouteHandlerClient: vi.fn(),
}));

vi.mock("@/lib/supabase/route-handler", () => ({
  createRouteHandlerClient: mockCreateRouteHandlerClient,
}));

import { GET, POST } from "./route";

function makeGetRequest(archived?: string) {
  const url = new URL("https://app.example.com/api/habits");
  if (archived) url.searchParams.set("archived", archived);
  return new Request(url, { method: "GET" });
}

function makePostRequest(body: unknown) {
  return new Request("https://app.example.com/api/habits", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

function thenable(result: { data: unknown; error: unknown }) {
  const q: Record<string, unknown> = {};
  q.eq = vi.fn(() => q);
  q.order = vi.fn(() => q);
  q.limit = vi.fn(() => q);
  q.maybeSingle = vi.fn(async () => result);
  q.then = (resolve: (v: unknown) => void) => resolve(result);
  return q;
}

function fakeSupabaseClient(options: {
  user?: { id: string } | null;
  listResult?: { data: unknown; error: unknown };
  maxRowResult?: { data: unknown; error: unknown };
  insertResult?: { data: unknown; error: unknown };
}) {
  const user = "user" in options ? options.user : { id: "user-1" };
  const listResult = options.listResult ?? { data: [], error: null };
  const maxRowResult = options.maxRowResult ?? { data: null, error: null };
  const insertResult =
    options.insertResult ?? { data: { id: "habit-1" }, error: null };

  return {
    auth: {
      getUser: vi.fn(async () => ({ data: { user } })),
    },
    from: vi.fn((table: string) => ({
      select: vi.fn(() =>
        table === "habits" ? thenable(listResult) : thenable(maxRowResult),
      ),
      insert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(async () => insertResult),
        })),
      })),
    })),
  };
}

describe("GET /api/habits", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("cas nominal : retourne les habitudes actives de l'utilisateur", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(
      fakeSupabaseClient({
        listResult: {
          data: [{ id: "h1", name: "Sport", icon_emoji: "🏃", icon_color: "#FF0000", time_block_id: null, sort_order: 0 }],
          error: null,
        },
      }),
    );

    const response = await GET(makeGetRequest());
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.habits).toHaveLength(1);
    expect(json.habits[0].name).toBe("Sport");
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
        listResult: { data: null, error: { message: "connection lost" } },
      }),
    );

    const response = await GET(makeGetRequest());
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.error).toBe("connection lost");
  });
});

describe("POST /api/habits", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("cas nominal : crée une habitude avec une couleur valide fournie", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(fakeSupabaseClient({}));

    const response = await POST(
      makePostRequest({ name: "Lecture", icon_color: "#22C55E" }),
    );
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.id).toBe("habit-1");
  });

  it("cas erreur de validation : nom manquant renvoie 400", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(fakeSupabaseClient({}));

    const response = await POST(makePostRequest({ icon_color: "#22C55E" }));
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error).toBe("Nom requis");
  });

  it("cas erreur serveur : échec d'insertion Supabase renvoie 500", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(
      fakeSupabaseClient({
        insertResult: { data: null, error: { message: "insert failed" } },
      }),
    );

    const response = await POST(
      makePostRequest({ name: "Lecture", icon_color: "#22C55E" }),
    );
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.error).toBe("insert failed");
  });
});
