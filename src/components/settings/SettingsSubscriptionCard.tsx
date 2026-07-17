"use client";

import { Check, Crown, Sparkles } from "lucide-react";
import {
  premiumPriceLabel,
  SUBSCRIPTION_PRO_HIGHLIGHTS,
  subscriptionPlanInfo,
} from "@/lib/premium-features";
import { isRestorePurchasesSupported } from "@/lib/restore-purchases";

type SettingsSubscriptionCardProps = {
  subscriptionStatus: string;
  loading?: boolean;
  /** Affichée uniquement si fournie par l'API — jamais inventée. */
  renewalDate?: string | null;
  onSubscribe: () => void;
  onManage: () => void;
  onPromoCode?: () => void;
  onRestorePurchases?: () => void;
};

function formatRenewalDate(iso: string): string | null {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function SettingsSubscriptionCard({
  subscriptionStatus,
  loading = false,
  renewalDate,
  onSubscribe,
  onManage,
  onPromoCode,
  onRestorePurchases,
}: SettingsSubscriptionCardProps) {
  const { isPro, planName, statusLabel } = subscriptionPlanInfo(subscriptionStatus);
  const formattedRenewal = renewalDate ? formatRenewalDate(renewalDate) : null;
  const showRestore = isRestorePurchasesSupported();
  const priceLabel = premiumPriceLabel();

  return (
    <div className="subscription-settings-card" id="settings-subscription">
      <div className="subscription-settings-card__glow" aria-hidden />
      <div className="subscription-settings-card__inner">
        <div className="subscription-settings-card__head">
          <span
            className={[
              "subscription-settings-card__icon",
              isPro ? "subscription-settings-card__icon--pro" : "",
            ].join(" ")}
            aria-hidden
          >
            {isPro ? (
              <Sparkles size={20} strokeWidth={2} />
            ) : (
              <Crown size={20} strokeWidth={2} />
            )}
          </span>
          <div className="subscription-settings-card__meta">
            <p className="subscription-settings-card__plan">{planName}</p>
            <div className="subscription-settings-card__status-row">
              <p className="subscription-settings-card__status">
                Statut : {statusLabel}
              </p>
              {isPro ? (
                <span className="subscription-settings-card__badge">Pro</span>
              ) : null}
            </div>
            {formattedRenewal ? (
              <p className="subscription-settings-card__renewal">
                Renouvellement le {formattedRenewal}
              </p>
            ) : null}
          </div>
        </div>

        <ul className="subscription-settings-card__features" aria-label="Fonctionnalités">
          {SUBSCRIPTION_PRO_HIGHLIGHTS.map((feature) => (
            <li key={feature.id} className="subscription-settings-card__feature">
              <Check
                className={[
                  "subscription-settings-card__feature-icon h-3.5 w-3.5",
                  isPro ? "subscription-settings-card__feature-icon--pro" : "",
                ].join(" ")}
                strokeWidth={2.5}
                aria-hidden
              />
              <span>{feature.label}</span>
            </li>
          ))}
        </ul>

        {!isPro ? (
          <div className="subscription-settings-card__compare">
            <p className="subscription-settings-card__compare-note">
              Le plan gratuit couvre l&apos;essentiel. Deepna Pro débloque les outils
              avancés pour aller plus loin — sans publicité ni pression.
            </p>
          </div>
        ) : null}

        <div className="subscription-settings-card__actions">
          {isPro ? (
            <button
              type="button"
              className="subscription-settings-card__cta subscription-settings-card__cta--manage"
              disabled={loading}
              onClick={onManage}
            >
              {loading ? "Redirection…" : "Gérer mon abonnement"}
            </button>
          ) : (
            <button
              type="button"
              className="subscription-settings-card__cta"
              disabled={loading}
              onClick={onSubscribe}
            >
              {loading ? "Redirection…" : "Découvrir Deepna Pro"}
            </button>
          )}

          {!isPro ? (
            <div className="subscription-settings-card__secondary-actions">
              {onPromoCode ? (
                <button
                  type="button"
                  className="subscription-settings-card__link"
                  disabled={loading}
                  onClick={onPromoCode}
                >
                  J&apos;ai un code d&apos;offre
                </button>
              ) : null}
              {showRestore && onRestorePurchases ? (
                <button
                  type="button"
                  className="subscription-settings-card__link"
                  disabled={loading}
                  onClick={onRestorePurchases}
                >
                  Restaurer les achats
                </button>
              ) : null}
            </div>
          ) : null}

          {!isPro ? (
            <p className="subscription-settings-card__footnote">
              {priceLabel} · annulable à tout moment · paiement sécurisé par Stripe
            </p>
          ) : (
            <p className="subscription-settings-card__footnote">
              Facturation et annulation via le portail Stripe
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function SubscriptionCheckoutSuccess({
  onDismiss,
}: {
  onDismiss: () => void;
}) {
  return (
    <div className="subscription-checkout-success" role="status">
      <span className="subscription-checkout-success__icon" aria-hidden>
        <Sparkles size={18} strokeWidth={2} />
      </span>
      <div className="subscription-checkout-success__text">
        <p className="subscription-checkout-success__title">Deepna Pro est activé</p>
        <p className="subscription-checkout-success__desc">
          Merci pour ta confiance — profite de toutes les fonctionnalités avancées.
        </p>
      </div>
      <button
        type="button"
        className="subscription-checkout-success__dismiss"
        aria-label="Fermer"
        onClick={onDismiss}
      >
        ×
      </button>
    </div>
  );
}
