import { createFileRoute } from "@tanstack/react-router";
import { IntegrationsPage } from "@/features/integrations/page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/integrations")({
  head: () => routeMeta("Integrações · Keyora", "Catálogo de integrações e configuração."),
  component: IntegrationsPage,
});
