import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/access")({
  head: () => routeMeta("Acessos · Keyora", "Matriz de permissões demonstrativa por função e âmbito Keyora."),
  component: () => <ConsolePlaceholder title="Acessos" description="Consulte uma matriz demonstrativa de funções e permissões." />,
});