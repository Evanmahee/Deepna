// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { HourlyCheckinRow } from "@/types/hourly";

vi.mock("@/components/ui/AppSheetShaderBackground", () => ({
  AppSheetShaderBackground: () => null,
}));

vi.mock("@/app/checkin/CheckinPageClient", () => ({
  CheckinPageClient: ({ rows }: { rows: HourlyCheckinRow[] }) => (
    <div data-testid="checkin-page-client">{rows.length} check-ins</div>
  ),
}));

vi.mock("@/lib/motion-haptics", () => ({
  triggerMotionHaptic: vi.fn(),
}));

import { CheckinHourlySheet } from "./CheckinHourlySheet";

const sampleRows: HourlyCheckinRow[] = [
  {
    id: "c1",
    user_id: "user-1",
    slot_hour: 9,
    note: null,
    mood: 2,
    productive: true,
    created_at: "2026-07-17T09:00:00.000Z",
  },
];

describe("CheckinHourlySheet", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    document.body.removeAttribute("data-app-overlay-open");
  });

  it("cas nominal : affiche le contenu et transmet les rows quand open=true", () => {
    render(<CheckinHourlySheet open onClose={vi.fn()} rows={sampleRows} />);

    expect(screen.getByText("Check-in horaire")).toBeInTheDocument();
    expect(screen.getByTestId("checkin-page-client")).toHaveTextContent("1 check-ins");
    expect(document.body).toHaveAttribute("data-app-overlay-open");
  });

  it("cas fermé (état invalide pour affichage) : rien n'est rendu et la nav reste visible", () => {
    const { container } = render(
      <CheckinHourlySheet open={false} onClose={vi.fn()} rows={sampleRows} />,
    );

    expect(container).toBeEmptyDOMElement();
    expect(document.body).not.toHaveAttribute("data-app-overlay-open");
  });

  it("cas interaction : le clic sur le bouton Fermer et la touche Échap appellent onClose", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();

    render(<CheckinHourlySheet open onClose={onClose} rows={sampleRows} />);

    await user.click(screen.getByRole("button", { name: "Fermer le check-in" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
