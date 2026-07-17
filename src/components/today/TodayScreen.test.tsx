// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { TodayScreen } from "./TodayScreen";

describe("TodayScreen", () => {
  afterEach(() => {
    cleanup();
  });

  it("cas nominal : rend tous les slots fournis (header, progressBar, statsCard, calendar, premiumCard, children)", () => {
    render(
      <TodayScreen
        header={<div>Header</div>}
        progressBar={<div>ProgressBar</div>}
        statsCard={<div>StatsCard</div>}
        calendar={<div>Calendar</div>}
        premiumCard={<div>PremiumCard</div>}
      >
        <div>Contenu principal</div>
      </TodayScreen>,
    );

    expect(screen.getByText("Header")).toBeInTheDocument();
    expect(screen.getByText("ProgressBar")).toBeInTheDocument();
    expect(screen.getByText("StatsCard")).toBeInTheDocument();
    expect(screen.getByText("Calendar")).toBeInTheDocument();
    expect(screen.getByText("PremiumCard")).toBeInTheDocument();
    expect(screen.getByText("Contenu principal")).toBeInTheDocument();
  });

  it("cas slots optionnels absents : ne rend ni progressBar ni premiumCard sans planter", () => {
    render(
      <TodayScreen header={<div>Header</div>} calendar={<div>Calendar</div>}>
        <div>Contenu</div>
      </TodayScreen>,
    );

    expect(screen.getByText("Header")).toBeInTheDocument();
    expect(screen.queryByText("ProgressBar")).not.toBeInTheDocument();
    expect(screen.queryByText("PremiumCard")).not.toBeInTheDocument();
  });
});
