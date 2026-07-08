import { describe, expect, it } from "vitest";
import { searchQuitCounterTemplates } from "./quit-counter-templates";
import {
  counterFrozenElapsed,
  counterLiveStartIso,
  elapsedFromMs,
  elapsedSince,
  lastArchivePausePeriod,
  periodDurationMs,
  periodStatusLabel,
  periodsForHistory,
} from "./quit-counter-utils";
import type { QuitCounterPeriodRow } from "@/types/quit-counters";

describe("searchQuitCounterTemplates", () => {
  it("trouve par mot-clé français", () => {
    const results = searchQuitCounterTemplates("cigarette");
    expect(results.length).toBeGreaterThan(0);
    expect(results.some((r) => r.name.toLowerCase().includes("cigarette"))).toBe(true);
  });

  it("trouve branlette via keyword", () => {
    const results = searchQuitCounterTemplates("branlette");
    expect(results.length).toBeGreaterThan(0);
  });
});

describe("counter archive pause", () => {
  const pausedPeriod: QuitCounterPeriodRow = {
    id: "pause",
    counter_id: "c",
    user_id: "u",
    started_at: "2026-07-01T10:00:00.000Z",
    ended_at: "2026-07-01T12:30:00.000Z",
    end_reason: "archive",
    note: null,
    created_at: "2026-07-01T10:00:00.000Z",
  };

  it("fige le temps sur la dernière période archivée", () => {
    const frozen = counterFrozenElapsed(
      { archived: true, updated_at: "2026-07-01T12:30:00.000Z" },
      [pausedPeriod],
    );
    expect(frozen?.hours).toBe(2);
    expect(frozen?.minutes).toBe(30);
  });

  it("reprend le départ live quand le compteur est actif", () => {
    const start = counterLiveStartIso(
      { archived: false, started_at: "2026-07-01T08:00:00.000Z" },
      [
        {
          ...pausedPeriod,
          id: "old",
          ended_at: "2026-06-01T00:00:00.000Z",
        },
        {
          id: "active",
          counter_id: "c",
          user_id: "u",
          started_at: "2026-07-08T08:00:00.000Z",
          ended_at: null,
          end_reason: null,
          note: null,
          created_at: "2026-07-08T08:00:00.000Z",
        },
      ],
    );
    expect(start).toBe("2026-07-08T08:00:00.000Z");
  });

  it("retrouve la dernière pause archive", () => {
    const last = lastArchivePausePeriod([
      { ...pausedPeriod, id: "1", ended_at: "2026-07-01T11:00:00.000Z" },
      pausedPeriod,
    ]);
    expect(last?.id).toBe("pause");
    expect(periodDurationMs(last!)).toBe(2.5 * 60 * 60 * 1000);
    expect(elapsedFromMs(periodDurationMs(last!)).minutes).toBe(30);
  });

  it("reconnaît la pause via note de repli", () => {
    const frozen = counterFrozenElapsed(
      { archived: true, updated_at: "2026-07-01T12:30:00.000Z" },
      [{ ...pausedPeriod, end_reason: "manual", note: "__archive_pause__" }],
    );
    expect(frozen?.hours).toBe(2);
    expect(frozen?.minutes).toBe(30);
  });
});

describe("elapsedSince", () => {
  it("calcule jours et heures", () => {
    const start = new Date(Date.now() - 90061000).toISOString();
    const e = elapsedSince(start);
    expect(e.days).toBe(1);
    expect(e.hours).toBe(1);
  });
});

describe("periodsForHistory", () => {
  const periods: QuitCounterPeriodRow[] = [
    {
      id: "1",
      counter_id: "c",
      user_id: "u",
      started_at: "2026-01-01T00:00:00Z",
      ended_at: "2026-01-10T00:00:00Z",
      end_reason: "relapse",
      note: null,
      created_at: "2026-01-01T00:00:00Z",
    },
    {
      id: "2",
      counter_id: "c",
      user_id: "u",
      started_at: "2026-01-10T00:00:00Z",
      ended_at: null,
      end_reason: null,
      note: null,
      created_at: "2026-01-10T00:00:00Z",
    },
  ];

  it("met la période active en premier", () => {
    const ordered = periodsForHistory(periods);
    expect(ordered[0]?.id).toBe("2");
  });

  it("libellé en cours", () => {
    expect(periodStatusLabel(periods[1]!)).toBe("En cours");
    expect(periodStatusLabel(periods[0]!)).toBe("Rechute");
  });
});
