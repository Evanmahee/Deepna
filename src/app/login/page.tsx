import type { Metadata } from "next";
import { LoginScreen } from "@/components/login/LoginScreen";
import "@/app/login-page.css";

export const metadata: Metadata = {
  title: "Connexion — Deepna",
};

export default function LoginPage() {
  return <LoginScreen />;
}
