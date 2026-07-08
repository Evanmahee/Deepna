import { describe, expect, it } from "vitest";
import { buildUrgeCoachSteps, coachReplyToUserMessage, parseUrgeCoachUserIntent } from "./urge-coach-script";

describe("buildUrgeCoachSteps", () => {
  it("personnalise le libellé du compteur", () => {
    const steps = buildUrgeCoachSteps("Cigarettes");
    expect(steps[0]?.text).toContain("Cigarettes");
    expect(steps.length).toBeGreaterThanOrEqual(8);
  });

  it("fallback si libellé vide", () => {
    const steps = buildUrgeCoachSteps("  ");
    expect(steps[0]?.text).toContain("cette habitude");
  });
});

describe("parseUrgeCoachUserIntent", () => {
  it("détecte l'avancement", () => {
    expect(parseUrgeCoachUserIntent("c'est fait", "ground-5")).toBe("advance");
    expect(parseUrgeCoachUserIntent("daccord", "ground-5")).toBe("advance");
  });

  it("détecte le mieux sur l'étape check", () => {
    expect(parseUrgeCoachUserIntent("ça va mieux", "check")).toBe("better");
  });

  it("détecte envie forte sur check", () => {
    expect(parseUrgeCoachUserIntent("l'envie est encore forte", "check")).toBe("still_strong");
  });
});

describe("coachReplyToUserMessage", () => {
  it("répond avec empathie si envie forte", () => {
    const reply = coachReplyToUserMessage("intro", "c'est trop dur", "Vin");
    expect(reply).toContain("Vin");
  });

  it("évite de répéter la même consigne au 2e message", () => {
    const first = coachReplyToUserMessage("ground-5", "je vois la table", "Vin", 0);
    const second = coachReplyToUserMessage("ground-5", "et la lampe", "Vin", 1);
    expect(first).not.toBe(second);
  });
});
