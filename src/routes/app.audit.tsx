import { createFileRoute } from "@tanstack/react-router";
import { AuditPage } from "@/features/insights/events";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/audit")({
  head: () => routeMeta("Auditoria · Keyora", "Histórico de operações."),
  component: AuditPage,
});
