"use client";

import { Camera, Loader2, X } from "lucide-react";
import { useRef, useState } from "react";
import { AVATAR_PRESET_SECTIONS } from "@/lib/avatar-presets";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { UserAvatar } from "@/components/profile/UserAvatar";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";

type AvatarPickerSheetProps = {
  open: boolean;
  displayName: string;
  avatarUrl: string | null;
  onClose: () => void;
  onSelectPreset: (emoji: string) => Promise<void>;
  onUploadFile: (file: File) => Promise<void>;
};

export function AvatarPickerSheet({
  open,
  displayName,
  avatarUrl,
  onClose,
  onSelectPreset,
  onUploadFile,
}: AvatarPickerSheetProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [activeEmoji, setActiveEmoji] = useState<string | null>(null);

  useHideBottomNav(open);

  if (!open) return null;

  async function pickEmoji(emoji: string) {
    setActiveEmoji(emoji);
    setBusy(true);
    try {
      await onSelectPreset(emoji);
      onClose();
    } finally {
      setBusy(false);
      setActiveEmoji(null);
    }
  }

  async function onFileChange(file: File) {
    setBusy(true);
    try {
      await onUploadFile(file);
      onClose();
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="motion-sheet-host fixed inset-0 z-[250] flex items-end justify-center sm:items-center" data-motion-phase="enter">
      <button
        type="button"
        className="motion-sheet-backdrop absolute inset-0 glass-overlay glass-overlay--sheet"
        aria-label="Fermer"
        onClick={onClose}
      />
      <AppSheetBody expanded className="w-full max-w-lg rounded-t-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <h2 className="text-base font-semibold text-white">Choisir un avatar</h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full text-neutral-400 hover:bg-white/5"
            aria-label="Fermer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-4 border-b border-white/10 px-4 py-4">
          <UserAvatar avatarUrl={avatarUrl} name={displayName} size={64} />
          <div className="min-w-0">
            <p className="text-sm font-medium text-white">{displayName || "Ton profil"}</p>
            <p className="text-xs text-neutral-500">Avatar visible dans tes équipes</p>
          </div>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
          className="mx-4 mt-4 flex items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 py-3 text-sm font-medium text-primary disabled:opacity-50"
        >
          {busy && !activeEmoji ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Camera className="h-4 w-4" />
          )}
          Photo depuis mon téléphone
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onFileChange(f);
          }}
        />

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">
            Avatars Deepna
          </p>
          <div className="mt-3 space-y-5">
            {AVATAR_PRESET_SECTIONS.map((section) => (
              <div key={section.title}>
                <p className="mb-2 text-xs text-neutral-400">{section.title}</p>
                <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
                  {section.emojis.map((emoji) => {
                    const selected = activeEmoji === emoji;
                    return (
                      <button
                        key={`${section.title}-${emoji}`}
                        type="button"
                        disabled={busy}
                        onClick={() => void pickEmoji(emoji)}
                        className={`flex aspect-square items-center justify-center rounded-xl text-2xl transition ${
                          selected
                            ? "bg-primary/25 ring-2 ring-primary"
                            : "bg-white/5 hover:bg-white/10"
                        } disabled:opacity-50`}
                        aria-label={`Avatar ${emoji}`}
                      >
                        {selected && busy ? (
                          <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        ) : (
                          emoji
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </AppSheetBody>
    </div>
  );
}
