import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SupportPageClient } from "@/components/support/SupportPageClient";
import { PageLoadingState } from "@/components/ui/PageLoadingState";

export const metadata: Metadata = {
  title: "Support — Deepna",
};

export default async function SupportPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-full flex-1">
          <PageLoadingState variant="list" label="Chargement du support…" />
        </div>
      }
    >
      <SupportPageClient />
    </Suspense>
  );
}
