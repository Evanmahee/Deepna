import type { Metadata, Viewport } from "next";
import { Geist_Mono, Noto_Color_Emoji, Plus_Jakarta_Sans } from "next/font/google";
import { SupabaseAuthSync } from "@/components/auth/SupabaseAuthSync";
import { NativeNavHistory } from "@/components/nav/NativeNavHistory";
import { AppChrome } from "@/components/AppChrome";
import { PushRegister } from "@/components/PushRegister";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LiquidGlassDefs } from "@/components/ui/LiquidGlassDefs";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { COLOR_SCHEME_BOOTSTRAP_SCRIPT } from "@/lib/color-scheme-prefs";
import { APPEARANCE_PREFS_BOOTSTRAP_SCRIPT } from "@/lib/appearance-prefs";
import "./globals.css";
import "./create-habit-flow.css";

const geistSans = Plus_Jakarta_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Rendu emoji identique sur toutes les plateformes (style Google).
// Découpée en tranches unicode-range : seuls les segments réellement
// affichés sont téléchargés, d'où preload désactivé.
const notoColorEmoji = Noto_Color_Emoji({
  variable: "--font-noto-emoji",
  subsets: ["emoji"],
  weight: "400",
  preload: false,
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: "Deepna",
  description: "Développement personnel — Deepna",
  applicationName: "Deepna",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#fbfbfa",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      className={`${geistSans.variable} ${geistMono.variable} ${notoColorEmoji.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <script
          dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_BOOTSTRAP_SCRIPT }}
        />
        <script
          dangerouslySetInnerHTML={{ __html: APPEARANCE_PREFS_BOOTSTRAP_SCRIPT }}
        />
      </head>
      <body className="flex min-h-full flex-col text-foreground">
        <LiquidGlassDefs />
        <ThemeProvider>
          <ToastProvider>
            <SupabaseAuthSync />
            <NativeNavHistory />
            <PushRegister />
            <AppChrome>{children}</AppChrome>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
