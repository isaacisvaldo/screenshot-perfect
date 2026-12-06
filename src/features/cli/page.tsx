import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Copy, KeyRound } from "lucide-react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Page } from "@/features/console/ui";
import { ScopePicker, useScope } from "@/features/console/scope";
import { useWorkspace } from "@/providers/workspace";
import { webRequest } from "@/services/api";

const connection = z.object({
  origin: z.string().url(),
  issuer: z.string().url().nullable(),
  providerId: z.string().nullable(),
});
const quote = (value: string) => "'" + value.replaceAll("'", "'\\''") + "'";

export function CliPage() {
  const scope = useScope();
  const organization = useWorkspace().organization;
  return (
    <Guide
      organization={organization?.slug}
      project={scope.project?.slug}
      environment={scope.environment?.name}
    >
      <ScopePicker scope={scope} />
    </Guide>
  );
}

export function PublicCliPage() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-5 py-8">
      <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium">
        <KeyRound className="size-4 text-primary" /> Keyora
      </Link>
      <Guide />
    </main>
  );
}

function Guide({
  organization,
  project,
  environment,
  children,
}: {
  organization?: string | undefined;
  project?: string | undefined;
  environment?: string | undefined;
  children?: React.ReactNode;
}) {
  const instance = useQuery({
    queryKey: ["keyora-cli-instance"],
    enabled: typeof window !== "undefined",
    retry: false,
    queryFn: async ({ signal }) => connection.parse(await webRequest("/auth/config", { signal })),
  });
  const instanceUrl = instance.data?.origin ?? "https://keyora.example.invalid";
  const issuer = instance.data?.issuer;
  const provider = instance.data?.providerId;
  const context =
    organization && project && environment
      ? ` --organization ${quote(organization)} --project ${quote(project)} --env ${quote(environment)}`
      : "";
  const profiles =
    issuer && provider
      ? ` --issuer ${quote(issuer)} --provider ${quote(provider)} --callback ${quote(instanceUrl + "/oidc/callback")}`
      : "";
  const nonInteractive = `keyora run${context} --non-interactive -- node dist/main.js`;
  const examples = [
    ["NestJS", "nest start --watch"],
    ["Node.js", "node server.js"],
    ["Python", "python app.py"],
    ["Java", "java -jar application.jar"],
    ["Go", "./application"],
    [
      "PM2",
      `pm2 start keyora --name backend --interpreter none -- run${context} -- node dist/main.js`,
    ],
    [
      "Docker",
      'ENTRYPOINT ["keyora", "run", "--non-interactive", "--"]\nCMD ["node", "dist/main.js"]',
    ],
    [
      "GitHub Actions",
      `name: Run with Keyora
on: [workflow_dispatch]
permissions:
  contents: read
  id-token: write
jobs:
  run:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
      - run: npm ci && npm run build
      - run: npm install -g @keyora/cli
      - env:
          KEYORA_GITHUB_OIDC: "1"
          KEYORA_ORGANIZATION_ID: ${"${{ vars.KEYORA_ORGANIZATION_ID }}"}
        run: |
          keyora config set-server ${quote(instanceUrl)} --workload-issuer https://token.actions.githubusercontent.com --workload-audience keyora-ci
          ${nonInteractive}`,
    ],
    [
      "GitLab CI",
      `keyora-check:
  image: node:24
  id_tokens:
    KEYORA_OIDC_TOKEN:
      aud: keyora-ci
  script:
    - npm ci && npm run build
    - npm install -g @keyora/cli
    - keyora config set-server ${quote(instanceUrl)} --workload-issuer "$KEYORA_GITLAB_ISSUER" --workload-audience keyora-ci
    - ${nonInteractive}`,
    ],
    [
      "Kubernetes",
      `command: ["keyora", "run", "--non-interactive", "--"]
args: ["node", "dist/main.js"]
env:
  - name: KEYORA_ORGANIZATION_ID
    valueFrom:
      configMapKeyRef: { name: keyora-project, key: organization }
  - name: KEYORA_OIDC_TOKEN_FILE
    value: /run/keyora/identity
volumeMounts:
  - name: keyora-workload-token
    mountPath: /run/keyora
    readOnly: true`,
    ],
  ] as const;
  return (
    <Page
      title="Keyora CLI"
      description="Execute serviços e pipelines com as variáveis autorizadas da sua instalação."
    >
      {children}
      <div className="grid gap-4 md:grid-cols-2">
        <Code title="Instalar em npm" value="npm install -g @keyora/cli" />
        <Code
          title="Configurar a instância"
          value={`keyora --profile local config set-server ${quote(instanceUrl)}${profiles}\nkeyora config use local`}
        />
        <Code title="Autenticar e configurar o projecto" value="keyora login\nkeyora init" />
        <Code title="Executar um serviço" value={`keyora run${context} -- npm run start:dev`} />
      </div>
      {!issuer && instance.data && (
        <p className="text-sm text-muted-foreground">
          O administrador deve configurar um fornecedor OIDC para incluir o issuer e o callback nos
          comandos.
        </p>
      )}
      {organization && project && environment && (
        <Code
          title="keyora.config.json"
          value={JSON.stringify(
            {
              version: 1,
              organization,
              project,
              environment,
              apiUrl: instanceUrl + "/api/v1",
            },
            null,
            2,
          )}
        />
      )}
      <Code
        title="Consultar a sessão e os recursos autorizados"
        value="keyora projects\nkeyora environments\nkeyora whoami\nkeyora doctor\nkeyora status\nkeyora logout"
      />
      <div className="grid gap-4 md:grid-cols-2">
        {examples.map(([title, value], index) => (
          <Code
            key={title}
            title={title}
            value={index < 5 ? `keyora run${context} -- ${value}` : value}
          />
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        Use identidades distintas por workload. Quem controla o processo local pode inspeccionar as
        suas variáveis de ambiente. Disponibilize credenciais privadas apenas aos serviços no
        servidor.
      </p>
      <p className="text-sm text-muted-foreground">
        Configure os emissores, a audiência e o âmbito do workload na API. Nos pipelines, defina
        KEYORA_ORGANIZATION_ID com o UUID da organização. Em Docker e Kubernetes, disponibilize o
        perfil confiável e a configuração do projecto e monte a identidade com prazo curto em modo
        de leitura.
      </p>
    </Page>
  );
}

function Code({ title, value }: { title: string; value: string }) {
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Copiado.");
    } catch {
      toast.error("Seleccione o texto para o copiar.");
    }
  }
  return (
    <section className="min-w-0 rounded-lg border bg-card p-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void copy()}
          aria-label={`Copiar ${title}`}
        >
          <Copy />
        </Button>
      </div>
      <pre className="mt-2 overflow-x-auto rounded-md bg-background p-3 text-xs leading-6 text-primary">
        {value}
      </pre>
    </section>
  );
}
