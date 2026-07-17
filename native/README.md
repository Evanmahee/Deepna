# Extensions natives Deepna

Ces fichiers sont des **scaffolds** à intégrer après `npx cap add ios` et `npx cap add android`.

## Installation

```bash
npm install @capacitor/cli @capacitor/ios @capacitor/android
npx cap init Deepna com.deepna.app --web-dir=public
npx cap add ios
npx cap add android
```

Pour le développement avec Next.js (pas d'export statique) :

```bash
# Mac : serveur accessible sur le réseau local
npm run dev:mobile

# Simulateur Xcode (localhost)
npm run cap:dev:ios

# iPhone physique (IP LAN auto)
npm run cap:dev:ios:device
```

En production, pointe `CAPACITOR_SERVER_URL` vers ton domaine Deepna.

**Important** : `CapacitorHttp` doit rester **désactivé** (cookies session Supabase dans la WebView).

## iOS — WidgetKit

1. Ouvre `ios/App/App.xcworkspace` dans Xcode.
2. **File → New → Target → Widget Extension** nommée `DeepnaWidget`.
3. Active **App Groups** (`group.com.deepna.app`) sur l'app et l'extension.
4. Copie les fichiers de `native/ios/DeepnaWidget/` dans la cible.
5. Stocke le token widget depuis l'app :

```swift
UserDefaults(suiteName: "group.com.deepna.app")?.set(token, forKey: "widget_api_token")
WidgetCenter.shared.reloadAllTimelines()
```

## Android — Glance

1. Crée un module `widget` dans `android/`.
2. Copie `native/android/` dans ce module.
3. Enregistre le `DeepnaWidgetReceiver` dans `AndroidManifest.xml`.
4. Stocke le token :

```kotlin
context.getSharedPreferences("deepna_widget", Context.MODE_PRIVATE)
  .edit().putString("api_token", token).apply()
```

## API

- `GET /api/widget/snapshot` — données
- `POST /api/widget/actions/habit` — valider
- `POST /api/widget/actions/counter-relapse` — rechute

Header : `Authorization: Bearer dwgt_…`

Voir aussi `docs/widgets-native.md`.
