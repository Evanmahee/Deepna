"use client";

import { useMemo, useState } from "react";
import {
  celebration,
  confirm,
  error,
  getHapticsPlatform,
  guidance,
  isHapticsEnabled,
  isHapticsSupported,
  micro,
  soft,
  success,
  triggerCelebrationHaptic,
  triggerHaptic,
  warning,
} from "@/lib/haptics";

const PATTERNS = [
  { id: "micro", label: "Micro", pattern: micro },
  { id: "confirm", label: "Confirm", pattern: confirm },
  { id: "soft", label: "Soft", pattern: soft },
  { id: "success", label: "Success", pattern: success },
  { id: "celebration", label: "Celebration", pattern: celebration },
  { id: "warning", label: "Warning", pattern: warning },
  { id: "error", label: "Error", pattern: error },
  { id: "guidance", label: "Guidance", pattern: guidance },
] as const;

export function DevHapticsClient() {
  const [last, setLast] = useState<string | null>(null);
  const supported = isHapticsSupported();
  const enabled = isHapticsEnabled();
  const platform = getHapticsPlatform();

  const status = useMemo(() => {
    if (platform === "web-ios") {
      return "iOS Safari / PWA : pas de haptics web. Il faut l'app native Capacitor (App Store).";
    }
    if (platform === "native-ios" || platform === "native-android") {
      return `App native (${platform}) — haptics Taptic Engine / système actifs.`;
    }
    if (!supported) return "Non supporté sur ce navigateur (normal sur Mac desktop).";
    if (!enabled) return "Désactivé (réduction des animations ou réglage local).";
    return "Prêt — teste depuis un téléphone Android Chrome ou l'app native.";
  }, [supported, enabled, platform]);

  function fire(label: string, fn: () => boolean) {
    const ok = fn();
    setLast(`${label} → ${ok ? "déclenché" : "ignoré"}`);
  }

  return (
    <main className="mx-auto min-h-dvh max-w-lg px-5 pb-8 text-white page-safe-top">
      <h1 className="text-2xl font-bold">Test haptics</h1>
      <p className="mt-2 text-sm text-neutral-400">{status}</p>
      <p className="mt-1 text-xs text-neutral-500">
        Page dev uniquement — <code className="text-neutral-400">/dev/haptics</code>
      </p>

      <div className="mt-6 grid gap-2">
        {PATTERNS.map(({ id, label, pattern }) => (
          <button
            key={id}
            type="button"
            onClick={() => fire(label, () => triggerHaptic(pattern))}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left text-sm font-medium transition hover:bg-white/10 active:scale-[0.99]"
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => fire("Celebration (debounced)", () => triggerCelebrationHaptic())}
          className="rounded-xl border border-primary/30 bg-primary/10 px-4 py-3 text-left text-sm font-semibold text-primary"
        >
          Celebration debounced (comme confettis)
        </button>
      </div>

      {last ? (
        <p className="mt-6 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-neutral-300">
          Dernier test : {last}
        </p>
      ) : null}

      <section className="mt-8 space-y-3 text-sm text-neutral-400">
        <h2 className="font-semibold text-white">Tester depuis ton Mac</h2>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            Lance <code className="text-neutral-300">npm run dev:mobile</code> (écoute sur
            toutes les interfaces).
          </li>
          <li>
            Trouve l&apos;IP locale du Mac :{" "}
            <code className="text-neutral-300">ipconfig getifaddr en0</code>
          </li>
          <li>
            Sur le téléphone Android (même Wi‑Fi), ouvre Chrome :{" "}
            <code className="text-neutral-300">http://&lt;IP&gt;:3000/dev/haptics</code>
          </li>
          <li>
            Alternative USB :{" "}
            <code className="text-neutral-300">adb reverse tcp:3000 tcp:3000</code> puis{" "}
            <code className="text-neutral-300">http://localhost:3000/dev/haptics</code>
          </li>
        </ol>
        <p className="text-xs text-neutral-500">
          Plateforme détectée : <code className="text-neutral-400">{platform}</code>
        </p>
        <p className="text-xs text-neutral-500">
          iOS Safari ne supporte pas l&apos;API Vibration. Pour les utilisateurs iPhone,
          publie une app native via Capacitor (voir ci-dessous).
        </p>
      </section>
    </main>
  );
}
