import { LoginCredentialsForm } from "@/components/login/LoginCredentialsForm";

export function LoginScreen() {
  return (
    <main className="login-screen page-safe-top">
      <header className="mb-6 w-full max-w-[22.5rem] text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/deepna-mark.svg"
          alt=""
          width={40}
          height={40}
          className="mx-auto mb-3 h-10 w-10 rounded-xl shadow-sm"
        />
        <h1 className="text-[1.75rem] font-bold tracking-tight text-slate-900">
          Deepna
        </h1>
        <p className="mt-2 text-[0.9375rem] leading-snug text-slate-600">
          Connexion ou inscription pour continuer.
        </p>
      </header>
      <LoginCredentialsForm />
    </main>
  );
}
