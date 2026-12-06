import { createFileRoute } from "@tanstack/react-router";
import { RequestsPage } from "@/features/requests/page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/requests")({
  head: () => routeMeta("Pedidos de acesso · Keyora", "Gestão de acessos temporários."),
  component: RequestsPage,
});
