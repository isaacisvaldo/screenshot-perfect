import { useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWorkspace } from "@/providers/workspace";
import { api, useApi } from "@/services/api";
import { NewMemberDto, UpdateMemberDto } from "@/services/contract.generated";
import {
  Action,
  Empty,
  MetaTable,
  Page,
  Result,
  formData,
  options,
  statusLabel,
} from "@/features/console/ui";

const organizationRoles = [
  "ORGANIZATION_OWNER",
  "ORGANIZATION_ADMIN",
  "SECURITY_ADMIN",
  "DEVOPS",
  "DEVELOPER",
  "AUDITOR",
  "READ_ONLY",
  "MEMBER",
];

export function OrganizationsPage() {
  const ws = useWorkspace();
  const organization = ws.organization?.id;
  const queryClient = useQueryClient();
  const list = useApi("Organizations_list", {});
  const members = useApi(
    "Users_memberList",
    { params: { id: organization ?? "" } },
    Boolean(organization),
  );
  const teams = useApi("Teams_list", { organization });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["keyora"] });
  return (
    <Page
      title="Organizações"
      description="Gerir membros e equipas da organização seleccionada."
      actions={
        <Action
          title="Criar organização"
          fields={[
            { key: "name", label: "Nome", required: true },
            { key: "slug", label: "Slug", required: true },
          ]}
          submit={async (value) => {
            await api("Organizations_create", {
              body: { name: value["name"] ?? "", slug: value["slug"] ?? "" },
            });
            await refresh();
          }}
        />
      }
    >
      <Result query={list}>
        {(rows) => (
          <MetaTable
            rows={rows}
            columns={[
              { label: "Organização", value: (row) => row.name },
              { label: "Slug", value: (row) => row.slug },
              { label: "Estado", value: (row) => statusLabel(row.status) },
            ]}
            actions={(row) => (
              <Action
                title="Editar organização"
                label="Editar"
                fields={[{ key: "name", label: "Nome", initial: row.name, required: true }]}
                submit={async (value) => {
                  await api("Organizations_update", {
                    params: { id: row.id },
                    body: { name: value["name"] ?? "", revision: row.revision },
                  });
                  await refresh();
                }}
              />
            )}
          />
        )}
      </Result>
      {organization ? (
        <Tabs defaultValue="members">
          <TabsList>
            <TabsTrigger value="members">Membros</TabsTrigger>
            <TabsTrigger value="teams">Equipas</TabsTrigger>
          </TabsList>
          <TabsContent value="members" className="space-y-3">
            <Action
              title="Associar identidade OIDC"
              details="Use o issuer e o subject verificado do utilizador no fornecedor de identidade."
              fields={[
                { key: "displayName", label: "Nome", required: true },
                { key: "issuer", label: "Issuer OIDC", required: true },
                { key: "subject", label: "Subject", required: true },
                {
                  key: "role",
                  label: "Perfil",
                  options: options(organizationRoles),
                  required: true,
                },
              ]}
              submit={async (value) => {
                await api("Users_memberAdd", {
                  params: { id: organization },
                  body: formData(NewMemberDto, value),
                });
                await refresh();
              }}
            />
            <Result query={members}>
              {(rows) => (
                <MetaTable
                  rows={rows}
                  columns={[
                    { label: "Membro", value: (row) => row.display_name },
                    { label: "Perfil", value: (row) => row.role_code },
                    { label: "Estado", value: (row) => statusLabel(row.status) },
                  ]}
                  actions={(row) => (
                    <Action
                      title="Alterar membro"
                      label="Editar"
                      fields={[
                        {
                          key: "role",
                          label: "Perfil",
                          initial: row.role_code,
                          options: options(organizationRoles),
                        },
                        {
                          key: "status",
                          label: "Estado",
                          initial: row.status,
                          options: options(["ACTIVE", "DISABLED"]),
                        },
                      ]}
                      submit={async (value) => {
                        await api("Users_memberChange", {
                          params: { id: organization, memberId: row.id },
                          body: formData(UpdateMemberDto, value),
                        });
                        await refresh();
                      }}
                    />
                  )}
                />
              )}
            </Result>
          </TabsContent>
          <TabsContent value="teams" className="space-y-3">
            <Action
              title="Criar equipa"
              fields={[
                { key: "name", label: "Nome", required: true },
                { key: "slug", label: "Slug", required: true },
              ]}
              submit={async (value) => {
                await api("Teams_create", {
                  organization,
                  body: { name: value["name"] ?? "", slug: value["slug"] ?? "" },
                });
                await refresh();
              }}
            />
            <Result query={teams}>
              {(rows) => (
                <MetaTable
                  rows={rows}
                  columns={[
                    { label: "Equipa", value: (row) => row.name },
                    { label: "Slug", value: (row) => row.slug },
                  ]}
                  actions={(row) => (
                    <div className="flex gap-2">
                      {(["add", "remove"] as const).map((action) => (
                        <Action
                          key={action}
                          title={action === "add" ? "Adicionar membro" : "Remover membro"}
                          fields={[
                            {
                              key: "user",
                              label: "Membro",
                              required: true,
                              options: (members.data ?? []).map((member) => ({
                                id: member.user_id,
                                label: member.display_name,
                              })),
                            },
                          ]}
                          submit={async (value) => {
                            const user = value["user"] ?? "";
                            if (action === "add")
                              await api("Teams_add", {
                                organization,
                                params: { id: row.id },
                                body: { userId: user },
                              });
                            else
                              await api("Teams_remove", {
                                organization,
                                params: { id: row.id, userId: user },
                              });
                            await refresh();
                          }}
                        />
                      ))}
                    </div>
                  )}
                />
              )}
            </Result>
          </TabsContent>
        </Tabs>
      ) : (
        <Empty>Crie uma organização para gerir membros e equipas.</Empty>
      )}
    </Page>
  );
}
