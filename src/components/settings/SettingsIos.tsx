"use client";

import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { AppLink } from "@/components/ui/AppLink";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";
import { triggerMotionHaptic } from "@/lib/motion-haptics";

const ICON_BG: Record<string, string> = {
  blue: "bg-[#007AFF]",
  purple: "bg-[#AF52DE]",
  green: "bg-[#34C759]",
  yellow: "bg-[#FFCC00]",
  red: "bg-[#FF3B30]",
  pink: "bg-[#FF2D55]",
  teal: "bg-[#5AC8FA]",
  orange: "bg-primary",
  indigo: "bg-primary",
  cyan: "bg-[#32ADE6]",
  gray: "bg-[#636366]",
};

export function SettingsFootnote({ children }: { children: ReactNode }) {
  return <p className="settings-ios-footnote">{children}</p>;
}

export function SettingsSection({
  title,
  children,
  id,
}: {
  title: string;
  children: ReactNode;
  id?: string;
}) {
  return (
    <section id={id} className="settings-ios-section">
      <h2 className="settings-ios-section-title">{title}</h2>
      {children}
    </section>
  );
}

export function SettingsCard({ children }: { children: ReactNode }) {
  return <div className="settings-ios-card">{children}</div>;
}

export function SettingsIcon({
  emoji,
  tone = "blue",
}: {
  emoji: string;
  tone?: keyof typeof ICON_BG;
}) {
  return (
    <span
      className={`settings-ios-icon ${ICON_BG[tone] ?? ICON_BG.blue}`}
      aria-hidden
    >
      <HabitEmojiDisplay emoji={emoji} size={18} className="text-white" />
    </span>
  );
}

export function SettingsRow({
  icon,
  label,
  subtitle,
  trailing,
  onClick,
  href,
  disabled,
}: {
  icon: ReactNode;
  label: string;
  subtitle?: string;
  trailing?: ReactNode;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
}) {
  const content = (
    <>
      <div className="settings-ios-row-leading">{icon}</div>
      <div className="settings-ios-row-body">
        <p className="settings-ios-row-label">{label}</p>
        {subtitle ? (
          <p className="settings-ios-row-subtitle">{subtitle}</p>
        ) : null}
      </div>
      {trailing ? (
        <div className="settings-ios-row-trailing">{trailing}</div>
      ) : null}
    </>
  );

  const className = `settings-ios-row motion-settings-row ${disabled ? "settings-ios-row--disabled" : ""}`;

  if (href && !disabled) {
    return (
      <AppLink href={href} className={className}>
        {content}
      </AppLink>
    );
  }

  if (onClick && !disabled) {
    return (
      <button type="button" className={className} onClick={onClick}>
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}

export function SettingsChevron() {
  return (
    <ChevronRight
      className="settings-ios-chevron h-5 w-5 shrink-0 text-neutral-500"
      strokeWidth={2}
      aria-hidden
    />
  );
}

export function SettingsValue({ children }: { children: ReactNode }) {
  return <span className="settings-ios-value">{children}</span>;
}

export function SettingsTimePill({
  value,
  onChange,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <label
      className={`settings-ios-time-pill relative ${disabled ? "pointer-events-none opacity-40" : "cursor-pointer"}`}
    >
      <span className="relative z-[1] pointer-events-none" aria-hidden>
        {value}
      </span>
      <input
        type="time"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 z-[2] cursor-pointer opacity-0"
      />
    </label>
  );
}

export function SettingsPickerValue({
  value,
  onClick,
}: {
  value: string;
  onClick?: () => void;
}) {
  if (onClick) {
    return (
      <button type="button" className="settings-ios-picker" onClick={onClick}>
        <span>{value}</span>
        <span className="settings-ios-picker-arrows" aria-hidden>
          ⇅
        </span>
      </button>
    );
  }
  return (
    <span className="settings-ios-picker">
      <span>{value}</span>
      <span className="settings-ios-picker-arrows" aria-hidden>
        ⇅
      </span>
    </span>
  );
}

export function SettingsIosSwitch({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      data-state={checked ? "on" : "off"}
      className="ios-switch motion-press-subtle"
      onClick={() => {
        triggerMotionHaptic("light", { key: "ios-switch" });
        onChange(!checked);
      }}
    >
      <span className="ios-switch-thumb" />
    </button>
  );
}
