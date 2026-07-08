import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/nav/PageHeader";

export const metadata: Metadata = {
  title: "Premium — Deepna",
};

export default function PremiumPage() {
  return (
    <div className="min-h-full flex-1">
      <PageHeader title="Deepna Premium" />
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-16 pb-28 text-center">
        <span className="text-5xl" aria-hidden>
          👑
        </span>
        <h1 className="mt-4 text-xl font-semibold text-white">Bientôt disponible</h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-neutral-400">
          Deepna Premium arrive prochainement avec des fonctionnalités avancées pour
          aller encore plus loin dans tes habitudes.
        </p>
        <Link
          href="/"
          className="mt-8 rounded-xl bg-primary px-6 py-2.5 text-sm font-medium text-white hover:bg-primary-deep"
        >
          Retour à Aujourd&apos;hui
        </Link>
      </div>
    </div>
  );
}
