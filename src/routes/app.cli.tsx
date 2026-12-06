import { createFileRoute } from "@tanstack/react-router";
import { CliPage } from "@/features/cli/page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/cli")({
  head: () => routeMeta("Keyora CLI · Keyora", "Comandos adaptados ao projecto."),
  component: CliPage,
});
