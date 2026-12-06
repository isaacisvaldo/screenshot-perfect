import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/settings")({
  head: () => routeMeta("Definições · Keyora", "Preferências demonstrativas do workspace Keyora."),
  component: () => <ConsolePlaceholder title="Definições" description="Revise preferências de perfil, segurança, sessões e notificações." />,
});