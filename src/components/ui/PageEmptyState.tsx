import type { ReactNode } from "react";
import { HabitEmojiDisplay } from "@/components/ui/HabitEmojiDisplay";

type PageEmptyStateProps = {
  emoji: string;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  children?: ReactNode;
};

export function PageEmptyState({
  emoji,
  title,
  description,
  action,
  children,
}: PageEmptyStateProps) {
  return (
    <div className="page-state-empty glass rounded-[1.75rem] border border-white/10 px-5 py-12 text-center shadow-[0_16px_48px_rgba(0,0,0,0.35)]">
      <p className="flex justify-center" aria-hidden>
        <HabitEmojiDisplay emoji={emoji} size={48} />
      </p>
      <p className="mt-5 text-base font-semibold tracking-tight text-white">{title}</p>
      {description ? (
        <p className="mx-auto mt-2 max-w-[17rem] text-sm leading-relaxed text-white/40">{description}</p>
      ) : null}
      {action ? (
        <button
          type="button"
          onClick={action.onClick}
          className="btn-primary mt-8 px-7 py-3 text-sm font-medium"
        >
          {action.label}
        </button>
      ) : null}
      {children}
    </div>
  );
}
