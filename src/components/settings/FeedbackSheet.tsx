"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ImagePlus, X } from "lucide-react";
import { glassInputClass } from "@/lib/glass";
import { AppSheetBody } from "@/components/ui/AppSheetBody";
import { SheetOverlay } from "@/components/ui/SheetOverlay";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { useHideBottomNav } from "@/lib/use-hide-bottom-nav";
import {
  buildFeedbackMessage,
  FEEDBACK_CATEGORIES,
  FEEDBACK_MAX_LEN,
  FEEDBACK_MIN_LEN,
  screenshotAcceptTypes,
  SUPPORT_EMAIL,
  validateScreenshotFile,
  type FeedbackCategory,
} from "@/lib/feedback";

type FeedbackSheetProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  initialCategory?: FeedbackCategory;
};

type FeedbackStep = "form" | "success";

export function FeedbackSheet({
  open,
  onClose,
  onSuccess,
  initialCategory = "idea",
}: FeedbackSheetProps) {
  useHideBottomNav(open);

  const titleId = useId();
  const descId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<FeedbackStep>("form");
  const [category, setCategory] = useState<FeedbackCategory>(initialCategory);
  const [message, setMessage] = useState("");
  const [includeContext, setIncludeContext] = useState(false);
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [discardPrompt, setDiscardPrompt] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStep("form");
    setCategory(initialCategory);
    setMessage("");
    setIncludeContext(false);
    setScreenshot(null);
    setScreenshotPreview(null);
    setSubmitting(false);
    setErr(null);
    setDiscardPrompt(false);
  }, [open, initialCategory]);

  useEffect(() => {
    return () => {
      if (screenshotPreview) URL.revokeObjectURL(screenshotPreview);
    };
  }, [screenshotPreview]);

  if (!open) return null;

  const trimmed = message.trim();
  const composedLength = buildFeedbackMessage({
    category,
    message: trimmed,
    includeContext,
    screenshotName: screenshot?.name ?? null,
  }).length;
  const canSubmit =
    trimmed.length >= FEEDBACK_MIN_LEN &&
    composedLength <= FEEDBACK_MAX_LEN &&
    !submitting &&
    step === "form";
  const hasDraft = trimmed.length > 0;
  const backdropDismissible = !hasDraft && !submitting && step !== "success";

  function clearScreenshot() {
    if (screenshotPreview) URL.revokeObjectURL(screenshotPreview);
    setScreenshot(null);
    setScreenshotPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleScreenshotChange(file: File | undefined) {
    if (!file) return;
    const validationError = validateScreenshotFile(file);
    if (validationError) {
      setErr(validationError);
      return;
    }
    clearScreenshot();
    setScreenshot(file);
    setScreenshotPreview(URL.createObjectURL(file));
    setErr(null);
  }

  function requestClose() {
    if (submitting) return;
    if (step === "success") {
      onClose();
      return;
    }
    if (hasDraft) {
      setDiscardPrompt(true);
      return;
    }
    onClose();
  }

  function handleBackdropClose() {
    if (!backdropDismissible) {
      if (hasDraft) setDiscardPrompt(true);
      return;
    }
    requestClose();
  }

  async function handleSubmit() {
    if (!canSubmit) return;
    setErr(null);
    setSubmitting(true);
    try {
      const payload = buildFeedbackMessage({
        category,
        message: trimmed,
        includeContext,
        screenshotName: screenshot?.name ?? null,
      });
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: payload }),
      });
      const json = (await res.json()) as { error?: string; migration_pending?: boolean };
      if (!res.ok) {
        throw new Error(json.error ?? "Envoi impossible");
      }
      setStep("success");
      onSuccess?.();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Envoi impossible");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SheetOverlay
      onClose={handleBackdropClose}
      placement="bottom"
      backdropClassName={backdropDismissible ? undefined : "pointer-events-none"}
    >
      <AppSheetBody
        shader={false}
        expanded
        className="feedback-sheet overflow-y-auto rounded-t-[32px] px-4 pb-8 pt-3"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
      >
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-white/20" aria-hidden />

        {step === "success" ? (
          <div className="feedback-sheet__success">
            <Check className="mx-auto h-10 w-10 text-emerald-400" strokeWidth={2} aria-hidden />
            <p className="feedback-sheet__success-title">Message envoyé</p>
            <p className="feedback-sheet__success-text" id={descId}>
              Merci pour ton retour — on le lit avec attention. En cas d&apos;urgence, écris aussi à{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
            </p>
            <div className="feedback-sheet__actions">
              <button
                type="button"
                className="feedback-sheet__btn feedback-sheet__btn--primary"
                onClick={onClose}
              >
                Fermer
              </button>
            </div>
          </div>
        ) : (
          <>
            <h2 id={titleId} className="text-lg font-semibold text-white">
              Envoyer un retour
            </h2>
            <p id={descId} className="mt-1 text-sm leading-relaxed text-white/45">
              Partage une idée, signale un problème ou pose une question.
            </p>

            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-white/40">
              Catégorie
            </p>
            <div className="feedback-sheet__categories" role="group" aria-label="Catégorie">
              {FEEDBACK_CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="feedback-sheet__category"
                  data-active={category === item.id}
                  aria-pressed={category === item.id}
                  disabled={submitting}
                  onClick={() => setCategory(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <label className="mt-4 block text-sm font-medium text-white/80" htmlFor="feedback-message">
              Message
            </label>
            <textarea
              id="feedback-message"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setDiscardPrompt(false);
              }}
              placeholder="Décris ton idée, ton problème ou ta question…"
              maxLength={FEEDBACK_MAX_LEN}
              rows={6}
              disabled={submitting}
              className={`${glassInputClass} mt-2 w-full resize-none rounded-xl px-3 py-3 text-sm leading-relaxed placeholder:text-white/30`}
            />

            <div
              className={[
                "feedback-sheet__counter",
                composedLength > FEEDBACK_MAX_LEN ? "feedback-sheet__counter--warn" : "",
              ].join(" ")}
            >
              <span>
                {trimmed.length < FEEDBACK_MIN_LEN
                  ? `Minimum ${FEEDBACK_MIN_LEN} caractères`
                  : "Prêt à envoyer"}
              </span>
              <span className="tabular-nums">
                {composedLength}/{FEEDBACK_MAX_LEN}
              </span>
            </div>

            <div className="feedback-sheet__attach">
              <span className="feedback-sheet__attach-label">Capture d&apos;écran (optionnel)</span>
              <p className="feedback-sheet__attach-hint">
                Ajoute une capture pour illustrer ton message. Elle n&apos;est pas envoyée
                automatiquement — tu pourras la transférer par email si besoin.
              </p>
              <div className="feedback-sheet__attach-actions">
                <button
                  type="button"
                  className="feedback-sheet__attach-btn"
                  disabled={submitting}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus className="mr-1.5 inline h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                  Joindre une image
                </button>
                {screenshot ? (
                  <button
                    type="button"
                    className="feedback-sheet__attach-btn"
                    disabled={submitting}
                    onClick={clearScreenshot}
                  >
                    Retirer
                  </button>
                ) : null}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept={screenshotAcceptTypes()}
                className="sr-only"
                onChange={(e) => handleScreenshotChange(e.target.files?.[0])}
              />
              {screenshot && screenshotPreview ? (
                <div className="feedback-sheet__attach-preview">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={screenshotPreview}
                    alt="Aperçu de la capture"
                    className="feedback-sheet__attach-thumb"
                  />
                  <span className="feedback-sheet__attach-name">{screenshot.name}</span>
                  <button
                    type="button"
                    className="feedback-sheet__attach-btn"
                    aria-label="Retirer la capture"
                    onClick={clearScreenshot}
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={2} />
                  </button>
                </div>
              ) : null}
            </div>

            <label className="feedback-sheet__context">
              <input
                type="checkbox"
                checked={includeContext}
                disabled={submitting}
                onChange={(e) => setIncludeContext(e.target.checked)}
              />
              <span className="feedback-sheet__context-copy">
                <span className="feedback-sheet__context-title">Inclure le contexte technique</span>
                <span className="feedback-sheet__context-desc">
                  Version de l&apos;app, plateforme et page actuelle — sans données personnelles ni
                  habitudes.
                </span>
              </span>
            </label>

            <p className="feedback-sheet__fallback">
              En secours :{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            </p>

            {err ? <InlineAlert message={err} /> : null}

            {discardPrompt ? (
              <div className="feedback-sheet__discard" role="alert">
                <p className="feedback-sheet__discard-text">Abandonner ton message en cours ?</p>
                <div className="feedback-sheet__discard-actions">
                  <button
                    type="button"
                    className="feedback-sheet__btn feedback-sheet__btn--secondary"
                    onClick={() => setDiscardPrompt(false)}
                  >
                    Continuer
                  </button>
                  <button
                    type="button"
                    className="feedback-sheet__btn feedback-sheet__btn--secondary"
                    onClick={onClose}
                  >
                    Abandonner
                  </button>
                </div>
              </div>
            ) : null}

            <div className="feedback-sheet__actions">
              <button
                type="button"
                onClick={requestClose}
                disabled={submitting}
                className="feedback-sheet__btn feedback-sheet__btn--secondary"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={!canSubmit}
                className="feedback-sheet__btn feedback-sheet__btn--primary"
              >
                {submitting ? "Envoi…" : "Envoyer"}
              </button>
            </div>
          </>
        )}
      </AppSheetBody>
    </SheetOverlay>
  );
}
