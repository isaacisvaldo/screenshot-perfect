import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWorkspace } from "@/providers/workspace";
import { api, useApi } from "@/services/api";
import { ProjectMemberDto } from "@/services/contract.generated";
import {
  Action,
  Empty,
  MetaTable,
  Page,
  Result,
  formatDate,
  formData,
  options,
} from "@/features/console/ui";

export function ProjectsPage() {
  const organization = useWorkspace().organization?.id;
  const list = useApi("Projects_list", { organization });
  const [selected, setSelected] = useState("");
  const details = useApi(
    "Projects_get",
    { organization, params: { id: selected } },
    Boolean(selected),
  );
  const environments = useApi(
    "Environments_list",
    { organization, params: { id: selected } },
    Boolean(selected),
  );
  const members = useApi(
    "Users_memberList",
    { params: { id: organization ?? "" } },
    Boolean(selected && organization),
  );
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: ["keyora"] });
  return (
    <Page
      title="Projectos"
      description="Organize ambientes e acessos por serviço."
      actions={
        organization && (
          <Action
            title="Criar projecto"
            fields={[
              { key: "name", label: "Nome", required: true },
              { key: "slug", label: "Slug", required: true },
            ]}
            submit={async (value) => {
              const row = await api("Projects_create", {
                organization,
                body: { name: value["name"] ?? "", slug: value["slug"] ?? "" },
              });
              setSelected(row.id);
              await refresh();
            }}
          />
        )
      }
    >
      {organization ? (
        <Result query={list}>
          {(rows) => (
            <MetaTable
              rows={rows}
              columns={[
                { label: "Projecto", value: (row) => row.name },
                { label: "Slug", value: (row) => row.slug },
                { label: "Alterado", value: (row) => formatDate(row.updated_at) },
              ]}
              actions={(row) => (
                <Button size="sm" variant="outline" onClick={() => setSelected(row.id)}>
                  Detalhes
                </Button>
              )}
            />
          )}
        </Result>
      ) : (
        <Empty>Escolha uma organização para aceder aos projectos.</Empty>
      )}
      {selected && (
        <Result query={details}>
          {(row) => (
            <div className="space-y-4 rounded-lg border bg-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold">{row.name}</h2>
                  <p className="text-xs text-muted-foreground">{row.slug}</p>
                </div>
                <div className="flex gap-2">
                  <Action
                    title="Editar projecto"
                    label="Editar"
                    fields={[{ key: "name", label: "Nome", initial: row.name, required: true }]}
                    submit={async (data) => {
                      await api("Projects_update", {
                        organization,
                        params: { id: row.id },
                        body: { name: data["name"] ?? "", revision: row.revision },
                      });
                      await refresh();
                    }}
                  />
                  <Action
                    title="Eliminar projecto"
                    label="Eliminar"
                    details="A operação retira o projecto e os seus ambientes da consola activa."
                    danger
                    submit={async () => {
                      await api("Projects_remove", { organization, params: { id: row.id } });
                      setSelected("");
                      await refresh();
                    }}
                  />
                </div>
              </div>
              <Tabs defaultValue="overview">
                <TabsList className="h-auto flex-wrap">
                  {[
                    "Visão geral",
                    "Ambientes",
                    "Segredos",
                    "Chaves",
                    "Acessos",
                    "Identidades",
                    "Integrações",
                    "Auditoria",
                    "Definições",
                  ].map((label, number) => (
                    <TabsTrigger key={label} value={number === 0 ? "overview" : label}>
                      {label}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <TabsContent value="overview" className="text-sm text-muted-foreground">
                  Projecto criado em {formatDate(row.created_at)}.
                </TabsContent>
                <TabsContent value="Ambientes">
                  <Result query={environments}>
                    {(values) => (
                      <MetaTable
                        rows={values}
                        columns={[
                          { label: "Ambiente", value: (value) => value.name },
                          {
                            label: "Versão da configuração",
                            value: (value) => value.configuration_version,
                          },
                        ]}
                      />
                    )}
                  </Result>
                </TabsContent>
                <TabsContent value="Acessos">
                  <Action
                    title="Atribuir membro ao projecto"
                    fields={[
                      {
                        key: "userId",
                        label: "Membro",
                        options: (members.data ?? []).map((member) => ({
                          id: member.user_id,
                          label: member.display_name,
                        })),
                        required: true,
                      },
                      {
                        key: "role",
                        label: "Perfil",
                        options: options([
                          "PROJECT_ADMIN",
                          "DEVOPS",
                          "DEVELOPER",
                          "AUDITOR",
                          "READ_ONLY",
                        ]),
                        required: true,
                      },
                    ]}
                    submit={async (value) => {
                      await api("Projects_member", {
                        organization,
                        params: { id: row.id },
                        body: formData(ProjectMemberDto, value),
                      });
                    }}
                  />
                </TabsContent>
                {(
                  [
                    ["Segredos", "/app/secrets"],
                    ["Chaves", "/app/keys"],
                    ["Identidades", "/app/identities"],
                    ["Integrações", "/app/integrations"],
                    ["Auditoria", "/app/audit"],
                    ["Definições", "/app/settings"],
                  ] as const
                ).map(([title, path]) => (
                  <TabsContent key={path} value={title}>
                    <Button variant="outline" asChild>
                      <Link to={path} search={{ project: row.id }}>
                        Abrir {title.toLocaleLowerCase("pt-PT")}
                      </Link>
                    </Button>
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          )}
        </Result>
      )}
    </Page>
  );
}
