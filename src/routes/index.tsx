import { createFileRoute } from "@tanstack/react-router";
import { Portal } from "@/features/public/portal";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/")({
  head: () =>
    routeMeta(
      "Keyora — Segredos e chaves para equipas de engenharia",
      "Centralize segredos, variáveis de ambiente, chaves e identidades de aplicações numa experiência preparada para developers e segurança.",
    ),
  component: Portal,
});
