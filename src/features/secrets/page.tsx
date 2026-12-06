import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { api, useApi, type ApiResult } from "@/services/api";
import { ScopePicker, useScope } from "@/features/console/scope";
import {
  Action,
  Empty,
  MetaTable,
  Page,
  Result,
  SelectField,
  formatDate,
  iso,
} from "@/features/console/ui";
import { SensitiveDialog } from "@/features/console/sensitive";
import { ImportSecrets } from "./import";

type Secret = ApiResult<"Secrets_list">[number];
type Target = { id: string; label: string };

export function SecretsPage() {
  const scope = useScope();
  return (
    <Page
      title="Segredos"
      description="Gira variáveis por ambiente e consulte os valores apenas quando autorizado."
    >
      <ScopePicker scope={scope} />
      {scope.organization && scope.environment ? (
        <Workspace
          key={scope.environment.id}
          organization={scope.organization}
          id={scope.environment.id}
          targets={(scope.environments.data ?? [])
            .filter((item) => item.id !== scope.environment?.id)
            .map((item) => ({ id: item.id, label: item.name }))}
        />
      ) : (
        <Empty>Seleccione um projecto e um ambiente.</Empty>
      )}
    </Page>
  );
}
const tagList = (value?: string) => [
  ...new Set(
    (value ?? "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
  ),
];

function Workspace({
  organization,
  id,
  targets,
}: {
  organization: string;
  id: string;
  targets: Target[];
}) {
  const rows = useApi("Secrets_list", { organization, params: { id } });
  const qc = useQueryClient();
  const refresh = () =>
    qc.invalidateQueries({
      queryKey: ["keyora"],
      predicate: (q) => q.queryKey[2] === organization,
    });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const scope = { organization, params: { id } };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Action
          title="Criar segredo"
          fields={[
            { key: "name", label: "Nome", required: true },
            { key: "value", label: "Valor", type: "secret" },
            { key: "tags", label: "Tags separadas por vírgulas" },
            { key: "expiresAt", label: "Expiração", type: "datetime-local" },
          ]}
          submit={async (data) => {
            await api("Secrets_create", {
              ...scope,
              body: {
                name: data["name"] ?? "",
                value: data["value"] ?? "",
                tags: tagList(data["tags"]),
                expiresAt: iso(data["expiresAt"]),
              },
            });
            await refresh();
          }}
        />
        <ImportSecrets
          organization={organization}
          id={id}
          names={(rows.data ?? []).map((row) => row.name)}
          done={refresh}
        />
        {targets.length > 0 && <Compare organization={organization} id={id} targets={targets} />}
        {selected.size > 0 && (
          <Action
            title={`Eliminar ${selected.size} segredo(s)`}
            details="Os segredos seleccionados deixam de estar disponíveis."
            danger
            submit={async () => {
              await api("Secrets_bulkDelete", { ...scope, body: { ids: [...selected] } });
              setSelected(new Set());
              await refresh();
            }}
          />
        )}
      </div>
      <Result query={rows}>
        {(data) => (
          <MetaTable
            rows={data}
            columns={[
              {
                label: "Nome",
                value: (row) => row.name,
                render: (row) => (
                  <label className="inline-flex items-center gap-2 font-mono">
                    <input
                      type="checkbox"
                      checked={selected.has(row.id)}
                      aria-label={`Seleccionar ${row.name}`}
                      onChange={(event) => {
                        const checked = event.target.checked;
                        setSelected((current) => {
                          const next = new Set(current);
                          if (checked) next.add(row.id);
                          else next.delete(row.id);
                          return next;
                        });
                      }}
                    />
                    {row.name}
                  </label>
                ),
              },
              { label: "Valor", value: () => "••••••••" },
              { label: "Versão", value: (row) => row.version },
              {
                label: "Estado",
                value: (row) =>
                  row.disabled
                    ? "Inactivo"
                    : row.expiresAt && Date.parse(row.expiresAt) <= Date.now()
                      ? "Expirado"
                      : "Activo",
              },
              { label: "Tags", value: (row) => row.tags.join(", ") || "—" },
              { label: "Expiração", value: (row) => formatDate(row.expiresAt) },
              { label: "Alterado", value: (row) => formatDate(row.updatedAt) },
            ]}
            actions={(row) => (
              <div className="flex flex-wrap gap-1">
                <SensitiveDialog
                  title={row.name}
                  label="Revelar"
                  description="A Keyora valida a permissão e regista a operação em auditoria."
                  obtain={async (signal) =>
                    (await api("Secrets_reveal", { organization, params: { id: row.id }, signal }))
                      .value
                  }
                />
                <Action
                  title="Editar segredo"
                  label="Editar"
                  details="Preencha o valor apenas para criar uma nova versão."
                  fields={[
                    { key: "value", label: "Novo valor", type: "secret" },
                    {
                      key: "tags",
                      label: "Tags separadas por vírgulas",
                      initial: row.tags.join(", "),
                    },
                    {
                      key: "expiresAt",
                      label: "Nova expiração (vazio mantém a actual)",
                      type: "datetime-local",
                    },
                    {
                      key: "clearExpiry",
                      label: "Limpar a expiração",
                      initial: "keep",
                      options: [
                        { id: "keep", label: "Manter" },
                        { id: "clear", label: "Limpar" },
                      ],
                    },
                    {
                      key: "status",
                      label: "Estado",
                      initial: row.disabled ? "disabled" : "active",
                      options: [
                        { id: "active", label: "Activo" },
                        { id: "disabled", label: "Inactivo" },
                      ],
                    },
                  ]}
                  submit={async (value) => {
                    await api("Secrets_update", {
                      organization,
                      params: { id: row.id },
                      body: {
                        revision: row.revision,
                        ...(value["value"] ? { value: value["value"] } : {}),
                        tags: tagList(value["tags"]),
                        disabled: value["status"] === "disabled",
                        expiresAt:
                          value["clearExpiry"] === "clear" ? null : iso(value["expiresAt"]),
                      },
                    });
                    await refresh();
                  }}
                />
                <Versions organization={organization} row={row} done={refresh} />
                {targets.length > 0 && (
                  <Action
                    title="Promover segredo"
                    label="Promover"
                    details="Confirme o ambiente de destino. A autorização é verificada na origem e no destino."
                    fields={[
                      {
                        key: "target",
                        label: "Ambiente de destino",
                        options: targets,
                        required: true,
                      },
                      {
                        key: "overwrite",
                        label: "Se já existir",
                        initial: "cancel",
                        options: [
                          { id: "cancel", label: "Cancelar" },
                          { id: "replace", label: "Substituir com uma nova versão" },
                        ],
                      },
                    ]}
                    submit={async (data) => {
                      const target = data["target"] ?? "";
                      let targetRevision: number | undefined;
                      if (data["overwrite"] === "replace") {
                        const targetSecrets = await api("Secrets_list", {
                          organization,
                          params: { id: target },
                        });
                        targetRevision = targetSecrets.find(
                          (item) => item.name === row.name,
                        )?.revision;
                      }
                      await api("Secrets_promote", {
                        organization,
                        params: { id: row.id },
                        body: {
                          targetEnvironmentId: target,
                          sourceVersion: row.version,
                          targetRevision,
                        },
                      });
                      await refresh();
                    }}
                  />
                )}
                <Action
                  title="Eliminar segredo"
                  label="Eliminar"
                  danger
                  submit={async () => {
                    await api("Secrets_remove", { organization, params: { id: row.id } });
                    setSelected((current) => {
                      const next = new Set(current);
                      next.delete(row.id);
                      return next;
                    });
                    await refresh();
                  }}
                />
              </div>
            )}
          />
        )}
      </Result>
    </div>
  );
}

