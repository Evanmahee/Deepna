"use client";

export function VacationModeBanner() {
  return (
    <div
      className="today-vacation-banner"
      role="status"
      aria-live="polite"
    >
      <span className="today-vacation-banner__icon" aria-hidden>
        🏖️
      </span>
      <div className="today-vacation-banner__body">
        <p className="today-vacation-banner__title">Mode vacances actif</p>
        <p className="today-vacation-banner__text">
          Pause bienveillante sur Aujourd&apos;hui — tes habitudes, séries et
          historique sont conservés. Désactive le mode dans Profil → Réglages
          ou Paramètres → Mode vacances.
        </p>
      </div>
    </div>
  );
}
