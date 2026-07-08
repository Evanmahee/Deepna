import { describe, expect, it } from "vitest";
import {
  filterSuggestionsWithoutExistingBlocks,
  findBlockForSuggestion,
  groupTimeBlockSuggestionsBySection,
  normalizeGroupTitle,
  searchTimeBlockSuggestions,
  TIME_BLOCK_SUGGESTIONS,
  timeRangePercents,
} from "./time-block-suggestions";

describe("normalizeGroupTitle", () => {
  it("ignore les emojis pour la comparaison", () => {
    expect(normalizeGroupTitle("☕️matin")).toBe("matin");
    expect(normalizeGroupTitle("Matin")).toBe("matin");
  });
});

describe("filterSuggestionsWithoutExistingBlocks", () => {
  it("retire les suggestions déjà couvertes par un groupe", () => {
    const blocks = [{ id: "1", title: "☕️matin" }];
    const filtered = filterSuggestionsWithoutExistingBlocks(TIME_BLOCK_SUGGESTIONS, blocks);
    expect(filtered.some((s) => s.id === "matin")).toBe(false);
    expect(findBlockForSuggestion(TIME_BLOCK_SUGGESTIONS.find((s) => s.id === "matin")!, blocks)?.id).toBe("1");
  });
});

describe("searchTimeBlockSuggestions", () => {
  it("trouve par mot-clé", () => {
    const results = searchTimeBlockSuggestions("yoga");
    expect(results.some((r) => r.title === "Yoga")).toBe(true);
  });

  it("trouve par section", () => {
    const results = searchTimeBlockSuggestions("études");
    expect(results.length).toBeGreaterThan(0);
  });
});

describe("groupTimeBlockSuggestionsBySection", () => {
  it("regroupe les suggestions", () => {
    const grouped = groupTimeBlockSuggestionsBySection(TIME_BLOCK_SUGGESTIONS);
    expect(grouped.length).toBeGreaterThan(5);
    expect(grouped[0]?.items.length).toBeGreaterThan(0);
  });
});

describe("timeRangePercents", () => {
  it("positionne les horaires sur une journée de 24 h", () => {
    const range = timeRangePercents("06:00", "09:00");
    expect(range.startPct).toBe(25);
    expect(range.endPct).toBe(37.5);
    expect(range.spansMidnight).toBe(false);
  });

  it("gère les créneaux qui passent minuit", () => {
    const range = timeRangePercents("23:00", "06:00");
    expect(range.spansMidnight).toBe(true);
    expect(range.startPct).toBeCloseTo(95.83, 1);
    expect(range.endPct).toBe(25);
  });
});
