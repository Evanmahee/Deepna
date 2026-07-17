"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, Check, Loader2 } from "lucide-react";
import Image from "next/image";
import {
  avatarInitials,
  isPhotoAvatar,
  parseEmojiAvatar,
} from "@/lib/avatar-presets";
import { authCallbackUrl, isEmailVerified } from "@/lib/auth-email";
import { createClient } from "@/lib/supabase/client";
import { AvatarPickerSheet } from "@/components/profile/AvatarPickerSheet";

type ProfileAccountClientProps = {
  initialDisplayName: string;
  initialAvatarUrl: string | null;
  email: string;
  emailVerified: boolean;
};

type AvatarTab = "deepna" | "photo";

function parseApiError(json: {
  error?: string;
  supabase?: { message?: string };
}): string {
  return json.error ?? json.supabase?.message ?? "Erreur";
}

function AccountAvatar({
  avatarUrl,
  name,
  busy,
}: {
  avatarUrl: string | null;
  name: string;
  busy: boolean;
}) {
  const emoji = parseEmojiAvatar(avatarUrl);
  const photo = isPhotoAvatar(avatarUrl) ? avatarUrl : null;
  const initials = avatarInitials(name);

  return (
    <div className="account-sheet-avatar-ring">
      <div className="account-sheet-avatar-circle">
        {photo ? (
          <Image src={photo} alt="" fill className="object-cover" unoptimized />
        ) : emoji ? (
          <span className="account-sheet-avatar-emoji" aria-hidden>
            {emoji}
          </span>
        ) : (
          <span className="account-sheet-avatar-initials" aria-hidden>
            {initials}
          </span>
        )}
      </div>
      <span className="account-sheet-camera-btn" aria-hidden>
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin text-white" />
        ) : (
          <Camera className="h-4 w-4 text-white" strokeWidth={2.2} />
        )}
      </span>
    </div>
  );
}

