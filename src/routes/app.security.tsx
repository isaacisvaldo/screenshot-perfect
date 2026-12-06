import { createFileRoute } from "@tanstack/react-router";
import { SecurityPage } from "@/features/insights/events";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/security")({
  head: () => routeMeta("Centro de segurança · Keyora", "Eventos de segurança."),
  component: SecurityPage,
});
