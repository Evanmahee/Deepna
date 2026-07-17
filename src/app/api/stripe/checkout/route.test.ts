import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockGetStripe, mockAppUrl } = vi.hoisted(() => ({
  mockGetStripe: vi.fn(),
  mockAppUrl: vi.fn(() => "https://app.example.com"),
}));

const { mockCreateRouteHandlerClient } = vi.hoisted(() => ({
  mockCreateRouteHandlerClient: vi.fn(),
}));

vi.mock("@/lib/stripe", () => ({
  getStripe: mockGetStripe,
  appUrl: mockAppUrl,
}));

vi.mock("@/lib/supabase/route-handler", () => ({
  createRouteHandlerClient: mockCreateRouteHandlerClient,
}));

import { POST } from "./route";

function makeRequest(body: unknown) {
  return new Request("https://app.example.com/api/stripe/checkout", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

function fakeSupabaseClient(options: {
  user?: { id: string; email?: string } | null;
  profile?: { stripe_customer_id: string | null } | null;
}) {
  const user =
    "user" in options ? options.user : { id: "user-1", email: "user@example.com" };
  const profile = options.profile ?? { stripe_customer_id: null };
  return {
    auth: {
      getUser: vi.fn(async () => ({ data: { user } })),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: vi.fn(async () => ({ data: profile })),
        })),
      })),
    })),
  };
}

describe("POST /api/stripe/checkout", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.STRIPE_PRICE_ID = "price_123";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.clearAllMocks();
  });

  it("cas nominal : crée une session checkout et retourne son url", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(fakeSupabaseClient({}));
    const sessionsCreate = vi.fn(async () => ({
      url: "https://checkout.stripe.com/session/abc",
    }));
    mockGetStripe.mockReturnValue({
      checkout: { sessions: { create: sessionsCreate } },
      promotionCodes: { list: vi.fn() },
    });

    const response = await POST(makeRequest({}));
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.url).toBe("https://checkout.stripe.com/session/abc");
    expect(sessionsCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "subscription",
        line_items: [{ price: "price_123", quantity: 1 }],
        client_reference_id: "user-1",
        allow_promotion_codes: true,
      }),
    );
  });

  it("cas erreur de validation : code promo invalide renvoie 400 sans créer de session", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(fakeSupabaseClient({}));
    const sessionsCreate = vi.fn();
    const promotionCodesList = vi.fn(async () => ({ data: [] }));
    mockGetStripe.mockReturnValue({
      checkout: { sessions: { create: sessionsCreate } },
      promotionCodes: { list: promotionCodesList },
    });

    const response = await POST(makeRequest({ promotion_code: "INEXISTANT" }));
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error).toBe("Code d'offre invalide ou expiré");
    expect(sessionsCreate).not.toHaveBeenCalled();
  });

  it("cas erreur serveur : utilisateur non authentifié renvoie 401", async () => {
    mockCreateRouteHandlerClient.mockResolvedValue(
      fakeSupabaseClient({ user: null }),
    );
    mockGetStripe.mockReturnValue({
      checkout: { sessions: { create: vi.fn() } },
      promotionCodes: { list: vi.fn() },
    });

    const response = await POST(makeRequest({}));
    const json = await response.json();

    expect(response.status).toBe(401);
    expect(json.error).toBe("Non authentifié");
  });

  it("cas erreur serveur : STRIPE_PRICE_ID absent renvoie 500 sans appeler Supabase", async () => {
    delete process.env.STRIPE_PRICE_ID;

    const response = await POST(makeRequest({}));
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.error).toBe("STRIPE_PRICE_ID non configuré");
    expect(mockCreateRouteHandlerClient).not.toHaveBeenCalled();
  });
});
