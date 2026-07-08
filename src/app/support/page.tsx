import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/nav/PageHeader";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Support — Deepna",
};

const SUPPORT_EMAIL = "contact@deepna.app";

export default async function SupportPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  return (
    <div className="min-h-full flex-1">
      <PageHeader title="Support" closeHref="/profile" />
      <div className="mx-auto max-w-lg px-4 py-6 pb-28">
        <p className="text-sm leading-relaxed text-neutral-400">
          Une question, un problème ou besoin d&apos;aide ? On est là pour toi.
        </p>

        <section className="mt-8 space-y-3">
          <h2 className="text-sm font-semibold text-white">Changer d&apos;adresse email</h2>
          <p className="text-sm leading-relaxed text-neutral-400">
            Pour modifier l&apos;adresse email de ton compte, écris-nous depuis l&apos;adresse
            actuellement associée à ton profil. On te répondra sous 48 h ouvrées.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="text-sm font-semibold text-white">Nous contacter</h2>
          <p className="text-sm leading-relaxed text-neutral-400">
            Envoie-nous un message à{" "}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="text-focus hover:underline">
              {SUPPORT_EMAIL}
            </a>
            .
          </p>
        </section>

        <Link
          href="/profile"
          className="mt-10 inline-flex rounded-xl bg-white/8 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/12"
        >
          Retour au profil
        </Link>
      </div>
    </div>
  );
}
