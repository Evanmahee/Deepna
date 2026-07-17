"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  HelpCircle,
  Lightbulb,
  Mail,
  MessageCircle,
} from "lucide-react";
import { FeedbackSheet } from "@/components/settings/FeedbackSheet";
import { SettingsSubpageHeader } from "@/components/settings/SettingsSubpageHeader";
import {
  SettingsCard,
  SettingsIcon,
  SettingsSection,
} from "@/components/settings/SettingsIos";
import { useToast } from "@/components/ui/ToastProvider";
import { triggerMotionHaptic } from "@/lib/motion-haptics";
import {
  parseFeedbackCategoryParam,
  supportBackHref,
  supportBackLabel,
  SUPPORT_EMAIL,
  type FeedbackCategory,
} from "@/lib/feedback";
import { copyText } from "@/lib/widget-native-token";
import type { LucideIcon } from "lucide-react";

const SUPPORT_ICON_BG: Record<string, string> = {
  red: "bg-[#FF3B30]",
  blue: "bg-[#007AFF]",
  yellow: "bg-[#FFCC00]",
  green: "bg-[#34C759]",
};

function SupportActionIcon({
  Icon,
  tone,
}: {
  Icon: LucideIcon;
  tone: keyof typeof SUPPORT_ICON_BG;
}) {
  return (
    <span
      className={`settings-ios-icon ${SUPPORT_ICON_BG[tone] ?? SUPPORT_ICON_BG.blue}`}
      aria-hidden
    >
      <Icon className="h-[18px] w-[18px] text-white" strokeWidth={2.2} />
    </span>
  );
}

export function SupportPageClient() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const from = searchParams.get("from");
  const backHref = supportBackHref(from);
  const backLabel = supportBackLabel(from);

  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackCategory, setFeedbackCategory] = useState<FeedbackCategory>("problem");
  const [emailCopied, setEmailCopied] = useState(false);

  const openFeedback = useCallback((category: FeedbackCategory) => {
    setFeedbackCategory(category);
    setFeedbackOpen(true);
  }, []);

  useEffect(() => {
    const param = parseFeedbackCategoryParam(searchParams.get("feedback"));
    if (!param) return;
    openFeedback(param);
  }, [searchParams, openFeedback]);

  async function handleCopyEmail() {
    const ok = await copyText(SUPPORT_EMAIL);
    if (!ok) {
      showToast("Copie impossible — sélectionne l'adresse manuellement.", { type: "error" });
      return;
    }
    setEmailCopied(true);
    triggerMotionHaptic("success", { key: "copy-email" });
    showToast("Adresse copiée.", { type: "success" });
    window.setTimeout(() => setEmailCopied(false), 2000);
  }

  return (
    <div className="min-h-full flex-1">
      <SettingsSubpageHeader title="Support" backHref={backHref} backLabel={backLabel} />

      <div className="support-settings settings-ios-page mx-auto max-w-lg px-3 pb-28 pt-2">
        <p className="support-settings__intro">
          Une question, un problème ou besoin d&apos;aide ? Choisis l&apos;option qui correspond le
          mieux.
        </p>
        <p className="support-settings__delay">
          Nous lisons chaque message et répondons dès que possible. Les demandes liées à un
          problème bloquant sont traitées en priorité.
        </p>

        <SettingsSection title="Nous écrire">
          <SettingsCard>
            <button
              type="button"
              className="support-settings__card-btn motion-press-subtle"
              onClick={() => openFeedback("problem")}
            >
              <SupportActionIcon Icon={AlertCircle} tone="red" />
              <span className="support-settings__card-body">
                <span className="support-settings__card-title">Signaler un problème</span>
                <span className="support-settings__card-desc">
                  Bug, blocage ou comportement inattendu dans l&apos;app.
                </span>
              </span>
            </button>
            <button
              type="button"
              className="support-settings__card-btn motion-press-subtle"
              onClick={() => openFeedback("question")}
            >
              <SupportActionIcon Icon={HelpCircle} tone="blue" />
              <span className="support-settings__card-body">
                <span className="support-settings__card-title">Poser une question</span>
                <span className="support-settings__card-desc">
                  Comprendre une fonctionnalité ou obtenir de l&apos;aide.
                </span>
              </span>
            </button>
            <button
              type="button"
              className="support-settings__card-btn motion-press-subtle"
              onClick={() => openFeedback("idea")}
            >
              <SupportActionIcon Icon={Lightbulb} tone="yellow" />
              <span className="support-settings__card-body">
                <span className="support-settings__card-title">Suggérer une amélioration</span>
                <span className="support-settings__card-desc">
                  Idées pour faire évoluer Deepna.
                </span>
              </span>
            </button>
          </SettingsCard>
        </SettingsSection>

        <SettingsSection title="Compte">
          <SettingsCard>
            <div className="support-settings__card-btn">
              <SettingsIcon emoji="✉️" tone="purple" />
              <span className="support-settings__card-body">
                <span className="support-settings__card-title">Changer mon adresse email</span>
                <span className="support-settings__card-desc">
                  Écris-nous depuis l&apos;adresse actuellement associée à ton compte. Indique la
                  nouvelle adresse souhaitée — nous te guiderons pour la mise à jour en toute
                  sécurité.
                </span>
                <div className="support-settings__email-row">
                  <a
                    href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Changement d'adresse email Deepna")}`}
                    className="support-settings__email-btn support-settings__email-btn--mailto"
                  >
                    Écrire à l&apos;équipe
                  </a>
                </div>
              </span>
            </div>
          </SettingsCard>
        </SettingsSection>

        <SettingsSection title="Contact direct">
          <SettingsCard>
            <div className="support-settings__card-btn">
              <SupportActionIcon Icon={Mail} tone="green" />
              <span className="support-settings__card-body">
                <span className="support-settings__card-title">Contacter {SUPPORT_EMAIL}</span>
                <span className="support-settings__card-desc">
                  Pour tout autre sujet, tu peux nous joindre directement par email.
                </span>
                <div className="support-settings__email-row">
                  <button
                    type="button"
                    className={[
                      "support-settings__email-btn support-settings__email-btn--copy",
                      emailCopied ? "support-settings__email-btn--copy--copied" : "",
                    ].join(" ")}
                    onClick={() => void handleCopyEmail()}
                  >
                    {emailCopied ? "Copié" : "Copier l'adresse"}
                  </button>
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="support-settings__email-btn support-settings__email-btn--mailto"
                  >
                    <MessageCircle className="mr-1.5 inline h-3.5 w-3.5" strokeWidth={2} aria-hidden />
                    Ouvrir Mail
                  </a>
                </div>
              </span>
            </div>
          </SettingsCard>
        </SettingsSection>
      </div>

      <FeedbackSheet
        key={feedbackOpen ? `feedback-${feedbackCategory}` : "feedback-closed"}
        open={feedbackOpen}
        initialCategory={feedbackCategory}
        onClose={() => setFeedbackOpen(false)}
      />
    </div>
  );
}
