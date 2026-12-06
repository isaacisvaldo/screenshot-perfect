import { createFileRoute } from "@tanstack/react-router";

import { ConsolePlaceholder } from "@/features/console/placeholder-page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/organizations")({
  head: () => routeMeta("Organizações · Keyora", "Gestão demonstrativa de organizações, membros e equipas Keyora."),
  component: () => <ConsolePlaceholder title="Organizações" description="Gira organizações, membros, equipas e grupos com visibilidade sobre cada âmbito." />,
});