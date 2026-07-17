/**
 * Rendu centralisé Material Symbols Rounded.
 * Utilise la police variable `material-symbols` (bundle minimal : 1 woff2).
 */
import type { CSSProperties, HTMLAttributes } from "react";
import {
  emojiToMaterialSymbol,
  type MaterialSymbolName,
} from "@/lib/icon-map";

export type AppIconName = MaterialSymbolName | `emoji:${string}`;

export type AppIconProps = Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** Nom Material Symbol ou préfixe emoji:🌙 pour résolution via icon-map */
  name: AppIconName;
  size?: number | string;
  filled?: boolean;
  weight?: 100 | 200 | 300 | 400 | 500 | 600 | 700;
  grade?: -25 | 0 | 200;
  opticalSize?: 20 | 24 | 40 | 48;
  className?: string;
  style?: CSSProperties;
};

function resolveSymbolName(name: AppIconName): MaterialSymbolName {
  if (name.startsWith("emoji:")) {
    return emojiToMaterialSymbol(name.slice("emoji:".length));
  }
  return name;
}

export function AppIcon({
  name,
  size = 24,
  filled = false,
  weight = 400,
  grade = 0,
  opticalSize = 24,
  className = "",
  style,
  ...rest
}: AppIconProps) {
  const symbol = resolveSymbolName(name);
  const fontSize = typeof size === "number" ? `${size}px` : size;

  return (
    <span
      aria-hidden={rest["aria-label"] ? undefined : true}
      className={`material-symbols-rounded app-icon ${className}`.trim()}
      style={{
        fontSize,
        fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' ${weight}, 'GRAD' ${grade}, 'opsz' ${opticalSize}`,
        lineHeight: 1,
        userSelect: "none",
        ...style,
      }}
      {...rest}
    >
      {symbol}
    </span>
  );
}

/** Raccourci : emoji stocké en base → icône Material */
export function AppEmojiIcon({
  emoji,
  ...props
}: Omit<AppIconProps, "name"> & { emoji: string }) {
  return <AppIcon name={`emoji:${emoji}`} {...props} />;
}
