import { createFileRoute } from "@tanstack/react-router";
import { EnvironmentsPage } from "@/features/environments/page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/environments")({
  head: () => routeMeta("Ambientes · Keyora", "Ambientes dos projectos."),
  component: EnvironmentsPage,
});
