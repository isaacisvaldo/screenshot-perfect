import { createFileRoute } from "@tanstack/react-router";
import { PublicCliPage } from "@/features/cli/page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/cli")({
  head: () =>
    routeMeta("Documentação do CLI · Keyora", "Comandos e guias de instalação e execução."),
  component: PublicCliPage,
});