export function ProfileAccountClient({
  initialDisplayName,
  initialAvatarUrl,
  email,
  emailVerified: initialEmailVerified,
}: ProfileAccountClientProps) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef(initialDisplayName);
  const [displayName, setDisplayName] = useState(initialDisplayName);
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl);
  const [avatarTab, setAvatarTab] = useState<AvatarTab>("deepna");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [savingName, setSavingName] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [emailVerified, setEmailVerified] = useState(initialEmailVerified);
  const [resendingVerify, setResendingVerify] = useState(false);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    setEmailVerified(initialEmailVerified);
  }, [initialEmailVerified]);

  useEffect(() => {
    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setEmailVerified(isEmailVerified(session?.user?.email_confirmed_at));
    });
    return () => subscription.unsubscribe();
  }, []);

  const emojiAvatar = parseEmojiAvatar(avatarUrl);
  const photoAvatar = isPhotoAvatar(avatarUrl);

  const avatarHint =
    avatarTab === "photo"
      ? "Ma photo · touche l'icône pour changer"
      : emojiAvatar
        ? "Avatar Deepna · touche l'icône pour changer"
        : photoAvatar
          ? "Avatar Deepna · touche l'icône pour changer"
          : "Aucun avatar · touche l'icône pour changer";

  async function saveName(next: string) {
    const trimmed = next.trim();
    if (!trimmed || trimmed === nameRef.current.trim()) return;

    setSavingName(true);
    setErr(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ display_name: trimmed }),
      });
      const j = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(j.error ?? "Erreur");
      nameRef.current = trimmed;
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setDisplayName(nameRef.current);
    } finally {
      setSavingName(false);
    }
  }

  async function uploadAvatar(file: File) {
    setAvatarBusy(true);
    setErr(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/profile/avatar", { method: "POST", body: fd });
      const j = (await res.json()) as {
        avatar_url?: string;
        error?: string;
        supabase?: { message?: string };
      };
      if (!res.ok) throw new Error(parseApiError(j));
      setAvatarUrl(j.avatar_url ?? null);
      setAvatarTab("photo");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      throw e;
    } finally {
      setAvatarBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function selectPreset(emoji: string) {
    setAvatarBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/profile/avatar", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preset: emoji }),
      });
      const j = (await res.json()) as {
        avatar_url?: string;
        error?: string;
        supabase?: { message?: string };
      };
      if (!res.ok) throw new Error(parseApiError(j));
      setAvatarUrl(j.avatar_url ?? null);
      setAvatarTab("deepna");
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      throw e;
    } finally {
      setAvatarBusy(false);
    }
  }

  function onAvatarClick() {
    if (avatarTab === "photo") {
      fileRef.current?.click();
      return;
    }
    setPickerOpen(true);
  }

  async function resendVerificationEmail() {
    if (!email || emailVerified || resendingVerify) return;

    setResendingVerify(true);
    setVerifyMsg(null);
    setErr(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: {
          emailRedirectTo: authCallbackUrl("/profile"),
        },
      });
      if (error) throw new Error(error.message);
      setVerifyMsg("Email de vérification envoyé. Consulte ta boîte mail.");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Envoi impossible");
    } finally {
      setResendingVerify(false);
    }
  }

  return (
    <>
      <div className="account-sheet-content">
        <div className="account-sheet-avatar-block">
          <button
            type="button"
            disabled={avatarBusy}
            onClick={onAvatarClick}
            className="account-sheet-avatar-button"
            aria-label="Changer l'avatar"
          >
            <AccountAvatar
              avatarUrl={avatarUrl}
              name={displayName || "Profil"}
              busy={avatarBusy}
            />
          </button>
          <p className="account-sheet-avatar-hint">{avatarHint}</p>
        </div>

        <div className="account-sheet-tabs" role="tablist" aria-label="Type d'avatar">
          <button
            type="button"
            role="tab"
            aria-selected={avatarTab === "deepna"}
            onClick={() => setAvatarTab("deepna")}
            className={[
              "account-sheet-tab",
              avatarTab === "deepna" ? "account-sheet-tab--active" : "",
            ].join(" ")}
          >
            Avatars Deepna
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={avatarTab === "photo"}
            onClick={() => setAvatarTab("photo")}
            className={[
              "account-sheet-tab",
              avatarTab === "photo" ? "account-sheet-tab--active" : "",
            ].join(" ")}
          >
            Ma photo
          </button>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void uploadAvatar(f);
          }}
        />

        <div className="account-sheet-fields">
          <label className="account-sheet-field">
            <span className="account-sheet-field-label">Prénom</span>
            <input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              onBlur={() => void saveName(displayName)}
              disabled={savingName}
              className="account-sheet-field-input"
              autoComplete="given-name"
              spellCheck={false}
            />
          </label>

          <div className="account-sheet-field-divider" aria-hidden />

          <div className="account-sheet-field">
            <span className="account-sheet-field-label">Email</span>
            <div className="account-sheet-email-row">
              <span className="account-sheet-field-value">{email}</span>
              {email ? (
                emailVerified ? (
                  <span className="account-sheet-verified">
                    <Check className="h-3 w-3" strokeWidth={3} />
                    Vérifié
                  </span>
                ) : (
                  <span className="account-sheet-unverified">Non vérifié</span>
                )
              ) : null}
            </div>
            {email && !emailVerified ? (
              <button
                type="button"
                className="account-sheet-verify-btn"
                onClick={() => void resendVerificationEmail()}
                disabled={resendingVerify}
              >
                {resendingVerify
                  ? "Envoi en cours…"
                  : "Renvoyer l'email de vérification"}
              </button>
            ) : null}
          </div>
        </div>

        <p className="account-sheet-footer">
          Pour changer d&apos;adresse email, contacte le{" "}
          <Link href="/support?from=profile" className="account-sheet-footer-link">
            support
          </Link>
          .
        </p>

        {verifyMsg ? (
          <p className="account-sheet-msg account-sheet-msg--ok" role="status">
            {verifyMsg}
          </p>
        ) : null}

        {err ? (
          <p className="account-sheet-msg account-sheet-msg--err" role="alert">
            {err}
          </p>
        ) : null}
      </div>

      <AvatarPickerSheet
        open={pickerOpen}
        displayName={displayName}
        avatarUrl={avatarUrl}
        onClose={() => setPickerOpen(false)}
        onSelectPreset={selectPreset}
        onUploadFile={uploadAvatar}
      />
    </>
  );
}
