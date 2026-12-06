import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/projects")({
  head: () => routeMeta("Projectos · Keyora", "Projectos e ambientes demonstrativos da consola Keyora."),
  component: () => <ConsolePlaceholder title="Projectos" description="Organize projectos, responsáveis, repositórios e ambientes." />,
});