import { createFileRoute } from "@tanstack/react-router";

import { AuthScreen } from "@/features/public/auth-screen";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/login")({
  head: () =>
    routeMeta(
      "Entrar · Keyora",
      "A autenticação Keyora ainda não está disponível. Abra a demonstração sem introduzir credenciais reais.",
    ),
  component: () => <AuthScreen mode="login" />,
});
