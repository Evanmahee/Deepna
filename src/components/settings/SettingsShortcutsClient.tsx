"use client";

import { useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ExternalLink, Link2 } from "lucide-react";
import { AppLink } from "@/components/ui/AppLink";
import {
  SettingsCard,
  SettingsFootnote,
  SettingsSection,
} from "@/components/settings/SettingsIos";
import { useToast } from "@/components/ui/ToastProvider";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import { appOrigin } from "@/lib/app-share";
import { copyText } from "@/lib/widget-native-token";
import {
  isSettingsFromProfile,
  settingsHref,
} from "@/lib/profile-settings-nav";
import {
  buildQuickShortcutActions,
  FUTURE_SHORTCUTS,
  NATIVE_SHORTCUTS_COPY,
  SEARCH_SHORTCUT,
  type SettingsShortcutAction,
} from "@/lib/settings-shortcuts";

const SHORTCUT_ICON_BG: Record<string, string> = {
  blue: "bg-[#007AFF]",
  purple: "bg-[#AF52DE]",
  green: "bg-[#34C759]",
  yellow: "bg-[#FFCC00]",
  red: "bg-[#FF3B30]",
  teal: "bg-[#5AC8FA]",
  orange: "bg-primary",
};

function ShortcutActionIcon({
  Icon,
  tone,
}: {
  Icon: SettingsShortcutAction["Icon"];
  tone: SettingsShortcutAction["iconTone"];
}) {
  return (
    <span
      className={`settings-ios-icon ${SHORTCUT_ICON_BG[tone] ?? SHORTCUT_ICON_BG.blue}`}
      aria-hidden
    >
      <Icon className="h-[18px] w-[18px] text-white" strokeWidth={2.2} />
    </span>
  );
}

