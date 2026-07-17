"use client";

import { useSearchParams } from "next/navigation";
import { AppLink } from "@/components/ui/AppLink";
import { isSettingsFromProfile } from "@/lib/profile-settings-nav";

export function WidgetsGuideClient() {
  const from = useSearchParams().get("from");
  const fromProfile = isSettingsFromProfile(from);
  const widgetsHref = fromProfile ? "/settings/widgets?from=profile" : "/settings/widgets";

  return (
    <article className="settings-guide-page settings-ios-page mx-auto max-w-lg px-3 py-4">
      <p className="settings-guide-page__intro">
        Les widgets d&apos;écran d&apos;accueil nécessitent l&apos;app native Capacitor. La PWA
        web utilise la même API mais ne peut pas s&apos;installer comme widget système iOS ou
        Android.
      </p>

      <section className="settings-guide-page__section">
        <h2>1. Générer un token</h2>
        <p>
          Depuis{" "}
          <AppLink href={widgetsHref}>Paramètres → Widgets d&apos;écran d&apos;accueil</AppLink>,
          crée un token pour iOS ou Android. Copie-le immédiatement : il ne sera plus affiché.
        </p>
      </section>

      <section className="settings-guide-page__section">
        <h2>2. API snapshot</h2>
        <pre className="settings-guide-page__code">
          {`GET /api/widget/snapshot
Authorization: Bearer dwgt_…`}
        </pre>
        <p>
          Retourne les payloads Aujourd&apos;hui, Compteur, Focus et Mantra. Rafraîchissement
          recommandé : toutes les 60 secondes maximum.
        </p>
      </section>

      <section className="settings-guide-page__section">
        <h2>3. Actions rapides</h2>
        <ul>
          <li>
            <code>POST /api/widget/actions/habit</code> — valider une habitude
          </li>
          <li>
            <code>POST /api/widget/actions/counter-relapse</code> — signaler une rechute
          </li>
        </ul>
      </section>

      <section className="settings-guide-page__section">
        <h2>4. iOS (WidgetKit)</h2>
        <p>
          Ajoute une Widget Extension, partage un App Group avec l&apos;app, stocke le token dans{" "}
          <code>UserDefaults(suiteName:)</code>, et mappe les tailles small / medium / large aux
          maquettes de la page Widgets.
        </p>
      </section>

      <section className="settings-guide-page__section">
        <h2>5. Android (Glance)</h2>
        <p>
          Crée un <code>GlanceAppWidget</code>, stocke le token en{" "}
          <code>EncryptedSharedPreferences</code>, et planifie le refresh via{" "}
          <code>WorkManager</code>.
        </p>
      </section>

      <p className="settings-guide-page__footnote">
        Documentation complète : <code>docs/widgets-native.md</code> dans le dépôt.
      </p>
    </article>
  );
}
