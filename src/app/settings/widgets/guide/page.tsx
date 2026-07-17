import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { WidgetsGuideClient } from "@/components/settings/WidgetsGuideClient";
import { SettingsSubpageHeaderWithBack } from "@/components/settings/SettingsSubpageHeaderWithBack";
import { PageLoadingState } from "@/components/ui/PageLoadingState";

export const metadata: Metadata = {
  title: "Guide widgets — Deepna",
};

export default async function WidgetsGuidePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-full flex-1">
      <SettingsSubpageHeaderWithBack
        title="Guide widgets"
        parentPath="/settings/widgets"
      />
      <Suspense
        fallback={
          <PageLoadingState variant="list" label="Chargement du guide…" />
        }
      >
        <WidgetsGuideClient />
      </Suspense>
    </div>
  );
}