function absoluteShortcutUrl(path: string): string {
  const origin = appOrigin();
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

type ShortcutActionRowProps = {
  action: SettingsShortcutAction;
  copiedId: string | null;
  onCopy: (action: SettingsShortcutAction) => void;
};

function ShortcutActionRow({ action, copiedId, onCopy }: ShortcutActionRowProps) {
  const copied = copiedId === action.id;

  return (
    <div className="shortcuts-settings__action">
      <div className="shortcuts-settings__action-main">
        <ShortcutActionIcon Icon={action.Icon} tone={action.iconTone} />
        <div className="shortcuts-settings__action-text">
          <p className="shortcuts-settings__action-title">{action.title}</p>
          <p className="shortcuts-settings__action-desc">{action.description}</p>
        </div>
      </div>
      <div className="shortcuts-settings__action-btns">
        <AppLink href={action.href} className="shortcuts-settings__btn shortcuts-settings__btn--open motion-press-subtle">
          <ExternalLink className="mr-1.5 inline h-3.5 w-3.5" strokeWidth={2.2} aria-hidden />
          Ouvrir
        </AppLink>
        {action.copyable ? (
          <button
            type="button"
            className={[
              "shortcuts-settings__btn shortcuts-settings__btn--copy motion-press-subtle",
              copied ? "shortcuts-settings__btn--copy--copied" : "",
            ].join(" ")}
            onClick={() => onCopy(action)}
            aria-label={`Copier le lien vers ${action.title}`}
          >
            <Link2 className="mr-1.5 inline h-3.5 w-3.5" strokeWidth={2.2} aria-hidden />
            {copied ? "Copié" : "Copier le lien"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function SettingsShortcutsClient() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const fromProfile = isSettingsFromProfile(searchParams.get("from"));
  const sortHref = settingsHref({ sort: true, fromProfile });

  const quickActions = useMemo(() => buildQuickShortcutActions(sortHref), [sortHref]);
  const availableFuture = useMemo(
    () => FUTURE_SHORTCUTS.filter((item) => item.available),
    [],
  );
  const upcomingFuture = useMemo(
    () => FUTURE_SHORTCUTS.filter((item) => !item.available),
    [],
  );

  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = useCallback(
    async (action: SettingsShortcutAction) => {
      const url = absoluteShortcutUrl(action.href);
      const ok = await copyText(url);
      if (!ok) {
        showToast("Copie impossible — sélectionne l'URL manuellement.", { type: "error" });
        return;
      }
      setCopiedId(action.id);
      triggerMotionHaptic("success", { key: "shortcut-copy" });
      showToast("Lien copié dans le presse-papiers.", { type: "success" });
      window.setTimeout(() => setCopiedId((current) => (current === action.id ? null : current)), 2000);
    },
    [showToast],
  );

  return (
    <div className="settings-ios-page shortcuts-settings pb-28 pt-2">
      <SettingsSection title="Recherche">
        <SettingsCard>
          <div className="shortcuts-settings__search-card">
            <div className="shortcuts-settings__search-head">
              <span className="shortcuts-settings__kbd" aria-hidden>
                {SEARCH_SHORTCUT.keys}
              </span>
              <div className="shortcuts-settings__search-body">
                <p className="shortcuts-settings__search-title">{SEARCH_SHORTCUT.title}</p>
                <p className="shortcuts-settings__search-desc">{SEARCH_SHORTCUT.description}</p>
              </div>
            </div>
            {SEARCH_SHORTCUT.webOnly ? (
              <span className="shortcuts-settings__badge">
                Web uniquement — {SEARCH_SHORTCUT.keys} ou {SEARCH_SHORTCUT.keysAlt}
              </span>
            ) : null}
            <div className="shortcuts-settings__action-btns">
              <AppLink
                href={SEARCH_SHORTCUT.todayHref}
                className="shortcuts-settings__btn shortcuts-settings__btn--open"
              >
                <ExternalLink className="mr-1.5 inline h-3.5 w-3.5" strokeWidth={2.2} aria-hidden />
                Ouvrir Aujourd&apos;hui
              </AppLink>
            </div>
          </div>
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Actions rapides">
        <SettingsCard>
          {quickActions.map((action) => (
            <ShortcutActionRow
              key={action.id}
              action={action}
              copiedId={copiedId}
              onCopy={handleCopy}
            />
          ))}
        </SettingsCard>
      </SettingsSection>

      <SettingsSection title="Application native">
        <SettingsCard>
          <div className="shortcuts-settings__native-card">
            <div className="shortcuts-settings__native-head">
              <p className="shortcuts-settings__native-title">{NATIVE_SHORTCUTS_COPY.title}</p>
              <span className="shortcuts-settings__badge shortcuts-settings__badge--soon">
                {NATIVE_SHORTCUTS_COPY.status}
              </span>
            </div>
            <p className="shortcuts-settings__native-desc">{NATIVE_SHORTCUTS_COPY.description}</p>
          </div>
        </SettingsCard>
        <SettingsFootnote>{NATIVE_SHORTCUTS_COPY.footnote}</SettingsFootnote>
      </SettingsSection>

      {availableFuture.length > 0 ? (
        <SettingsSection title="Actions disponibles">
          <SettingsCard>
            {availableFuture.map((item) => (
              <ShortcutActionRow
                key={item.id}
                action={{
                  id: item.id,
                  title: item.title,
                  description: item.description,
                  href: item.href!,
                  Icon: item.Icon,
                  iconTone: "blue",
                  copyable: Boolean(item.href),
                }}
                copiedId={copiedId}
                onCopy={handleCopy}
              />
            ))}
          </SettingsCard>
        </SettingsSection>
      ) : null}

      {upcomingFuture.length > 0 ? (
        <SettingsSection title="Actions futures">
          <SettingsCard>
            {upcomingFuture.map((item) => (
              <div key={item.id} className="shortcuts-settings__future-item">
                <span className="shortcuts-settings__future-icon" aria-hidden>
                  <item.Icon className="h-4 w-4" strokeWidth={2} />
                </span>
                <div className="shortcuts-settings__future-body">
                  <div className="shortcuts-settings__future-head">
                    <p className="shortcuts-settings__future-title">{item.title}</p>
                    <span className="shortcuts-settings__badge shortcuts-settings__badge--soon">
                      À venir
                    </span>
                  </div>
                  <p className="shortcuts-settings__future-desc">{item.description}</p>
                </div>
              </div>
            ))}
          </SettingsCard>
        </SettingsSection>
      ) : null}
    </div>
  );
}
