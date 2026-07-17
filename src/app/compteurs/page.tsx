import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CompteursPageClient } from "@/components/compteurs/CompteursPageClient";
import type { QuitCounterPeriodRow, QuitCounterRow } from "@/types/quit-counters";

export const metadata: Metadata = {
  title: "Compteurs — Deepna",
};

export default async function CompteursPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  const { data: counters, error: countersError } = await supabase
    .from("quit_counters")
    .select("*")
    .eq("user_id", user.id)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  const rows = (counters ?? []) as QuitCounterRow[];
  const ids = rows.map((c) => c.id);

  let periods: QuitCounterPeriodRow[] = [];
  let periodsError: string | null = null;
  if (ids.length > 0) {
    const { data: p, error: pErr } = await supabase
      .from("quit_counter_periods")
      .select("*")
      .eq("user_id", user.id)
      .in("counter_id", ids)
      .order("started_at", { ascending: true });
    periods = (p ?? []) as QuitCounterPeriodRow[];
    if (pErr) periodsError = pErr.message;
  }

  const loadError = countersError?.message ?? periodsError;

  const byCounter = new Map<string, QuitCounterPeriodRow[]>();
  for (const p of periods) {
    const arr = byCounter.get(p.counter_id) ?? [];
    arr.push(p);
    byCounter.set(p.counter_id, arr);
  }

  const withPeriods = rows.map((c) => ({
    ...c,
    periods: byCounter.get(c.id) ?? [],
  }));

  const activeCounters = withPeriods.filter((c) => !c.archived);
  const archivedCounters = withPeriods.filter((c) => c.archived);

  return (
    <div className="compteurs-page min-h-full flex-1">
      <CompteursPageClient
        counters={activeCounters}
        archivedCounters={archivedCounters}
        loadError={loadError}
      />
    </div>
  );
}
