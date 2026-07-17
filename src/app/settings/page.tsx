import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { SettingsPageHeader } from "@/components/settings/SettingsPageHeader";
import { SettingsClient } from "@/components/settings/SettingsClient";
import { PageLoadingState } from "@/components/ui/PageLoadingState";

export const metadata: Metadata = {
  title: "Paramètres — Deepna",
};

type SettingsPageProps = {
  searchParams: Promise<{ sort?: string; checkout?: string }>;
};

export default async function SettingsPage({ searchParams }: SettingsPageProps) {
  await searchParams;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-full flex-1">
      <SettingsPageHeader />
      <div className="mx-auto max-w-lg px-3 py-4 pb-28">
        <Suspense
          fallback={<PageLoadingState variant="list" label="Chargement des paramètres…" />}
        >
          <SettingsClient />
        </Suspense>
      </div>
    </div>
  );
}
