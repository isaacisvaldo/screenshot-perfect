import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/requests")({
  head: () => routeMeta("Pedidos de acesso · Keyora", "Pedidos e aprovações demonstrativos de acesso temporário Keyora."),
  component: () => <ConsolePlaceholder title="Pedidos de acesso" description="Analise justificações, prazos e aprovações de acesso temporário." />,
});