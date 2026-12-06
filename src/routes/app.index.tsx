import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/")({
  head: () => routeMeta("Visão geral · Keyora", "Resumo demonstrativo do workspace Keyora. As métricas não representam dados reais."),
  component: () => <ConsolePlaceholder title="Visão geral" description="Resumo de projectos, ambientes, segredos e actividade da organização." />,
});