// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const { mockShowToast, mockTriggerMotionHaptic } = vi.hoisted(() => ({
  mockShowToast: vi.fn(),
  mockTriggerMotionHaptic: vi.fn(),
}));

vi.mock("@/components/ui/ToastProvider", () => ({
  useToast: () => ({ showToast: mockShowToast }),
}));

vi.mock("@/lib/motion-haptics", () => ({
  triggerMotionHaptic: mockTriggerMotionHaptic,
}));

import { CheckinForm } from "./CheckinForm";

function jsonResponse(body: unknown, ok = true, status = ok ? 200 : 400) {
  return {
    ok,
    status,
    json: async () => body,
  } as Response;
}

describe("CheckinForm", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it("cas nominal : soumet humeur + productivité + note et appelle onSuccess", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({
        row: {
          id: "checkin-1",
          user_id: "user-1",
          slot_hour: 10,
          note: "Session focus",
          mood: 3,
          productive: true,
          created_at: "2026-07-17T10:00:00.000Z",
        },
        id: "checkin-1",
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const onSuccess = vi.fn();
    const user = userEvent.setup();

    render(<CheckinForm onSuccess={onSuccess} />);

    await user.click(screen.getByLabelText("Humeur 3"));
    await user.type(
      screen.getByLabelText("Qu'as-tu fait cette heure ?"),
      "Session focus",
    );
    await user.click(screen.getByRole("button", { name: "Envoyer" }));

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/checkin/hourly",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ note: "Session focus", mood: 3, productive: true }),
      }),
    );
    expect(onSuccess).toHaveBeenCalledWith(
      expect.objectContaining({ id: "checkin-1", mood: 3 }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Enregistré");
  });

  it("cas erreur de validation : réponse API 400 affiche le message d'erreur sans appeler onSuccess", async () => {
    const fetchMock = vi.fn(async () =>
      jsonResponse({ error: "productive doit être true ou false" }, false, 400),
    );
    vi.stubGlobal("fetch", fetchMock);
    const onSuccess = vi.fn();
    const user = userEvent.setup();

    render(<CheckinForm onSuccess={onSuccess} />);
    await user.click(screen.getByRole("button", { name: "Envoyer" }));

    await waitFor(() =>
      expect(screen.getByText("productive doit être true ou false")).toBeInTheDocument(),
    );
    expect(onSuccess).not.toHaveBeenCalled();
    expect(mockShowToast).toHaveBeenCalledWith(
      "productive doit être true ou false",
      expect.objectContaining({ type: "error" }),
    );
  });

  it("cas erreur serveur : fetch qui rejette affiche un message d'erreur générique", async () => {
    const fetchMock = vi.fn(async () => {
      throw new Error("network down");
    });
    vi.stubGlobal("fetch", fetchMock);
    const onSuccess = vi.fn();
    const user = userEvent.setup();

    render(<CheckinForm onSuccess={onSuccess} />);
    await user.click(screen.getByRole("button", { name: "Envoyer" }));

    await waitFor(() =>
      expect(screen.getByText("network down")).toBeInTheDocument(),
    );
    expect(onSuccess).not.toHaveBeenCalled();
  });
});
