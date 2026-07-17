import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SettingsExperienceNotificationsClient } from "@/components/settings/SettingsExperienceNotificationsClient";
import { SettingsSubpageHeaderWithBack } from "@/components/settings/SettingsSubpageHeaderWithBack";

export const metadata: Metadata = {
  title: "Notifications et sons — Deepna",
};

export default async function SettingsNotificationsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-full flex-1">
      <SettingsSubpageHeaderWithBack title="Notifications et sons" />
      <div className="mx-auto max-w-lg px-3 py-4 pb-28">
        <SettingsExperienceNotificationsClient />
      </div>
    </div>
  );
}
