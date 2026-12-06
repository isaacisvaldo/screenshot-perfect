import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/security")({
  head: () => routeMeta("Security Center · Keyora", "Alertas demonstrativos e postura de segurança Keyora."),
  component: () => <ConsolePlaceholder title="Security Center" description="Revise alertas, acessos bloqueados e elementos a investigar." />,
});