import { createFileRoute } from "@tanstack/react-router";
import { AccessPage } from "@/features/access/page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/access")({
  head: () => routeMeta("Acessos · Keyora", "Funções e políticas."),
  component: AccessPage,
});
