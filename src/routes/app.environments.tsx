import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/environments")({
  head: () => routeMeta("Ambientes · Keyora", "Comparação demonstrativa de variáveis entre ambientes Keyora."),
  component: () => <ConsolePlaceholder title="Ambientes" description="Compare nomes de variáveis entre ambientes sem revelar valores." />,
});