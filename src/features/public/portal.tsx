import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowDownRight,
  ArrowRight,
  Boxes,
  Braces,
  Check,
  Command,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const featureList = [
  {
    icon: LockKeyhole,
    title: "Segredos por âmbito",
    copy: "Organize variáveis por projecto e ambiente, sem distribuir ficheiros .env por mensagens ou repositórios.",
  },
  {
    icon: KeyRound,
    title: "Chaves com contexto",
    copy: "Acompanhe providers, versões e calendários de rotação sem expor material criptográfico.",
  },
  {
    icon: Fingerprint,
    title: "Acesso de workloads",
    copy: "Prepare identidades de máquina com scopes explícitos e validade limitada.",
  },
];

export function Portal() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <header className="relative z-10 border-b border-border/70">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-10">
          <Link to="/" className="flex items-center gap-3" aria-label="Keyora, início">
            <span className="grid size-9 place-items-center rounded-md border border-primary/40 bg-primary/10 text-primary">
              <KeyRound className="size-[18px]" />
            </span>
            <span className="keyora-wordmark text-lg font-semibold">keyora</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex" aria-label="Navegação principal">
            <a href="#plataforma" className="transition-colors hover:text-foreground">Plataforma</a>
            <a href="#fluxo" className="transition-colors hover:text-foreground">Fluxo de trabalho</a>
            <a href="#self-hosted" className="transition-colors hover:text-foreground">Self-hosted</a>
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <Button variant="ghost" asChild><Link to="/login">Entrar</Link></Button>
            <Button asChild><Link to="/app">Abrir demonstração <ArrowRight /></Link></Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
        {menuOpen && (
          <nav className="grid gap-1 border-t border-border bg-background px-5 py-3 md:hidden" aria-label="Navegação móvel">
            <a href="#plataforma" onClick={() => setMenuOpen(false)} className="py-2 text-sm text-muted-foreground">Plataforma</a>
            <a href="#fluxo" onClick={() => setMenuOpen(false)} className="py-2 text-sm text-muted-foreground">Fluxo de trabalho</a>
            <a href="#self-hosted" onClick={() => setMenuOpen(false)} className="py-2 text-sm text-muted-foreground">Self-hosted</a>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" asChild><Link to="/login">Entrar</Link></Button>
              <Button asChild><Link to="/app">Abrir demonstração <ArrowRight /></Link></Button>
            </div>
          </nav>
        )}
      </header>

      <section className="landing-grid relative border-b border-border/70">
        <div className="mx-auto grid min-h-[610px] max-w-[1440px] items-center gap-12 px-5 py-16 md:grid-cols-[minmax(0,0.9fr)_minmax(420px,1.1fr)] md:px-10 md:py-20">
          <div className="relative z-10 max-w-2xl">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1.5 font-mono text-xs text-primary">
              <span className="size-1.5 rounded-full bg-primary" />
              Secrets &amp; Key Management Platform
            </p>
            <h1 className="keyora-wordmark text-6xl font-semibold leading-[0.98] sm:text-7xl">Keyora</h1>
            <p className="mt-5 max-w-xl text-xl leading-relaxed text-muted-foreground sm:text-2xl">
              Secure secrets. Simplify development.
            </p>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground">
              Um espaço central para variáveis, chaves e identidades de aplicações — com visibilidade sobre quem acede, onde e porquê.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" asChild><Link to="/app">Explorar demonstração <ArrowRight /></Link></Button>
              <Button size="lg" variant="outline" asChild><a href="#plataforma">Conhecer a plataforma <ArrowDownRight /></a></Button>
            </div>
            <p className="mt-5 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-primary" />
              Ambiente demonstrativo. Não introduza credenciais reais.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[680px]">
            <div className="absolute -inset-x-10 top-8 -z-10 h-72 rounded-full bg-primary/5 blur-3xl" />
            <div className="overflow-hidden rounded-lg border border-border bg-card/95 shadow-2xl">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <span className="grid size-6 place-items-center rounded border border-primary/30 bg-primary/10 text-primary"><KeyRound className="size-3.5" /></span>
                  Workspace / auth-service
                </div>
                <span className="rounded border border-warning/40 bg-warning/10 px-2 py-1 font-mono text-[10px] text-warning">DEMO</span>
              </div>
              <div className="grid grid-cols-[150px_minmax(0,1fr)]">
                <div className="hidden border-r border-border p-3 sm:block">
                  <p className="mb-3 px-2 font-mono text-[10px] uppercase text-muted-foreground">Projecto</p>
                  <div className="space-y-1 text-xs">
                    <p className="rounded bg-accent px-2 py-2 text-foreground">▸ auth-service</p>
                    <p className="px-2 py-2 text-muted-foreground">▸ payment-service</p>
                    <p className="px-2 py-2 text-muted-foreground">▸ finance-service</p>
                  </div>
                  <p className="mb-3 mt-7 px-2 font-mono text-[10px] uppercase text-muted-foreground">Ambiente</p>
                  <div className="rounded border border-primary/30 bg-primary/5 px-2 py-2 font-mono text-xs text-primary">DEV</div>
                </div>
                <div className="min-w-0 p-4 sm:p-5">
                  <div className="mb-5 flex items-end justify-between gap-3">
                    <div><p className="font-mono text-[10px] uppercase text-muted-foreground">Secrets</p><h2 className="mt-1 text-lg font-semibold">Variáveis de ambiente</h2></div>
                    <span className="font-mono text-xs text-muted-foreground">6 itens</span>
                  </div>
                  <div className="space-y-1">
                    {[
                      ["DATABASE_URL", "PRD", "há 8 min"],
                      ["JWT_SIGNING_KEY", "STAGING", "ontem"],
                      ["SESSION_TTL", "DEV", "há 2 dias"],
                    ].map(([name, env, updated]) => (
                      <div key={name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-t border-border/70 py-3">
                        <div className="min-w-0"><p className="truncate font-mono text-xs font-medium">{name}</p><p className="mt-1 text-[11px] text-muted-foreground">Atualizado {updated}</p></div>
                        <span className="rounded border border-border px-2 py-1 font-mono text-[10px] text-muted-foreground">{env}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                    <LockKeyhole className="size-3.5 text-primary" /> Os valores permanecem ocultos nesta demonstração.
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border bg-surface-sunken px-4 py-2.5 font-mono text-[10px] text-muted-foreground">
                <span className="flex items-center gap-2"><span className="size-1.5 rounded-full bg-primary" />KEYORA / CONSOLE</span>
                <span>LOCAL DEMO</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="plataforma" className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-24">
        <div className="grid gap-8 border-b border-border pb-10 md:grid-cols-[0.7fr_1.3fr] md:items-end">
          <p className="font-mono text-xs uppercase text-primary">01 / Plataforma</p>
          <div><h2 className="max-w-3xl text-3xl font-semibold leading-tight sm:text-4xl">Configuração protegida, perto de quem desenvolve.</h2><p className="mt-4 max-w-2xl leading-7 text-muted-foreground">Separe metadados, acessos e ambientes numa experiência pensada para equipas de engenharia e segurança.</p></div>
        </div>
        <div className="grid divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
          {featureList.map(({ icon: Icon, title, copy }, index) => (
            <article key={title} className="py-8 md:px-7 md:py-10 first:md:pl-0 last:md:pr-0">
              <div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-md border border-primary/30 bg-primary/5 text-primary"><Icon className="size-5" /></span><span className="font-mono text-xs text-muted-foreground">0{index + 1}</span></div>
              <h3 className="mt-6 text-lg font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="fluxo" className="border-y border-border bg-surface-sunken">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 md:grid-cols-[0.8fr_1.2fr] md:px-10 md:py-24">
          <div><p className="font-mono text-xs uppercase text-primary">02 / Fluxo de trabalho</p><h2 className="mt-5 text-3xl font-semibold leading-tight sm:text-4xl">Do projecto ao processo em execução.</h2><p className="mt-5 max-w-lg leading-7 text-muted-foreground">A CLI Keyora foi pensada para entregar configuração autorizada ao processo local, sem embutir segredos em aplicações executadas no browser.</p><Button className="mt-7" variant="outline" asChild><Link to="/app/cli">Ver comandos da CLI <ArrowRight /></Link></Button></div>
          <div className="border border-border bg-card p-5 sm:p-7">
            <div className="mb-6 flex items-center gap-2 border-b border-border pb-4 font-mono text-xs text-muted-foreground"><Command className="size-4 text-primary" /> Terminal / workflow local</div>
            <div className="space-y-4 font-mono text-xs sm:text-sm">
              <p><span className="text-primary">$</span> npm install -g @keyora/cli</p>
              <p><span className="text-primary">$</span> keyora login</p>
              <p><span className="text-primary">$</span> keyora run --project auth-service --env DEV -- npm run start:dev</p>
              <p className="border-t border-border pt-4 text-muted-foreground"><Check className="mr-2 inline size-4 text-primary" />O acesso efectivo depende de uma API Keyora configurada.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="self-hosted" className="mx-auto grid max-w-[1440px] gap-8 px-5 py-20 md:grid-cols-[0.7fr_1.3fr] md:px-10 md:py-24">
        <p className="font-mono text-xs uppercase text-primary">03 / Self-hosted</p>
        <div><div className="flex items-center gap-3"><Boxes className="size-6 text-primary" /><h2 className="text-3xl font-semibold">Pensado para a sua infraestrutura.</h2></div><p className="mt-4 max-w-2xl leading-7 text-muted-foreground">O Keyora prepara uma experiência central para equipas que precisam de governar configuração e acessos. A ligação à API e os providers só estarão activos quando forem implementados e configurados.</p><div className="mt-6 flex flex-wrap gap-2 font-mono text-xs text-muted-foreground"><span className="border border-border px-3 py-2">REST API /api/v1</span><span className="border border-border px-3 py-2">CLI @keyora/cli</span><span className="border border-border px-3 py-2">OIDC configurável</span></div></div>
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-5 py-7 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between md:px-10">
          <Link to="/" className="flex items-center gap-2 font-semibold text-foreground"><Braces className="size-4 text-primary" />keyora</Link>
          <p>Secure secrets. Simplify development.</p>
          <p>Experiência demonstrativa · Sem autenticação ou API activa</p>
        </div>
      </footer>
    </main>
  );
}