function Versions({
  organization,
  row,
  done,
}: {
  organization: string;
  row: Secret;
  done: () => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  const versions = useApi("Versions_list", { organization, params: { id: row.id } }, open);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Histórico
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Versões de {row.name}</DialogTitle>
          <DialogDescription>Restaurar um valor cria uma versão nova.</DialogDescription>
        </DialogHeader>
        {open && (
          <Result query={versions}>
            {(items) => (
              <MetaTable
                rows={items}
                columns={[
                  { label: "Versão", value: (item) => item.version },
                  { label: "Criado", value: (item) => formatDate(item.createdAt) },
                ]}
                actions={(item) => (
                  <Action
                    title={`Restaurar versão ${item.version}`}
                    label="Restaurar"
                    submit={async () => {
                      await api("Versions_restore", {
                        organization,
                        params: { id: row.id, version: item.version },
                      });
                      await done();
                    }}
                  />
                )}
              />
            )}
          </Result>
        )}
      </DialogContent>
    </Dialog>
  );
}
function Compare({
  organization,
  id,
  targets,
}: {
  organization: string;
  id: string;
  targets: Target[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Comparar ambientes
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Comparar ambientes</DialogTitle>
            <DialogDescription>
              Compare os nomes existentes sem consultar valores.
            </DialogDescription>
          </DialogHeader>
          <CompareForm organization={organization} id={id} targets={targets} />
        </DialogContent>
      )}
    </Dialog>
  );
}
function CompareForm({
  organization,
  id,
  targets,
}: {
  organization: string;
  id: string;
  targets: Target[];
}) {
  const [target, setTarget] = useState("");
  const [result, setResult] = useState<ApiResult<"Secrets_compare">>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  async function compare() {
    setBusy(true);
    setError(false);
    setResult(undefined);
    try {
      setResult(
        await api("Secrets_compare", {
          organization,
          params: { id },
          body: { targetEnvironmentId: target },
        }),
      );
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <SelectField
        label="Ambiente de destino"
        value={target}
        options={targets}
        onChange={(value) => {
          setTarget(value);
          setResult(undefined);
        }}
      />
      <Button disabled={!target || busy} onClick={() => void compare()}>
        Comparar
      </Button>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          Não foi possível comparar os ambientes.
        </p>
      )}
      {result && (
        <dl className="max-h-60 space-y-2 overflow-auto text-sm">
          {(
            [
              ["Só na origem", result.onlyInSource],
              ["Só no destino", result.onlyInTarget],
              ["Nos dois", result.inBoth],
            ] as const
          ).map(([title, rows]) => (
            <div key={title}>
              <dt className="font-medium">{title}</dt>
              <dd className="break-words font-mono text-xs text-muted-foreground">
                {rows.join(", ") || "—"}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}
