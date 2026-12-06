import { Link } from "@tanstack/react-router";
import { CircleDashed, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";

export function ConsolePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <section className="mx-auto max-w-3xl py-10 md:py-16">
      <p className="font-mono text-xs uppercase text-primary">Keyora / Demonstração</p>
      <h1 className="mt-4 text-3xl font-semibold">{title}</h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">{description}</p>
      <div className="mt-8 border-y border-border py-6">
        <div className="flex items-start gap-3">
          <CircleDashed className="mt-0.5 size-5 shrink-0 text-primary" />
          <div>
            <p className="font-medium">Este módulo ainda não está disponível nesta demonstração.</p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">Os dados e operações apresentados na especificação dependem de uma API Keyora, que não está ligada a este projecto.</p>
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button asChild><Link to="/app">Voltar à visão geral</Link></Button>
        <span className="inline-flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="size-4 text-primary" />Nenhuma credencial real é necessária.</span>
      </div>
    </section>
  );
}