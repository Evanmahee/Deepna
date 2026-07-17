import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SettingsShortcutsClient } from "@/components/settings/SettingsShortcutsClient";
import { SettingsSubpageHeaderWithBack } from "@/components/settings/SettingsSubpageHeaderWithBack";
import { PageLoadingState } from "@/components/ui/PageLoadingState";

export const metadata: Metadata = {
  title: "Raccourcis et actions rapides — Deepna",
};

export default async function SettingsShortcutsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-full flex-1">
      <SettingsSubpageHeaderWithBack title="Raccourcis et actions rapides" />
      <div className="mx-auto max-w-lg px-3 py-4 pb-28">
        <Suspense
          fallback={
            <PageLoadingState variant="list" label="Chargement des raccourcis…" />
          }
        >
          <SettingsShortcutsClient />
        </Suspense>
      </div>
    </div>
  );
}
