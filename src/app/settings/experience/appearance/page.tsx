import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SettingsAppearanceSection } from "@/components/settings/SettingsAppearanceSection";
import { SettingsSubpageHeaderWithBack } from "@/components/settings/SettingsSubpageHeaderWithBack";
import { PageLoadingState } from "@/components/ui/PageLoadingState";

export const metadata: Metadata = {
  title: "Apparence — Deepna",
};

export default async function SettingsAppearancePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-full flex-1">
      <SettingsSubpageHeaderWithBack title="Apparence" />
      <div className="mx-auto max-w-lg px-3 py-4 pb-28">
        <Suspense
          fallback={
            <PageLoadingState variant="list" label="Chargement de l'apparence…" />
          }
        >
          <SettingsAppearanceSection />
        </Suspense>
      </div>
    </div>
  );
}
