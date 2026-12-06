import { createFileRoute } from "@tanstack/react-router";
import { ProjectsPage } from "@/features/projects/page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/projects")({
  head: () => routeMeta("Projectos · Keyora", "Projectos e respectivos ambientes."),
  component: ProjectsPage,
});
