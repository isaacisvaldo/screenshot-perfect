import { createFileRoute } from "@tanstack/react-router";

import { AuthScreen } from "@/features/public/auth-screen";
import { routeMeta } from "@/lib/route-meta";

export const Route = createFileRoute("/register")({
  head: () =>
    routeMeta(
      "Criar conta · Keyora",
      "O registo Keyora ainda não está disponível. Explore a demonstração sem submeter dados pessoais.",
    ),
  component: () => <AuthScreen mode="register" />,
});
