import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SettingsWidgetsClient } from "@/components/settings/SettingsWidgetsClient";
import { SettingsSubpageHeaderWithBack } from "@/components/settings/SettingsSubpageHeaderWithBack";

export const metadata: Metadata = {
  title: "Widgets d'écran d'accueil — Deepna",
};

export default async function SettingsWidgetsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-full flex-1">
      <SettingsSubpageHeaderWithBack title="Widgets d'écran d'accueil" />
      <div className="mx-auto max-w-lg px-3 py-4 pb-28">
        <SettingsWidgetsClient />
      </div>
    </div>
  );
}
