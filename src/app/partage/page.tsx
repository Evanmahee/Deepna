import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { PartagePageClient } from "@/components/partage/PartagePageClient";

export const metadata: Metadata = {
  title: "Partage — Deepna",
  description: "Équipes de motivation entre amis sur Deepna.",
};

export default async function PartagePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="partage-screen min-h-full flex-1">
      <PartagePageClient />
    </div>
  );
}
