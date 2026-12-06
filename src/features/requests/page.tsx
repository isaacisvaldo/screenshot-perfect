import { ScopePicker, useScope } from "@/features/console/scope";
import {
  Action,
  Empty,
  MetaTable,
  Page,
  Result,
  formData,
  formatDate,
  options,
  statusLabel,
} from "@/features/console/ui";
import { useWorkspace } from "@/providers/workspace";
import { NewAccessDto } from "@/services/contract.generated";
import { api, useApi } from "@/services/api";

export function RequestsPage() {
  const scope = useScope();
  const organization = scope.organization;
  const actor = useWorkspace().identity.id;
  const requests = useApi("Access_list", { organization });
  const secrets = useApi(
    "Secrets_list",
    { organization, params: { id: scope.environment?.id ?? "" } },
    Boolean(scope.environment),
  );
  return (
    <Page
      title="Pedidos de acesso"
      description="Solicite permissões temporárias e acompanhe decisões."
    >
      {!organization ? (
        <Empty>Seleccione uma organização.</Empty>
      ) : (
        <>
          <ScopePicker scope={scope} />
          <Action
            title="Pedir acesso"
            fields={[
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
                  ...(secrets.data ?? []).map((row) => ({
                    id: "secret:" + row.id,
                    label: row.name,
                  })),
                ],
              },
              {
                key: "permission",
                label: "Permissão",
                options: options(NewAccessDto.shape.permission.options),
                required: true,
              },
              { key: "reason", label: "Justificação", type: "textarea", required: true },
              {
                key: "duration",
                label: "Duração em minutos (1–480)",
                type: "number",
                initial: "60",
                required: true,
              },
            ]}
            submit={async (values) => {
              const secretId = values["scope"]?.startsWith("secret:")
                ? values["scope"].slice(7)
                : undefined;
              await api("Access_create", {
                organization,
                body: formData(NewAccessDto, {
                  permission: values["permission"],
                  reason: values["reason"]?.trim(),
                  durationMinutes: Number(values["duration"]),
                  projectId: values["scope"] === "organization" ? undefined : scope.project?.id,
                  environmentId:
                    values["scope"] === "environment" || secretId
                      ? scope.environment?.id
                      : undefined,
                  secretId,
                }),
              });
              await requests.refetch();
            }}
          />
          <Result query={requests}>
            {(rows) => (
              <MetaTable
                rows={rows}
                columns={[
                  { label: "Justificação", value: (row) => row.reason },
                  { label: "Permissão", value: (row) => row.permission },
                  {
                    label: "Requerente",
                    value: (row) => (row.user_id === actor ? "A sua identidade" : row.user_id),
                  },
                  { label: "Estado", value: (row) => statusLabel(row.status) },
                  { label: "Duração (min)", value: (row) => row.duration_minutes },
                  { label: "Expira em", value: (row) => formatDate(row.expires_at) },
                ]}
                actions={(row) => {
                  const decide = async (
                    operation: "Approvals_approve" | "Approvals_reject" | "Approvals_revoke",
                  ) => {
                    await api(operation, { organization, params: { id: row.id } });
                    await requests.refetch();
                  };
                  return (
                    <div className="flex gap-2">
                      {row.status === "PENDING" && row.user_id !== actor && (
                        <>
                          <Action
                            title="Aprovar acesso"
                            label="Aprovar"
                            submit={() => decide("Approvals_approve")}
                          />
                          <Action
                            title="Rejeitar acesso"
                            label="Rejeitar"
                            submit={() => decide("Approvals_reject")}
                            danger
                          />
                        </>
                      )}
                      {row.status === "APPROVED" && (
                        <Action
                          title="Revogar acesso"
                          label="Revogar"
                          submit={() => decide("Approvals_revoke")}
                          danger
                        />
                      )}
                    </div>
                  );
                }}
              />
            )}
          </Result>
        </>
      )}
    </Page>
  );
}
