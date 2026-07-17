import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { ArchivedHabitsClient } from "@/components/settings/ArchivedHabitsClient";
import { SettingsSubpageHeaderWithBack } from "@/components/settings/SettingsSubpageHeaderWithBack";
import { PageLoadingState } from "@/components/ui/PageLoadingState";

export const metadata: Metadata = {
  title: "Habitudes archivées — Deepna",
};

export default async function ArchivedHabitsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-full flex-1">
      <SettingsSubpageHeaderWithBack title="Habitudes archivées" />
      <div className="mx-auto max-w-lg px-3 py-4 pb-28">
        <Suspense
          fallback={
            <div className="px-1 pb-28 pt-2">
              <PageLoadingState variant="list" label="Chargement des habitudes archivées…" />
            </div>
          }
        >
          <ArchivedHabitsClient />
        </Suspense>
      </div>
    </div>
  );
}
