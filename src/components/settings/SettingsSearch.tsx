"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { hardNavigate } from "@/lib/auth-session";
import { glassInputClass } from "@/lib/glass";
import {
  filterSettingsRegistry,
  resolveSettingsRegistryHref,
  type SettingsActionId,
  type SettingsRegistryItem,
} from "@/lib/settings-registry";

type SettingsSearchProps = {
  fromProfile: boolean;
  onAction: (action: SettingsActionId) => void;
};

export function SettingsSearch({ fromProfile, onAction }: SettingsSearchProps) {
  const [query, setQuery] = useState("");

  const results = useMemo(() => filterSettingsRegistry(query), [query]);

  function selectItem(item: SettingsRegistryItem) {
    if (item.scrollTarget) {
      document.getElementById(item.scrollTarget)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      setQuery("");
      return;
    }

    if (item.action) {
      onAction(item.action);
      setQuery("");
      return;
    }

    const href = resolveSettingsRegistryHref(item, fromProfile);
    if (href) {
      hardNavigate(href);
      setQuery("");
    }
  }

  return (
    <div className="settings-search px-3 pb-2">
      <label className="settings-search__field">
        <Search className="settings-search__icon" strokeWidth={2.2} aria-hidden />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un réglage"
          className={`${glassInputClass} settings-search__input`}
          aria-label="Rechercher un réglage"
        />
      </label>

      {query.trim() ? (
        <div className="settings-search__results" aria-label="Résultats">
          {results.length === 0 ? (
            <p className="settings-search__empty">Aucun réglage trouvé.</p>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                className="settings-search__result"
                onClick={() => selectItem(item)}
              >
                <span className="settings-search__result-label">{item.label}</span>
                <span className="settings-search__result-section">{item.section}</span>
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
