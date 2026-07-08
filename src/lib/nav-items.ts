import { BarChart2, Home, ShieldCheck, User, Users, type LucideIcon } from "lucide-react";

export const NAV_ITEMS = [
  { href: "/", label: "Aujourd'hui", Icon: Home },
  { href: "/compteurs", label: "Compteurs", Icon: ShieldCheck },
  { href: "/stats", label: "Stats", Icon: BarChart2 },
  { href: "/partage", label: "Partage", Icon: Users },
  { href: "/profile", label: "Profil", Icon: User },
] as const satisfies ReadonlyArray<{
  href: string;
  label: string;
  Icon: LucideIcon;
}>;

export const NAV_TAB_ICONS = {
  compteurs: ShieldCheck,
  stats: BarChart2,
  partage: Users,
  profile: User,
} as const;

export type NavTabIconKey = keyof typeof NAV_TAB_ICONS;
