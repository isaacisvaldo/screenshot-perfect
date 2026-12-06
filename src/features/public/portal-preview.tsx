import { KeyRound, LockKeyhole } from "lucide-react";
import { useState } from "react";

const environments = {
  DEV: [
    { name: "DATABASE_URL", updated: "há 8 min" },
    { name: "SESSION_TTL", updated: "há 1 hora" },
    { name: "LOG_LEVEL", updated: "ontem" },
  ],
  STAGING: [
    { name: "DATABASE_URL", updated: "há 25 min" },
    { name: "JWT_SIGNING_KEY", updated: "ontem" },
    { name: "FEATURE_FLAGS", updated: "há 2 dias" },
  ],
  PRD: [
    { name: "DATABASE_URL", updated: "há 50 min" },
    { name: "JWT_SIGNING_KEY", updated: "há 3 horas" },
    { name: "SESSION_TTL", updated: "ontem" },
  ],
};
const environmentNames = Object.keys(environments) as (keyof typeof environments)[];

export function PortalPreview() {
  const [environment, setEnvironment] = useState<keyof typeof environments>("DEV");
  const secrets = environments[environment];

  return (
    <div className="portal-hero-preview relative z-10 mx-auto w-full max-w-[680px]">
      <div aria-hidden="true" className="portal-preview-halo" />
      <section
        aria-label="Demonstração de ambientes"
        className="portal-preview relative overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-2 text-sm font-medium">
            <span className="grid size-7 shrink-0 place-items-center rounded border border-primary/30 bg-primary/10 text-primary">
              <KeyRound className="size-3.5" aria-hidden="true" />
            </span>
            <span className="truncate font-mono text-xs">auth-service</span>
          </div>
          <span className="shrink-0 rounded border border-warning/40 bg-warning/10 px-2 py-1 text-xs text-warning">
            Demonstração
          </span>
        </div>

        <div className="p-4 sm:p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Variáveis de ambiente</h2>
            <div
              role="group"
              aria-label="Ambiente da demonstração"
              className="flex gap-1 rounded-lg border border-border bg-surface-sunken p-1"
            >
              {environmentNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={name === environment}
                  onClick={() => setEnvironment(name)}
                  className="portal-demo-switch rounded-md px-2.5 py-1.5 font-mono text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <ul
            key={environment}
            aria-label={`Variáveis em ${environment}`}
            className="portal-demo-rows"
          >
            {secrets.map(({ name, updated }) => (
              <li
                key={name}
                className="flex items-center justify-between gap-3 rounded-md border-t border-border/70 px-2 py-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate font-mono text-xs font-medium">{name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Actualizado {updated}</p>
                </div>
                <span className="flex shrink-0 items-center gap-1.5 rounded border border-border bg-surface-sunken px-2 py-1 text-xs text-muted-foreground">
                  <LockKeyhole className="size-3 text-primary" aria-hidden="true" />
                  Oculto
                </span>
              </li>
            ))}
          </ul>
          <p role="status" className="sr-only">
            {environment} seleccionado, {secrets.length} variáveis.
          </p>
        </div>

        <div className="flex items-center gap-2 border-t border-border bg-surface-sunken px-4 py-3 text-xs text-muted-foreground sm:px-5">
          <span aria-hidden="true" className="portal-status-dot size-1.5 rounded-full bg-primary" />
          Pré-visualização com dados fictícios
        </div>
      </section>
    </div>
  );
}
