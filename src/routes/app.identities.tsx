import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/identities")({
  head: () => routeMeta("Identidades de máquina · Keyora", "Inventário demonstrativo de identidades e workloads Keyora."),
  component: () => <ConsolePlaceholder title="Identidades de máquina" description="Prepare scopes, validade e acesso para workloads e pipelines." />,
});