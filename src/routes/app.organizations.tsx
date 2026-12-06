import { createFileRoute } from "@tanstack/react-router";
import { OrganizationsPage } from "@/features/organizations/page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/organizations")({
  head: () => routeMeta("Organizações · Keyora", "Organizações, equipas e membros."),
  component: OrganizationsPage,
});
