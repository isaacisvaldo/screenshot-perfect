import { createFileRoute } from "@tanstack/react-router";
import { IdentitiesPage } from "@/features/identities/page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/identities")({
  head: () => routeMeta("Identidades de máquina · Keyora", "Identidades, scopes e validade."),
  component: IdentitiesPage,
});
