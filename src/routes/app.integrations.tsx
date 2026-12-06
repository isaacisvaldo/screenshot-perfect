import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/integrations")({
  head: () => routeMeta("Integrações · Keyora", "Catálogo demonstrativo de integrações planeadas e futuras Keyora."),
  component: () => <ConsolePlaceholder title="Integrações" description="Consulte o catálogo e o estado de disponibilidade de cada integração." />,
});