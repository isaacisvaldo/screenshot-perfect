import { api } from "@/services/api";
import { useQueryClient } from "@tanstack/react-query";
import { ScopePicker, useScope } from "@/features/console/scope";
import { Action, Empty, MetaTable, Page, Result, formatDate } from "@/features/console/ui";

export function EnvironmentsPage() {
  const scope = useScope();
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: ["keyora"] });
  return (
    <Page
      title="Ambientes"
      description="Organize a configuração por estágio do projecto."
      actions={
        scope.project && (
          <Action
            title="Criar ambiente"
            fields={[{ key: "name", label: "Nome do ambiente", required: true }]}
            submit={async (value) => {
              await api("Environments_create", {
                organization: scope.organization,
                params: { id: scope.project!.id },
                body: { name: value["name"] ?? "" },
              });
              await refresh();
            }}
          />
        )
      }
    >
      <ScopePicker scope={scope} environment={false} />
      {scope.project ? (
        <Result query={scope.environments}>
          {(rows) => (
            <MetaTable
              rows={rows}
              columns={[
                { label: "Ambiente", value: (row) => row.name },
                { label: "Configuração", value: (row) => row.configuration_version },
                { label: "Criado", value: (row) => formatDate(row.created_at) },
              ]}
              actions={(row) => (
                <div className="flex gap-2">
                  <Action
                    label="Editar"
                    title="Editar ambiente"
                    fields={[{ key: "name", label: "Nome", initial: row.name, required: true }]}
                    submit={async (data) => {
                      await api("Environments_update", {
                        organization: scope.organization,
                        params: { id: row.id },
                        body: { name: data["name"] ?? "", revision: row.revision },
                      });
                      await refresh();
                    }}
                  />
                  <Action
                    label="Eliminar"
                    title="Eliminar ambiente"
                    danger
                    details="O ambiente e os seus segredos deixam de estar disponíveis na configuração activa."
                    submit={async () => {
                      await api("Environments_remove", {
                        organization: scope.organization,
                        params: { id: row.id },
                      });
                      await refresh();
                    }}
                  />
                </div>
              )}
            />
          )}
        </Result>
      ) : (
        <Empty>Seleccione um projecto para gerir os ambientes.</Empty>
      )}
    </Page>
  );
}
