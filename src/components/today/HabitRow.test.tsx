// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { HabitRowData } from "@/types/today";

const { mockShowToast, mockAuthedFetch, mockRouterRefresh } = vi.hoisted(() => ({
  mockShowToast: vi.fn(),
  mockAuthedFetch: vi.fn(),
  mockRouterRefresh: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: mockRouterRefresh }),
}));

vi.mock("@/components/ui/ToastProvider", () => ({
  useToast: () => ({ showToast: mockShowToast }),
}));

vi.mock("@/components/ThemeProvider", () => ({
  useResolvedColorScheme: () => "dark",
}));

vi.mock("@/lib/ensure-server-session", async () => {
  const actual = await vi.importActual<typeof import("@/lib/ensure-server-session")>(
    "@/lib/ensure-server-session",
  );
  return {
    ...actual,
    authedFetch: mockAuthedFetch,
  };
});

vi.mock("@/lib/habit-confetti", () => ({
  celebrateHabitCompletion: vi.fn(),
}));

vi.mock("@/lib/motion-haptics", () => ({
  triggerMotionHaptic: vi.fn(),
}));

// Sheets/modals annexes non pertinents pour tester la carte + le toggle.
vi.mock("@/components/today/EditHabitModal", () => ({ EditHabitModal: () => null }));
vi.mock("@/components/today/HabitActionSheet", () => ({ HabitActionSheet: () => null }));
vi.mock("@/components/today/QuickEditHabitSheet", () => ({ QuickEditHabitSheet: () => null }));
vi.mock("@/components/today/HabitContextMenu", () => ({ HabitContextMenu: () => null }));
vi.mock("@/components/today/HabitDetailSheet", () => ({ HabitDetailSheet: () => null }));
vi.mock("@/components/today/HabitTimerOverlay", () => ({ HabitTimerOverlay: () => null }));
vi.mock("@/components/ui/TodayHabitGlassCard", () => ({
  TodayHabitGlassCard: ({
    children,
    trailing,
  }: {
    children: React.ReactNode;
    trailing?: React.ReactNode;
  }) => (
    <div data-testid="glass-card">
      {children}
      {trailing}
    </div>
  ),
}));

import { HabitRow } from "./HabitRow";

function makeHabit(overrides: Partial<HabitRowData> = {}): HabitRowData {
  return {
    id: "habit-1",
    user_id: "user-1",
    time_block_id: null,
    name: "Lecture",
    icon_emoji: "📖",
    habit_type: "good",
    description: null,
    icon_color: "#22C55E",
    tracking_mode: "boolean",
    target_value: null,
    unit: null,
    increment_step: null,
    missed_days_count: 0,
    archived: false,
    sort_order: 0,
    duration_minutes: null,
    ...overrides,
  };
}

function jsonResponse(body: unknown, ok = true, status = ok ? 200 : 400) {
  return { ok, status, json: async () => body } as Response;
}

describe("HabitRow", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("cas nominal : valider une habitude booléenne appelle l'API toggle et affiche un toast", async () => {
    mockAuthedFetch.mockResolvedValue(
      jsonResponse({ completed: true, value: 1 }),
    );
    const onCompletedChange = vi.fn();
    const user = userEvent.setup();

    render(
      <HabitRow
        habit={makeHabit()}
        logDate="2026-07-17"
        completedToday={false}
        onCompletedChange={onCompletedChange}
      />,
    );

    expect(screen.getByText("Lecture")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Valider l'habitude" }));

    await waitFor(() =>
      expect(mockAuthedFetch).toHaveBeenCalledWith(
        "/api/habits/log",
        expect.objectContaining({ method: "POST" }),
      ),
    );
    const [, init] = mockAuthedFetch.mock.calls[0]!;
    expect(JSON.parse(init.body as string)).toEqual({
      habitId: "habit-1",
      loggedOn: "2026-07-17",
      action: "toggle",
      value: undefined,
    });
    await waitFor(() => expect(onCompletedChange).toHaveBeenCalledWith(true));
    expect(mockShowToast).toHaveBeenCalledWith("Habitude cochée ✓");
  });

  it("cas erreur serveur : échec API restaure l'état précédent et affiche une erreur", async () => {
    mockAuthedFetch.mockResolvedValue(
      jsonResponse({ error: "Impossible d'enregistrer" }, false, 500),
    );
    const onCompletedChange = vi.fn();
    const user = userEvent.setup();

    render(
      <HabitRow
        habit={makeHabit()}
        logDate="2026-07-17"
        completedToday={false}
        onCompletedChange={onCompletedChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Valider l'habitude" }));

    await waitFor(() =>
      expect(mockShowToast).toHaveBeenCalledWith(
        "Impossible d'enregistrer",
        expect.objectContaining({ type: "error" }),
      ),
    );
    // Optimiste puis restauré à l'état initial (non complété) après l'échec.
    expect(onCompletedChange).toHaveBeenLastCalledWith(false);
  });

  it("cas mesurable : affiche la progression et incrémente au clic sur le bouton plus", async () => {
    mockAuthedFetch.mockResolvedValue(jsonResponse({ completed: false, value: 2 }));
    const onLogChange = vi.fn();
    const user = userEvent.setup();

    render(
      <HabitRow
        habit={makeHabit({
          tracking_mode: "measurable",
          target_value: 8,
          unit: "verre",
          increment_step: 1,
        })}
        logDate="2026-07-17"
        completedToday={false}
        currentValue={1}
        onLogChange={onLogChange}
      />,
    );

    expect(screen.getByText("Chaque jour, 1/8 verres")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ajouter une portion" }));

    await waitFor(() =>
      expect(mockAuthedFetch).toHaveBeenCalledWith(
        "/api/habits/log",
        expect.objectContaining({ method: "POST" }),
      ),
    );
    const [, init] = mockAuthedFetch.mock.calls[0]!;
    expect(JSON.parse(init.body as string)).toEqual({
      habitId: "habit-1",
      loggedOn: "2026-07-17",
      action: "increment",
      value: undefined,
    });
    await waitFor(() => expect(onLogChange).toHaveBeenCalledWith(2, false));
  });
});
