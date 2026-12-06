import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, KeyRound, ShieldAlert } from "lucide-react";

import { Button } from "@/components/ui/button";

type AuthScreenProps = { mode: "login" | "register" };

export function AuthScreen({ mode }: AuthScreenProps) {
  const isLogin = mode === "login";

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="size-4" /> Voltar ao Keyora
        </Link>
        <div className="mt-8 border-y border-border py-8">
          <Link to="/" className="flex items-center gap-3 text-foreground">
            <span className="grid size-10 place-items-center rounded-md border border-primary/40 bg-primary/10 text-primary"><KeyRound className="size-5" /></span>
            <span className="keyora-wordmark text-xl font-semibold">keyora</span>
          </Link>
          <h1 className="mt-8 text-2xl font-semibold">{isLogin ? "Entrar" : "Criar conta"}</h1>
          <p className="mt-2 leading-6 text-muted-foreground">{isLogin ? "Aceda ao seu espaço Keyora." : "Prepare o seu espaço para gestão segura de configuração."}</p>

          <div className="mt-7 border border-warning/40 bg-warning/5 p-4">
            <div className="flex gap-3">
              <ShieldAlert className="mt-0.5 size-5 shrink-0 text-warning" />
              <div><p className="text-sm font-medium">A autenticação ainda não está disponível.</p><p className="mt-1 text-sm leading-5 text-muted-foreground">Esta versão não valida contas nem guarda credenciais. Não introduza palavras-passe reais.</p></div>
            </div>
          </div>

          <Button className="mt-6 w-full" asChild><Link to="/app">Abrir demonstração sem iniciar sessão <ArrowRight /></Link></Button>
          <p className="mt-5 text-center text-sm text-muted-foreground">
            {isLogin ? "Ainda não tem uma conta?" : "Já tem uma conta?"}{" "}
            <Link to={isLogin ? "/register" : "/login"} className="text-primary underline-offset-4 hover:underline">{isLogin ? "Registar" : "Entrar"}</Link>
          </p>
        </div>
      </div>
    </main>
  );
}