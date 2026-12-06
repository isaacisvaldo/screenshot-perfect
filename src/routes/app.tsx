import { createFileRoute } from "@tanstack/react-router";

import { ConsoleShell } from "@/features/console/console-shell";

export const Route = createFileRoute("/app")({
  component: ConsoleShell,
});