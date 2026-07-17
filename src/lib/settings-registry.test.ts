import { describe, expect, it } from "vitest";
import {
  filterSettingsRegistry,
  resolveSettingsRegistryHref,
  SETTINGS_REGISTRY,
} from "@/lib/settings-registry";

describe("settings-registry", () => {
  it("expose la page Confidentialité et données", () => {
    const item = SETTINGS_REGISTRY.find((entry) => entry.id === "data-privacy-overview");
    expect(item).toBeDefined();
    expect(item?.href).toBe("/settings/privacy");
    expect(item?.label).toBe("Confidentialité et données");
  });

  it("distingue la page pédagogique de la politique juridique", () => {
    const legal = SETTINGS_REGISTRY.find((entry) => entry.id === "data-privacy");
    const overview = SETTINGS_REGISTRY.find((entry) => entry.id === "data-privacy-overview");
    expect(legal?.href).toBe("/legal/privacy");
    expect(overview?.href).toBe("/settings/privacy");
    expect(legal?.label).not.toBe(overview?.label);
  });

  it("retrouve la confidentialité via la recherche", () => {
    const results = filterSettingsRegistry("confidentialité données");
    expect(results.some((item) => item.id === "data-privacy-overview")).toBe(true);
  });

  it("propage from=profile sur les sous-pages", () => {
    const item = SETTINGS_REGISTRY.find((entry) => entry.id === "data-privacy-overview");
    expect(item).toBeDefined();
    expect(resolveSettingsRegistryHref(item!, true)).toBe("/settings/privacy?from=profile");
  });
});
