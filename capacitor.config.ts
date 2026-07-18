import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl =
  process.env.CAPACITOR_SERVER_URL ??
  process.env.NEXT_PUBLIC_APP_URL ??
  "http://localhost:3000";

const config: CapacitorConfig = {
  appId: "com.deepna.app",
  appName: "Deepna",
  webDir: "public",
  // CapacitorHttp désactivé : il intercepte fetch et peut empêcher la persistance
  // des cookies de session Supabase dans la WebView iOS/Android.
  plugins: {
    CapacitorHttp: {
      enabled: false,
    },
    Preferences: {
      group: "group.com.deepna.app",
    },
  },
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith("http://"),
    androidScheme: "https",
  },
};

export default config;
