"use client";

type Mode = "signin" | "signup";

type LoginTabSwitcherProps = {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
};

export function LoginTabSwitcher({ mode, onModeChange }: LoginTabSwitcherProps) {
  return (
    <div className="login-tabs" role="tablist" aria-label="Mode de connexion">
      <button
        type="button"
        role="tab"
        aria-selected={mode === "signin"}
        className={
          mode === "signin"
            ? "login-tabs__btn login-tabs__btn--active"
            : "login-tabs__btn"
        }
        onClick={() => onModeChange("signin")}
      >
        Connexion
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={mode === "signup"}
        className={
          mode === "signup"
            ? "login-tabs__btn login-tabs__btn--active"
            : "login-tabs__btn"
        }
        onClick={() => onModeChange("signup")}
      >
        Inscription
      </button>
    </div>
  );
}
