import { createFileRoute } from "@tanstack/react-router";
import { KeysPage } from "@/features/keys/page";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/app/keys")({
  head: () => routeMeta("Chaves criptográficas · Keyora", "Gestão de chaves e rotação."),
  component: KeysPage,
});
