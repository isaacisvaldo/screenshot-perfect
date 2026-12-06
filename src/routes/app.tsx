import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { WorkspaceProvider } from "@/providers/workspace";
import { ConsoleShell } from "@/features/console/console-shell";

export const Route = createFileRoute("/app")({
  validateSearch: z.object({ project: z.string().uuid().optional().catch(undefined) }),
  component: () => (
    <WorkspaceProvider>
      <ConsoleShell />
    </WorkspaceProvider>
  ),
});
