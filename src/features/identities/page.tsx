import { useScope, ScopePicker } from "@/features/console/scope";
import {
  Action,
  Empty,
  MetaTable,
  Page,
  Result,
  formatDate,
  formData,
  iso,
  statusLabel,
} from "@/features/console/ui";
import { SensitiveDialog } from "@/features/console/sensitive";
import { api, ApiError, useApi } from "@/services/api";
import { NewMachineDto } from "@/services/contract.generated";

export function IdentitiesPage() {
  const scope = useScope();
  const organization = scope.organization;
  const machines = useApi("Machines_list", { organization });
  const fields = [
    { key: "name", label: "Nome", required: true },
    { key: "expires", label: "Expiração", type: "datetime-local" as const, required: true },
  ] as const;
  return (
    <Page
      title="Identidades de máquina"
      description="Configure identidades com validade para workloads, serviços e pipelines."
    >
      {!organization ? (
        <Empty>Seleccione uma organização.</Empty>
      ) : (
        <>
          <ScopePicker scope={scope} />
          <Action
            title="Criar identidade"
            details="Introduza os dados de federação OIDC para autenticação federada ou emita uma credencial temporária após criar a identidade."
            fields={[
              ...fields,
              {
                key: "scope",
                label: "Âmbito",
                required: true,
                options: [
                  { id: "organization", label: "Organização" },
                  ...(scope.project ? [{ id: "project", label: scope.project.name }] : []),
                  ...(scope.environment
                    ? [{ id: "environment", label: scope.environment.name }]
                    : []),
                ],
              },
              {
                key: "permission",
                label: "Acesso",
                required: true,
                options: [
                  { id: "metadata", label: "Metadados" },
                  { id: "runtime", label: "Execução com valores" },
                ],
              },
              { key: "issuer", label: "Issuer OIDC" },
              { key: "subject", label: "Subject OIDC" },
              { key: "audience", label: "Audience OIDC" },
            ]}
            submit={async (values) => {
              const oidc = [values["issuer"], values["subject"], values["audience"]].filter(
                Boolean,
              );
              if (oidc.length !== 0 && oidc.length !== 3)
                throw new ApiError(422, "INCOMPLETE_FEDERATION");
              await api("Machines_create", {
                organization,
                body: formData(NewMachineDto, {
                  name: values["name"],
                  expiresAt: iso(values["expires"]),
                  projectId: values["scope"] === "organization" ? undefined : scope.project?.id,
                  environmentId:
                    values["scope"] === "environment" ? scope.environment?.id : undefined,
                  issuer: values["issuer"] || undefined,
                  subject: values["subject"] || undefined,
                  audience: values["audience"] || undefined,
                  permissions: [
                    "projects.read",
                    "environments.read",
                    "secrets.metadata.read",
                    ...(values["permission"] === "runtime" ? ["secrets.runtime.read"] : []),
                  ],
                }),
              });
              await machines.refetch();
            }}
          />
          <Result query={machines}>
            {(rows) => (
              <MetaTable
                rows={rows}
                columns={[
                  { label: "Nome", value: (row) => row.name },
                  { label: "Estado", value: (row) => statusLabel(row.status) },
                  {
                    label: "Âmbito",
                    value: (row) => row.environment_id || row.project_id || "Organização",
                  },
                  {
                    label: "Autenticação",
                    value: (row) => (row.issuer ? "OIDC federado" : "Credencial temporária"),
                  },
                  { label: "Scopes", value: (row) => row.permissions.join(", ") },
                  { label: "Expiração", value: (row) => formatDate(row.expires_at) },
                  { label: "Último acesso", value: (row) => formatDate(row.last_access_at) },
                ]}
                actions={(row) =>
                  row.status === "ACTIVE" && (
                    <div className="flex gap-2">
                      <Action
                        title="Editar identidade"
                        label="Editar"
                        fields={[
                          { ...fields[0], initial: row.name },
                          { ...fields[1], required: false },
                        ]}
                        submit={async ({ name, expires }) => {
                          await api("Machines_update", {
                            organization,
                            params: { id: row.id },
                            body: {
                              name: name?.trim(),
                              expiresAt: iso(expires),
                              revision: row.revision,
                            },
                          });
                          await machines.refetch();
                        }}
                      />
                      <SensitiveDialog
                        title="Emitir credencial temporária"
                        label="Emitir credencial"
                        description="A credencial é apresentada uma vez. Entregue-a ao workload através de um canal protegido."
                        obtain={async (signal) => {
                          const result = await api("Machines_credential", {
                            organization,
                            params: { id: row.id },
                            signal,
                          });
                          return result.credential;
                        }}
                      />
                      <Action
                        title="Revogar identidade"
                        label="Revogar"
                        danger
                        submit={async () => {
                          await api("Machines_revoke", { organization, params: { id: row.id } });
                          await machines.refetch();
                        }}
                      />
                    </div>
                  )
                }
              />
            )}
          </Result>
        </>
      )}
    </Page>
  );
}
