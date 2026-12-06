import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/features/insights/dashboard";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/")({
  head: () => routeMeta("Visão geral · Keyora", "Indicadores e actividade na organização."),
  component: DashboardPage,
});
