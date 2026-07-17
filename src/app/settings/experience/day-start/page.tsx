import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SettingsExperienceRedirect } from "@/components/settings/SettingsExperienceRedirect";

export const metadata: Metadata = {
  title: "Début de journée — Deepna",
};

export default async function SettingsDayStartPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <Suspense fallback={null}>
      <SettingsExperienceRedirect hash="settings-section-journee" />
    </Suspense>
  );
}
