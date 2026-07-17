import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PremiumPageClient } from "@/components/premium/PremiumPageClient";

export const metadata: Metadata = {
  title: "Premium — Deepna",
  description:
    "Deepna Premium — statistiques avancées, personnalisation et accompagnement pour tes habitudes.",
};

export default async function PremiumPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isPro = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("subscription_status")
      .eq("id", user.id)
      .maybeSingle();
    isPro = profile?.subscription_status === "active";
  }

  return (
    <div className="premium-screen min-h-full flex-1">
      <PremiumPageClient initialIsPro={isPro} profileResolved={Boolean(user)} />
    </div>
  );
}
