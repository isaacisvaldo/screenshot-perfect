import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/secrets")({
  head: () => routeMeta("Segredos · Keyora", "Metadados demonstrativos de segredos Keyora; valores reais não são apresentados."),
  component: () => <ConsolePlaceholder title="Segredos" description="Explore metadados de demonstração. Valores de segredos não estão disponíveis nesta versão." />,
});