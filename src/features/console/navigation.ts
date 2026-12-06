import type { LucideIcon } from "lucide-react";
import {
  AppWindow,
  BellRing,
  Boxes,
  Building2,
  ChartNoAxesCombined,
  Command,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  Network,
  ScrollText,
  Settings2,
  ShieldCheck,
  UsersRound,
} from "lucide-react";

export type NavPath =
  | "/app"
  | "/app/organizations"
  | "/app/projects"
  | "/app/environments"
  | "/app/secrets"
  | "/app/keys"
  | "/app/access"
  | "/app/identities"
  | "/app/requests"
  | "/app/audit"
  | "/app/security"
  | "/app/integrations"
  | "/app/cli"
  | "/app/settings";

export type NavItem = { label: string; path: NavPath; icon: LucideIcon };

export const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Espaço de trabalho",
    items: [
      { label: "Visão geral", path: "/app", icon: ChartNoAxesCombined },
      { label: "Organizações", path: "/app/organizations", icon: Building2 },
      { label: "Projectos", path: "/app/projects", icon: Boxes },
      { label: "Ambientes", path: "/app/environments", icon: AppWindow },
    ],
  },
  {
    label: "Segurança",
    items: [
      { label: "Segredos", path: "/app/secrets", icon: LockKeyhole },
      { label: "Chaves", path: "/app/keys", icon: KeyRound },
      { label: "Acessos", path: "/app/access", icon: UsersRound },
      { label: "Identidades", path: "/app/identities", icon: Fingerprint },
      { label: "Pedidos", path: "/app/requests", icon: BellRing },
      { label: "Centro de segurança", path: "/app/security", icon: ShieldCheck },
      { label: "Auditoria", path: "/app/audit", icon: ScrollText },
    ],
  },
  {
    label: "Recursos",
    items: [
      { label: "Integrações", path: "/app/integrations", icon: Network },
      { label: "Keyora CLI", path: "/app/cli", icon: Command },
      { label: "Definições", path: "/app/settings", icon: Settings2 },
    ],
  },
];
