import { Link } from "@tanstack/react-router";
import { useWorkspace } from "@/providers/workspace";
import { Action, Empty, MetaTable, Page, Result, formData, options } from "@/features/console/ui";
import { IntegrationDto } from "@/services/contract.generated";
import { api, useApi } from "@/services/api";

const catalogue = [
  ["AWS KMS", "Provider de chaves", "/app/keys"],
  ["Keycloak", "Fornecedor OIDC configurado na instalação"],
  ["Microsoft Entra ID", "Fornecedor OIDC configurado na instalação"],
  ["GitHub Actions", "Pipeline com identidade de máquina", "/app/cli"],
  ["GitLab CI", "Pipeline com identidade de máquina", "/app/cli"],
  ["Docker", "Execução de serviços através do CLI", "/app/cli"],
  ["Kubernetes", "Execução de workloads através do CLI", "/app/cli"],
  ["Jenkins", "Pipeline com identidade de máquina", "/app/cli"],
  ["Elasticsearch", "Exportação configurada na API"],
  ["Webhooks", "Planeado"],
] as const;

export function IntegrationsPage() {
  const organization = useWorkspace().organization?.id;
  const integrations = useApi("Integrations_integrations", { organization });
  return (
    <Page
      title="Integrações"
      description="Consulte as opções de instalação e os registos da sua organização."
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {catalogue.map(([name, description, path]) => (
          <article key={name} className="space-y-2 rounded-lg border bg-card p-4">
            <h2 className="font-semibold">{name}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
            {path && (
              <Link to={path} className="text-sm text-primary underline">
                Abrir configuração
              </Link>
            )}
          </article>
        ))}
      </div>
      {!organization ? (
        <Empty>Seleccione uma organização.</Empty>
      ) : (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Integrações registadas</h2>
            <Action
              title="Registar integração"
              details="O registo identifica uma integração da organização. A ligação técnica é configurada na instalação."
              fields={[
                { key: "name", label: "Nome", required: true },
                {
                  key: "kind",
                  label: "Tipo",
                  options: options(IntegrationDto.shape.kind.options),
                  required: true,
                },
              ]}
              submit={async ({ name, kind }) => {
                await api("Integrations_addIntegration", {
                  organization,
                  body: formData(IntegrationDto, { name: name?.trim(), kind }),
                });
                await integrations.refetch();
              }}
            />
          </div>
          <Result query={integrations}>
            {(rows) => (
              <MetaTable
                rows={rows}
                columns={[
                  { label: "Nome", value: (row) => row.name },
                  { label: "Tipo", value: (row) => row.kind },
                  { label: "Estado do registo", value: (row) => row.status },
                ]}
              />
            )}
          </Result>
        </section>
      )}
    </Page>
  );
}
