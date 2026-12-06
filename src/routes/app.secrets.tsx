import { createFileRoute } from "@tanstack/react-router";
import { SecretsPage } from "@/features/secrets/page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/secrets")({
  head: () => routeMeta("Segredos · Keyora", "Gestão de segredos e versões."),
  component: SecretsPage,
});
