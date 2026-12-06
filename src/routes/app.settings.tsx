import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "@/features/settings/page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/settings")({
  head: () => routeMeta("Definições · Keyora", "Perfil, sessões e política de rotação."),
  component: SettingsPage,
});
