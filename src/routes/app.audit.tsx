import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/audit")({
  head: () => routeMeta("Auditoria · Keyora", "Eventos de auditoria demonstrativos sem valores de segredos."),
  component: () => <ConsolePlaceholder title="Auditoria" description="Consulte eventos demonstrativos de acesso e configuração sem valores de segredos." />,
});