# Widgets natifs iOS / Android

Deepna expose une API widget utilisée par les extensions natives (WidgetKit sur iOS, Jetpack Glance sur Android). La PWA web ne peut pas installer de widgets système ; il faut le shell Capacitor.

## Architecture

```
┌─────────────────────┐     Bearer dwgt_*      ┌──────────────────────────┐
│ Widget extension    │ ─────────────────────► │ GET /api/widget/snapshot │
│ (iOS / Android)     │                        │ POST …/actions/*         │
└─────────────────────┘                        └──────────────────────────┘
         ▲                                              │
         │ App Group / SharedPreferences               ▼
┌─────────────────────┐                        ┌──────────────────────────┐
│ App Capacitor       │ ◄── token stocké ──── │ Paramètres → Widgets     │
└─────────────────────┘                        └──────────────────────────┘
```

## Types de widgets

| Widget | Petit | Moyen | Grand |
|--------|-------|-------|-------|
| **Aujourd'hui** | Anneau + % | Progression + prochaine action + valider | 3 habitudes prioritaires |
| **Compteur** | Timer compact | Timer + record + icône | Timer + action « J'ai rechuté » |
| **Focus** | Habitude + temps restant | — | — |
| **Mantra** | Texte du jour | — | — |

Les payloads sont dans `src/types/widgets.ts`. La logique métier est dans `src/lib/widget-snapshot.ts`.

## API

### Snapshot (lecture)

```http
GET /api/widget/snapshot
Authorization: Bearer dwgt_xxxxxxxx
```

Réponse : `WidgetSnapshot` avec `today`, `counter`, `focus`, `mantra`, `prefs`.

Cache recommandé côté extension : 60 s (`Cache-Control: private, max-age=60`).

### Valider une habitude

```http
POST /api/widget/actions/habit
Authorization: Bearer dwgt_xxxxxxxx
Content-Type: application/json

{ "habit_id": "uuid" }
```

### Rechute compteur

```http
POST /api/widget/actions/counter-relapse
Authorization: Bearer dwgt_xxxxxxxx
Content-Type: application/json

{ "counter_id": "uuid" }
```

### Préférences (session utilisateur uniquement)

```http
PATCH /api/widget/prefs
{ "focus_habit_id": "uuid|null", "counter_widget_id": "uuid|null" }
```

## Tokens

1. L'utilisateur ouvre **Paramètres → Widgets** dans l'app.
2. Il génère un token (`POST /api/widget/tokens`).
3. L'app native stocke le token dans un conteneur partagé avec l'extension :
   - **iOS** : App Group (`group.com.deepna.app`)
   - **Android** : `SharedPreferences` du process widget

Le token n'est affiché qu'une fois. Format : `dwgt_` + secret aléatoire, hashé en SHA-256 en base.

## iOS — WidgetKit

### Prérequis

```bash
npx cap add ios
```

### Extension

1. Xcode → **File → New → Target → Widget Extension**
2. Activer **App Groups** sur l'app et l'extension (même identifiant).
3. Dans le `TimelineProvider`, lire `widget_api_token` + `widget_api_base_url` depuis `UserDefaults(suiteName: "group.com.deepna.app")` puis appeler `GET {base}/api/widget/snapshot`.
   - Le plugin Capacitor `WidgetToken` écrit ces clés (et recharge les timelines).
   - **Ne pas** compter sur `@capacitor/preferences` : l’option `group` est un préfixe de clé dans `UserDefaults.standard`, pas un vrai App Group.
4. Mapper les familles :
   - `systemSmall` → Aujourd'hui petit, Focus, Mantra
   - `systemMedium` → Aujourd'hui moyen, Compteur
   - `systemLarge` → Aujourd'hui grand

### Actions rapides

Utiliser `AppIntent` (iOS 17+) pour « Valider » et « J'ai rechuté » : l'intent appelle l'API action puis `WidgetCenter.shared.reloadAllTimelines()`.

### Deep links

Les champs `deep_link` des payloads pointent vers des routes Deepna (`/?habit=…`, `/compteurs?c=…`).

## Android — Jetpack Glance

### Prérequis

```bash
npx cap add android
```

### Module widget

1. Créer un module `widget` avec `GlanceAppWidget`.
2. Stocker le token via `EncryptedSharedPreferences` accessible au worker de refresh.
3. Utiliser `WorkManager` pour rafraîchir toutes les 15–60 min (respecter les quotas batterie).
4. Boutons d'action : `ActionCallback` → requête HTTP → `GlanceAppWidgetManager.update`.

Tailles : `GlanceSizeMode.Responsive` avec breakpoints small / medium / large alignés sur les maquettes de `WidgetPreviewGallery`.

## Migration base de données

Appliquer `supabase/migrations/202607150001_widget_tokens.sql` :

- `widget_tokens` — tokens hashés par utilisateur
- `widget_prefs` — habitude focus et compteur préférés

## Tests

```bash
npm run test -- src/lib/widget-snapshot.test.ts
```

## Prochaines étapes

- [ ] Initialiser `ios/` et `android/` avec Capacitor
- [ ] Implémenter les extensions Swift / Kotlin
- [ ] Pont Capacitor pour écrire le token dans le conteneur partagé depuis les réglages natifs
- [ ] Soumettre les widgets à l'App Store / Play Store avec l'app principale
