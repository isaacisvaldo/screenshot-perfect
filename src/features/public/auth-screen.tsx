import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, KeyRound } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { webRequest } from "@/services/api";

const https = z
  .string()
  .url()
  .refine((value) => new URL(value).protocol === "https:");
const configSchema = z.object({
  configured: z.boolean(),
  registrationUrl: https.nullable(),
  recoveryUrl: https.nullable(),
});
const loginSchema = z.object({ authorizationUrl: https });

export function AuthScreen({ mode }: { mode: "login" | "register" }) {
  const config = useQuery({
    queryKey: ["keyora-public-auth"],
    queryFn: async ({ signal }) => configSchema.parse(await webRequest("/auth/config", { signal })),
    enabled: typeof window !== "undefined",
    retry: false,
  });
  const [working, setWorking] = useState(false);
  const [failure, setFailure] = useState("");
  const isLogin = mode === "login";
  const search = useRouterState({ select: (state) => state.location.searchStr });

  async function begin() {
    setWorking(true);
    setFailure("");
    try {
      const session = loginSchema.parse(await webRequest("/auth/login", { method: "POST" }));
      window.location.assign(session.authorizationUrl);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : "Não foi possível iniciar sessão.");
      setWorking(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-background px-5 py-12">
      <div className="keyora-enter w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <ArrowLeft className="size-4" /> Voltar ao Keyora
        </Link>
        <div className="mt-8 rounded-xl border border-border bg-card p-7 sm:p-9">
          <span className="grid size-10 place-items-center rounded-md border border-primary/40 bg-primary/10 text-primary">
            <KeyRound className="size-5" />
          </span>
          <h1 className="mt-7 text-2xl font-semibold">
            {isLogin ? "Iniciar sessão" : "Criar conta"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Use o fornecedor de identidade da sua instalação Keyora.
          </p>
          {config.isPending && (
            <p className="mt-5 text-sm text-muted-foreground" aria-live="polite">
              A verificar a configuração…
            </p>
          )}
          {config.isError && (
            <div className="mt-5">
              <p role="alert" className="text-sm text-destructive">
                A configuração de autenticação está indisponível.
              </p>
              <Button variant="outline" className="mt-3" onClick={() => void config.refetch()}>
                Tentar novamente
              </Button>
            </div>
          )}
          {failure && (
            <p role="alert" className="mt-5 text-sm text-destructive">
              {failure}
            </p>
          )}
          {isLogin && new URLSearchParams(search).has("erro") && !failure && (
            <p role="alert" className="mt-5 text-sm text-destructive">
              A sessão anterior terminou ou o login não pôde ser concluído. Volte a tentar.
            </p>
          )}
          {config.data &&
            (isLogin ? (
              config.data.configured ? (
                <Button className="mt-6 w-full" disabled={working} onClick={() => void begin()}>
                  {working ? "A encaminhar…" : "Entrar com SSO"}
                  <ArrowRight />
                </Button>
              ) : (
                <p className="mt-5 text-sm text-muted-foreground">
                  Configure um fornecedor OIDC para iniciar sessão.
                </p>
              )
            ) : config.data.registrationUrl ? (
              <Button asChild className="mt-6 w-full">
                <a href={config.data.registrationUrl}>
                  Continuar para registo <ArrowRight />
                </a>
              </Button>
            ) : (
              <p className="mt-5 text-sm text-muted-foreground">
                O registo é gerido pelo administrador desta instalação.
              </p>
            ))}
          <div className="mt-5 flex flex-wrap justify-between gap-2 text-sm">
            <Link className="text-primary hover:underline" to={isLogin ? "/register" : "/login"}>
              {isLogin ? "Criar conta" : "Já tenho conta"}
            </Link>
            {isLogin && config.data?.recoveryUrl && (
              <a className="text-primary hover:underline" href={config.data.recoveryUrl}>
                Recuperar acesso
              </a>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
