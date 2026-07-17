// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { HabitRowData } from "@/types/today";

const { mockRouterPush } = vi.hoisted(() => ({
  mockRouterPush: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockRouterPush }),
}));

vi.mock("@/components/ui/AppSheetShaderBackground", () => ({
  AppSheetShaderBackground: () => null,
}));

vi.mock("@/lib/habit-confetti", () => ({
  celebrateHabitCompletion: vi.fn(),
}));

vi.mock("@/lib/motion-haptics", () => ({
  triggerMotionHaptic: vi.fn(),
}));

vi.mock("@/components/today/HabitDurationDetailBody", () => ({
  HabitDurationDetailBody: ({ target, unit }: { target: number; unit: string }) => (
    <div data-testid="duration-body">
      Durée : cible {target} {unit}
    </div>
  ),
}));

import { HabitDetailSheet } from "./HabitDetailSheet";

function makeHabit(overrides: Partial<HabitRowData> = {}): HabitRowData {
  return {
    id: "habit-1",
    user_id: "user-1",
    time_block_id: null,
    name: "Boire de l'eau",
    icon_emoji: "💧",
    habit_type: "good",
    description: null,
    icon_color: "#3B82F6",
    tracking_mode: "measurable",
    target_value: 8,
    unit: "verre",
    increment_step: 1,
    missed_days_count: 0,
    archived: false,
    sort_order: 0,
    duration_minutes: null,
    ...overrides,
  };
}

describe("HabitDetailSheet", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("cas nul : habit=null ne rend rien", () => {
    const { container } = render(
      <HabitDetailSheet
        habit={null}
        currentValue={0}
        logDate="2026-07-17"
        onClose={vi.fn()}
        onChange={vi.fn()}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("cas mesurable nominal : incrémenter avec +1 verre appelle onChange avec la valeur cumulée", async () => {
    const onChange = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();

    render(
      <HabitDetailSheet
        habit={makeHabit()}
        currentValue={3}
        logDate="2026-07-17"
        onClose={vi.fn()}
        onChange={onChange}
      />,
    );

    expect(screen.getByText("Boire de l'eau")).toBeInTheDocument();
    expect(screen.getByText("3 / 8 verres")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "+1" }));

    await waitFor(() => expect(onChange).toHaveBeenCalledWith(4, false));
  });

  it("cas mesurable complété : objectif atteint désactive l'incrément et affiche l'état complet", async () => {
    const onChange = vi.fn().mockResolvedValue(undefined);

    render(
      <HabitDetailSheet
        habit={makeHabit()}
        currentValue={8}
        logDate="2026-07-17"
        onClose={vi.fn()}
        onChange={onChange}
      />,
    );

    expect(screen.getByText("Fait aujourd'hui")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Déjà fait aujourd'hui/ }),
    ).toBeDisabled();
  });

  it("cas durée : délègue le rendu à HabitDurationDetailBody avec la cible résolue", () => {
    render(
      <HabitDetailSheet
        habit={makeHabit({
          tracking_mode: "duration",
          target_value: 20,
          unit: "minutes",
          increment_step: 5,
        })}
        currentValue={0}
        logDate="2026-07-17"
        onClose={vi.fn()}
        onChange={vi.fn()}
      />,
    );

    expect(screen.getByTestId("duration-body")).toHaveTextContent(
      "Durée : cible 20 minutes",
    );
  });

  it("cas fermeture : clic sur le bouton Fermer appelle onClose", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(
      <HabitDetailSheet
        habit={makeHabit()}
        currentValue={0}
        logDate="2026-07-17"
        onClose={onClose}
        onChange={vi.fn()}
      />,
    );

    const closeButtons = screen.getAllByRole("button", { name: "Fermer" });
    await user.click(closeButtons[closeButtons.length - 1]!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
