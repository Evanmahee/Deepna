import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockGetStripe } = vi.hoisted(() => ({
  mockGetStripe: vi.fn(),
}));

const { mockCreateAdminClient } = vi.hoisted(() => ({
  mockCreateAdminClient: vi.fn(),
}));

vi.mock("@/lib/stripe", () => ({
  getStripe: mockGetStripe,
}));

vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: mockCreateAdminClient,
}));

import { POST } from "./route";

function makeRequest(body: string, signature: string | null = "sig_test") {
  const headers = new Headers();
  if (signature) headers.set("stripe-signature", signature);
  return new Request("https://app.example.com/api/stripe/webhook", {
    method: "POST",
    body,
    headers,
  });
}

function fakeAdminClient() {
  const update = vi.fn(() => ({ eq: vi.fn(async () => ({ data: null, error: null })) }));
  const select = vi.fn(() => ({
    eq: vi.fn(() => ({
      limit: vi.fn(async () => ({ data: [{ id: "user-1" }] })),
    })),
  }));
  return {
    from: vi.fn(() => ({ update, select })),
    _update: update,
    _select: select,
  };
}

describe("POST /api/stripe/webhook", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.STRIPE_WEBHOOK_SECRET = "whsec_test";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.clearAllMocks();
  });

  it("cas nominal : checkout.session.completed active l'abonnement du profil", async () => {
    const admin = fakeAdminClient();
    mockCreateAdminClient.mockReturnValue(admin);

    const event = {
      type: "checkout.session.completed",
      data: {
        object: {
          client_reference_id: "user-1",
          customer: "cus_123",
          subscription: "sub_123",
        },
      },
    };
    const constructEvent = vi.fn(() => event);
    mockGetStripe.mockReturnValue({ webhooks: { constructEvent } });

    const response = await POST(makeRequest(JSON.stringify({ any: "payload" })));
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json.received).toBe(true);
    expect(admin.from).toHaveBeenCalledWith("profiles");
    expect(admin._update).toHaveBeenCalledWith(
      expect.objectContaining({
        subscription_status: "active",
        stripe_customer_id: "cus_123",
        stripe_subscription_id: "sub_123",
      }),
    );
  });

  it("cas erreur de validation : signature manquante renvoie 400 sans vérifier l'événement", async () => {
    const constructEvent = vi.fn();
    mockGetStripe.mockReturnValue({ webhooks: { constructEvent } });

    const response = await POST(makeRequest(JSON.stringify({}), null));
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error).toBe("Signature manquante");
    expect(constructEvent).not.toHaveBeenCalled();
    expect(mockCreateAdminClient).not.toHaveBeenCalled();
  });

  it("cas erreur serveur : signature invalide renvoie 400 avec le message Stripe", async () => {
    const constructEvent = vi.fn(() => {
      throw new Error("Signature Stripe invalide");
    });
    mockGetStripe.mockReturnValue({ webhooks: { constructEvent } });

    const response = await POST(makeRequest(JSON.stringify({})));
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error).toBe("Signature Stripe invalide");
  });

  it("cas erreur serveur : STRIPE_WEBHOOK_SECRET absent renvoie 500 sans lire le body", async () => {
    delete process.env.STRIPE_WEBHOOK_SECRET;
    mockGetStripe.mockReturnValue({ webhooks: { constructEvent: vi.fn() } });

    const response = await POST(makeRequest(JSON.stringify({})));
    const json = await response.json();

    expect(response.status).toBe(500);
    expect(json.error).toBe("Webhook non configuré");
    expect(mockCreateAdminClient).not.toHaveBeenCalled();
  });
});
