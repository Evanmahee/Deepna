import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SettingsExperienceRedirect } from "@/components/settings/SettingsExperienceRedirect";

export const metadata: Metadata = {
  title: "Pastilles et affichage — Deepna",
};

export default async function SettingsDisplayPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <Suspense fallback={null}>
      <SettingsExperienceRedirect hash="settings-section-preferences" />
    </Suspense>
  );
}
