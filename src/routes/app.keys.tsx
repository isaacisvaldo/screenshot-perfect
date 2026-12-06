import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/keys")({
  head: () => routeMeta("Chaves criptográficas · Keyora", "Inventário demonstrativo de providers e rotação de chaves Keyora."),
  component: () => <ConsolePlaceholder title="Chaves criptográficas" description="Acompanhe providers, versões e calendários sem revelar material criptográfico." />,
});