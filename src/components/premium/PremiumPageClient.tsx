"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Crown, Sparkles, X } from "lucide-react";
import { PageHeader } from "@/components/nav/PageHeader";
import { PromoCodeSheet } from "@/components/settings/PromoCodeSheet";
import { PageLoadingState } from "@/components/ui/PageLoadingState";
import {
  PREMIUM_FAQ,
  PREMIUM_FEATURES,
  premiumPriceLabel,
} from "@/lib/premium-features";
import { openStripePortal, startStripeCheckout } from "@/lib/stripe-client";

type PremiumPageClientProps = {
  initialIsPro?: boolean;
  /** true quand le serveur a pu lire le profil (session cookie OK). */
  profileResolved?: boolean;
};

function PlanCell({ value }: { value: boolean | "partial" }) {
  if (value === true) {
    return (
      <span className="premium-plan-cell premium-plan-cell--yes" aria-label="Inclus">
        <Check className="h-4 w-4" strokeWidth={2.5} />
      </span>
    );
  }
  if (value === "partial") {
    return <span className="premium-plan-cell premium-plan-cell--partial">Limité</span>;
  }
  return (
    <span className="premium-plan-cell premium-plan-cell--no" aria-label="Non inclus">
      <X className="h-4 w-4" strokeWidth={2.2} />
    </span>
  );
}

export function PremiumPageClient({
  initialIsPro = false,
  profileResolved = false,
}: PremiumPageClientProps) {
  const router = useRouter();
  const [isPro, setIsPro] = useState(initialIsPro);
  const [profileLoading, setProfileLoading] = useState(!profileResolved);
  const [loading, setLoading] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (profileResolved) return;
    void (async () => {
      try {
        const res = await fetch("/api/profile", { credentials: "include" });
        if (!res.ok) return;
        const json = (await res.json()) as { subscription_status?: string };
        setIsPro(json.subscription_status === "active");
      } catch {
        /* page marketing accessible sans session */
      } finally {
        setProfileLoading(false);
      }
    })();
  }, [profileResolved]);

  function requireSession(): boolean {
    if (profileResolved) return true;
    router.push("/login?next=/premium");
    return false;
  }

  async function handleSubscribe(promotionCode?: string) {
    if (!requireSession()) return;
    setLoading(true);
    setErr(null);
    try {
      const url = await startStripeCheckout(promotionCode);
      window.location.assign(url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setLoading(false);
    }
  }

  async function handleManage() {
    if (!requireSession()) return;
    setLoading(true);
    setErr(null);
    try {
      const url = await openStripePortal();
      window.location.assign(url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Erreur");
      setLoading(false);
    }
  }

  const priceLabel = premiumPriceLabel();

  if (profileLoading) {
    return (
      <>
        <PageHeader
          title="Deepna Premium"
          subtitle="Chargement…"
          centerTitle
          closeHref="/"
        />
        <div className="premium-page-body mx-auto flex max-w-lg flex-col px-4 py-6 pb-36">
          <PageLoadingState variant="generic" label="Chargement de ton abonnement…" />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Deepna Premium"
        subtitle={isPro ? "Plan Pro actif" : "Passe au niveau supérieur"}
        centerTitle
        closeHref="/"
      />

      <div className="premium-page-body mx-auto flex max-w-lg flex-col gap-5 px-4 py-6 pb-36">
        <section className="premium-hero-card">
          <div className="premium-hero-card__glow" aria-hidden />
          <div className="premium-hero-card__body">
            <span className="premium-hero-card__icon" aria-hidden>
              <Crown className="h-6 w-6" strokeWidth={2} />
            </span>
            <div className="min-w-0">
              <h2 className="premium-hero-card__title">
                {isPro ? "Merci d'être Pro" : "Débloque tout Deepna"}
              </h2>
              <p className="premium-hero-card__desc">
                {isPro
                  ? "Tu profites de toutes les fonctionnalités avancées. Gère ton abonnement ci-dessous."
                  : "Statistiques avancées, personnalisation et accompagnement pour ancrer tes habitudes."}
              </p>
            </div>
          </div>
          {!isPro ? (
            <p className="premium-hero-card__price">
              <span className="premium-hero-card__price-value">{priceLabel}</span>
              <span className="premium-hero-card__price-note"> · annulable à tout moment</span>
            </p>
          ) : (
            <span className="premium-hero-card__badge">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={2} />
              Pro actif
            </span>
          )}
        </section>

        <section className="premium-compare-card glass rounded-2xl p-4">
          <p className="premium-section-label">Comparatif</p>
          <div className="premium-compare-table mt-3">
            <div className="premium-compare-row premium-compare-row--head">
              <span>Fonctionnalité</span>
              <span>Gratuit</span>
              <span>Pro</span>
            </div>
            {PREMIUM_FEATURES.map((feature) => (
              <div key={feature.id} className="premium-compare-row">
                <span className="premium-compare-label">{feature.label}</span>
                <PlanCell value={feature.free} />
                <PlanCell value={feature.pro} />
              </div>
            ))}
          </div>
        </section>

        <section className="premium-faq-card glass rounded-2xl p-4">
          <p className="premium-section-label">Questions fréquentes</p>
          <ul className="premium-faq-list mt-3 space-y-3">
            {PREMIUM_FAQ.map((item) => (
              <li key={item.q} className="premium-faq-item">
                <p className="premium-faq-q">{item.q}</p>
                <p className="premium-faq-a">{item.a}</p>
              </li>
            ))}
          </ul>
        </section>

        {err ? <p className="text-sm text-red-400">{err}</p> : null}

        <p className="premium-footnote text-center text-xs leading-relaxed">
          Paiement sécurisé par Stripe. Tu peux aussi gérer l&apos;abonnement depuis{" "}
          <Link href="/settings" className="font-medium text-[var(--premium-accent)]">
            Réglages
          </Link>
          .
        </p>
      </div>

      <div className="premium-cta-bar">
        <div className="premium-cta-bar__inner mx-auto flex max-w-lg flex-col gap-2 px-4 py-3">
          {isPro ? (
            <button
              type="button"
              disabled={loading}
              onClick={() => void handleManage()}
              className="premium-cta-btn premium-cta-btn--primary"
            >
              {loading ? "Redirection…" : "Gérer mon abonnement"}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleSubscribe()}
                className="premium-cta-btn premium-cta-btn--primary"
              >
                {loading ? "Redirection…" : `S'abonner · ${priceLabel}`}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => setPromoOpen(true)}
                className="premium-cta-btn premium-cta-btn--secondary"
              >
                J&apos;ai un code d&apos;offre
              </button>
            </>
          )}
        </div>
      </div>

      <PromoCodeSheet
        open={promoOpen}
        loading={loading}
        onClose={() => setPromoOpen(false)}
        onSubmit={(code) => {
          setPromoOpen(false);
          void handleSubscribe(code);
        }}
      />
    </>
  );
}
