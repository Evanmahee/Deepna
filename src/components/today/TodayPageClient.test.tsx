// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { HabitRowData, TimeBlockRow } from "@/types/today";

const { mockShowToast } = vi.hoisted(() => ({
  mockShowToast: vi.fn(),
}));

vi.mock("@/components/ui/ToastProvider", () => ({
  useToast: () => ({ showToast: mockShowToast }),
}));

// Header/calendrier/cartes : hors périmètre, remplacés par des stubs légers.
vi.mock("@/components/today/TodayPageHeader", () => ({
  TodayPageHeader: ({
    searchQuery,
    onSearchQueryChange,
  }: {
    searchQuery: string;
    onSearchQueryChange: (q: string) => void;
  }) => (
    <input
      aria-label="Rechercher une habitude"
      value={searchQuery}
      onChange={(e) => onSearchQueryChange(e.target.value)}
    />
  ),
}));
vi.mock("@/components/today/DateStrip", () => ({
  DateStrip: () => <div data-testid="date-strip" />,
}));
vi.mock("@/components/today/TodayHeaderProgressBar", () => ({
  TodayHeaderProgressBar: () => null,
}));
vi.mock("@/components/today/TodayHeaderStatsCard", () => ({
  TodayHeaderStatsCard: () => null,
}));
vi.mock("@/components/today/PremiumUnlockCard", () => ({
  PremiumUnlockCard: () => null,
}));
vi.mock("@/components/today/MotivationTeamSection", () => ({
  MotivationTeamSection: () => null,
}));
vi.mock("@/components/today/TodoPinnedSection", () => ({
  TodoPinnedSection: () => null,
}));
vi.mock("@/components/today/EditMotivationTeamSheet", () => ({
  EditMotivationTeamSheet: () => null,
}));
vi.mock("@/components/today/CreateGroupModal", () => ({
  CreateGroupModal: () => null,
}));
vi.mock("@/components/today/CreateHabitModal", () => ({
  CreateHabitModal: () => null,
}));
vi.mock("@/components/today/EditGroupModal", () => ({
  EditGroupModal: () => null,
}));
vi.mock("@/components/checkin/CheckinHourlySheet", () => ({
  CheckinHourlySheet: () => null,
}));
vi.mock("@/components/today/VacationModeBanner", () => ({
  VacationModeBanner: () => <div data-testid="vacation-banner" />,
}));

// TimeBlockSection : stub qui expose les noms d'habitudes reçues, pour vérifier
// que TodayPageClient délègue correctement le groupement/filtrage.
vi.mock("@/components/today/TimeBlockSection", () => ({
  TimeBlockSection: ({
    block,
    habits,
  }: {
    block: { title: string } | null;
    habits: HabitRowData[];
  }) => (
    <div data-testid={`block-${block?.title ?? "unassigned"}`}>
      {habits.map((h) => (
        <span key={h.id}>{h.name}</span>
      ))}
    </div>
  ),
}));

import { TodayPageClient } from "./TodayPageClient";

function makeHabit(overrides: Partial<HabitRowData> = {}): HabitRowData {
  return {
    id: `habit-${Math.random()}`,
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

function jsonResponse(body: unknown, ok = true) {
  return { ok, json: async () => body } as Response;
}

describe("TodayPageClient", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it("cas nominal : aucune habitude ni groupe affiche l'état vide d'onboarding", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ groups: [], activities: [] })),
    );

    render(
      <TodayPageClient
        logDate="2026-07-17"
        timeBlocks={[]}
        habits={[]}
        logsByHabitId={{}}
        streakByHabitId={{}}
        completionByDay={{}}
      />,
    );

    expect(
      screen.getByText("Commence par créer ton premier groupe d'habitudes"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Créer mon premier groupe" }),
    ).toBeInTheDocument();
  });

  it("cas nominal : délègue les habitudes groupées par créneau à TimeBlockSection", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ groups: [], activities: [] })),
    );

    const block: TimeBlockRow = {
      id: "block-1",
      user_id: "user-1",
      title: "Matin",
      notes: null,
      day_of_week: null,
      starts_at: null,
      ends_at: null,
      block_date: null,
      sort_order: 0,
      icon_emoji: null,
    };
    const habit = makeHabit({ id: "h1", name: "Méditation", time_block_id: "block-1" });

    render(
      <TodayPageClient
        logDate="2026-07-17"
        timeBlocks={[block]}
        habits={[habit]}
        logsByHabitId={{}}
        streakByHabitId={{}}
        completionByDay={{}}
      />,
    );

    expect(screen.getByTestId("block-Matin")).toHaveTextContent("Méditation");
  });

  it("cas recherche sans résultat : affiche le message « Aucune habitude ne correspond »", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => jsonResponse({ groups: [], activities: [] })),
    );
    const user = userEvent.setup();

    const habit = makeHabit({ id: "h1", name: "Lecture" });
    render(
      <TodayPageClient
        logDate="2026-07-17"
        timeBlocks={[]}
        habits={[habit]}
        logsByHabitId={{}}
        streakByHabitId={{}}
        completionByDay={{}}
      />,
    );

    expect(screen.queryByText(/Aucune habitude ne correspond/)).not.toBeInTheDocument();

    await user.type(
      screen.getByLabelText("Rechercher une habitude"),
      "inexistant",
    );

    expect(
      screen.getByText("Aucune habitude ne correspond à « inexistant »."),
    ).toBeInTheDocument();
  });

  it("cas erreur réseau : l'échec du chargement des groupes de motivation n'empêche pas le rendu", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("network down");
      }),
    );

    render(
      <TodayPageClient
        logDate="2026-07-17"
        timeBlocks={[]}
        habits={[]}
        logsByHabitId={{}}
        streakByHabitId={{}}
        completionByDay={{}}
      />,
    );

    await waitFor(() =>
      expect(
        screen.getByText("Commence par créer ton premier groupe d'habitudes"),
      ).toBeInTheDocument(),
    );
  });
});
