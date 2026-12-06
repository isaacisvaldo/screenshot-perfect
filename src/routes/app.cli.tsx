import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/cli")({
  head: () => routeMeta("Keyora CLI · Keyora", "Comandos demonstrativos para a CLI Keyora, sem credenciais incorporadas."),
  component: () => <ConsolePlaceholder title="Keyora CLI" description="Consulte comandos e exemplos de utilização sem credenciais incorporadas." />,
});