import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SettingsPrivacyClient } from "@/components/settings/SettingsPrivacyClient";
import { SettingsSubpageHeaderWithBack } from "@/components/settings/SettingsSubpageHeaderWithBack";
import { PageLoadingState } from "@/components/ui/PageLoadingState";

export const metadata: Metadata = {
  title: "Confidentialité et données — Deepna",
};

export default async function SettingsPrivacyPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-full flex-1">
      <SettingsSubpageHeaderWithBack title="Confidentialité et données" />
      <div className="mx-auto max-w-lg px-3 py-4 pb-28">
        <Suspense
          fallback={
            <PageLoadingState variant="list" label="Chargement…" />
          }
        >
          <SettingsPrivacyClient />
        </Suspense>
      </div>
    </div>
  );
}
