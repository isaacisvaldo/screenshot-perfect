import { Check } from "lucide-react";
import { ScopePicker, useScope } from "@/features/console/scope";
import {
  Action,
  Empty,
  MetaTable,
  Page,
  Result,
  formatDate,
  formData,
  iso,
  options,
} from "@/features/console/ui";
import { api, useApi } from "@/services/api";
import { NewPolicyDto } from "@/services/contract.generated";

const effects = { ALLOW: "Permitir", DENY: "Bloquear", REQUIRE_APPROVAL: "Exigir aprovação" };

export function AccessPage() {
  const scope = useScope();
  const organization = scope.organization;
  const roles = useApi("Roles_roles", {});
  const permissions = useApi("Permissions_permissions", {});
  const policies = useApi("Policies_list", { organization });
  const members = useApi(
    "Users_memberList",
    { params: { id: organization ?? "" } },
    Boolean(organization),
  );
  const teams = useApi("Teams_list", { organization });
  const machines = useApi("Machines_list", { organization });
  const secrets = useApi(
    "Secrets_list",
    { organization, params: { id: scope.environment?.id ?? "" } },
    Boolean(scope.environment),
  );
  return (
    <Page
      title="Acessos"
      description="Consulte permissões atribuídas por função e configure políticas por âmbito e identidade."
    >
      <p className="rounded-lg border bg-card p-4 text-sm text-muted-foreground">
        Quem tem acesso de execução pelo CLI pode inspeccionar os valores injectados num processo
        que controla.
      </p>
      <Result query={roles}>
        {(rows) => (
          <Result query={permissions}>
            {(entries) => (
              <section className="space-y-3">
                <h2 className="font-semibold">Matriz de funções</h2>
                <MetaTable
                  rows={entries}
                  columns={[
                    { label: "Permissão", value: (permission) => permission },
                    ...rows.map((role) => ({
                      label: role.code,
                      value: (permission: string) =>
                        role.permissions.includes(permission) ? "Atribuída" : "—",
                      render: (permission: string) =>
                        role.permissions.includes(permission) ? (
                          <Check className="size-4 text-primary" aria-label="Atribuída" />
                        ) : (
                          "—"
                        ),
                    })),
                  ]}
                />
              </section>
            )}
          </Result>
        )}
      </Result>
      {!organization ? (
        <Empty>Seleccione uma organização para gerir políticas.</Empty>
      ) : (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Políticas contextuais</h2>
            <Action
              title="Criar política"
              fields={[
                { key: "name", label: "Nome", required: true },
                {
                  key: "effect",
                  label: "Efeito",
                  required: true,
                  options: Object.entries(effects).map(([id, label]) => ({ id, label })),
                },
                {
                  key: "permission",
                  label: "Permissão",
                  required: true,
                  options: options(NewPolicyDto.shape.permission.options),
                },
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
                  key: "actor",
                  label: "Restringir a",
                  options: [
                    ...(members.data ?? []).map((member) => ({
                      id: "user:" + member.user_id,
                      label: "Membro · " + member.display_name,
                    })),
                    ...(teams.data ?? []).map((team) => ({
                      id: "team:" + team.id,
                      label: "Equipa · " + team.name,
                    })),
                    ...(machines.data ?? []).map((machine) => ({
                      id: "machine:" + machine.id,
                      label: "Identidade · " + machine.name,
                    })),
                  ],
                },
                { key: "network", label: "Rede de origem (CIDR)" },
                { key: "starts", label: "Início", type: "datetime-local" },
                { key: "expires", label: "Expiração", type: "datetime-local" },
              ]}
              submit={async (values) => {
                const [actor, actorId] = (values["actor"] ?? "").split(":");
                const secretId = values["scope"]?.startsWith("secret:")
                  ? values["scope"].slice(7)
                  : undefined;
                await api("Policies_create", {
                  organization,
                  body: formData(NewPolicyDto, {
                    name: values["name"]?.trim(),
                    effect: values["effect"],
                    permission: values["permission"],
                    projectId: values["scope"] === "organization" ? undefined : scope.project?.id,
                    environmentId:
                      values["scope"] === "environment" || secretId
                        ? scope.environment?.id
                        : undefined,
                    secretId,
                    sourceNetwork: values["network"]?.trim() || undefined,
                    userId: actor === "user" ? actorId : undefined,
                    teamId: actor === "team" ? actorId : undefined,
                    machineId: actor === "machine" ? actorId : undefined,
                    startsAt: iso(values["starts"]),
                    expiresAt: iso(values["expires"]),
                  }),
                });
                await policies.refetch();
              }}
            />
          </div>
          <ScopePicker scope={scope} />
          <Result query={policies}>
            {(rows) => (
              <MetaTable
                rows={rows}
                columns={[
                  { label: "Política", value: (row) => row.name },
                  {
                    label: "Efeito",
                    value: (row) => effects[row.effect as keyof typeof effects] ?? row.effect,
                  },
                  { label: "Permissão", value: (row) => row.permission },
                  {
                    label: "Âmbito",
                    value: (row) =>
                      row.secret_id ?? row.environment_id ?? row.project_id ?? "Organização",
                  },
                  { label: "Rede", value: (row) => row.source_ip ?? "—" },
                  { label: "Expira em", value: (row) => formatDate(row.expires_at) },
                ]}
                actions={(row) => (
                  <Action
                    title="Eliminar política"
                    label="Eliminar"
                    danger
                    submit={async () => {
                      await api("Policies_remove", { organization, params: { id: row.id } });
                      await policies.refetch();
                    }}
                  />
                )}
              />
            )}
          </Result>
        </section>
      )}
    </Page>
  );
}
