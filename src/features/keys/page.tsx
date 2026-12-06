import { useState } from "react";
import { useScope, ScopePicker } from "@/features/console/scope";
import {
  Action,
  MetaTable,
  Page,
  Result,
  formatDate,
  formData,
  options,
  statusLabel,
} from "@/features/console/ui";
import { Button } from "@/components/ui/button";
import { ConfigureProviderDto } from "@/services/contract.generated";
import { api, useApi } from "@/services/api";

export function KeysPage() {
  const scope = useScope();
  return (
    <Page
      title="Chaves criptográficas"
      description="Gira as versões das chaves de dados e acompanhe trabalhos de reencriptação."
    >
      <ScopePicker scope={scope} />
      {scope.organization && scope.environment && (
        <EnvironmentKeys
          key={scope.environment.id}
          organization={scope.organization}
          id={scope.environment.id}
        />
      )}
      {scope.organization && <Providers organization={scope.organization} />}
    </Page>
  );
}

function EnvironmentKeys({ organization, id }: { organization: string; id: string }) {
  const [selected, select] = useState("");
  const [jobId, setJobId] = useState("");
  const [afterVersion, setCursor] = useState<number | null>(0);
  const keys = useApi("Keys_list", { organization, params: { id } });
  const versions = useApi(
    "Keys_versions",
    { organization, params: { id: selected } },
    Boolean(selected),
  );
  const job = useApi("Keys_job", { organization, params: { id: jobId } }, Boolean(jobId));
  return (
    <div className="space-y-4">
      {keys.data?.length === 0 && (
        <Action
          title="Inicializar chave"
          submit={async () => {
            await api("Keys_initialize", { organization, params: { id } });
            await keys.refetch();
          }}
        />
      )}
      <Result query={keys}>
        {(rows) => (
          <MetaTable
            rows={rows}
            columns={[
              { label: "Chave", value: (row) => row.id },
              { label: "Versão activa", value: (row) => row.activeVersion.version },
              { label: "Utilizações", value: (row) => row.activeVersion.usage },
              { label: "Criada em", value: (row) => formatDate(row.activeVersion.createdAt) },
            ]}
            actions={(row) => (
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    select(row.id);
                    setCursor(0);
                  }}
                >
                  Versões
                </Button>
                <Action
                  title="Rodar chave de dados"
                  label="Rodar DEK"
                  details="A API inicia um trabalho de reencriptação. A palavra-passe de um serviço externo é gerida separadamente."
                  submit={async () => {
                    const result = await api("Keys_rotate", {
                      organization,
                      params: { id: row.id },
                    });
                    setJobId(result.id);
                  }}
                />
              </div>
            )}
          />
        )}
      </Result>
      {selected && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">Versões</h2>
            {afterVersion !== null ? (
              <Action
                title="Reproteger versões da DEK"
                label={afterVersion === 0 ? "Reproteger DEK" : "Processar lote seguinte"}
                details="Usa a KEK configurada para reproteger o material da chave de dados."
                submit={async () => {
                  const result = await api("Keys_rewrap", {
                    organization,
                    params: { id: selected },
                    body: { afterVersion },
                  });
                  setCursor(result.nextAfterVersion);
                  await versions.refetch();
                }}
              />
            ) : (
              <p className="text-sm text-muted-foreground">Reprotecção concluída.</p>
            )}
          </div>
          <Result query={versions}>
            {(rows) => (
              <MetaTable
                rows={rows}
                columns={[
                  { label: "Versão", value: (row) => row.version },
                  { label: "Estado", value: (row) => statusLabel(row.status) },
                  { label: "Utilizações", value: (row) => row.usage },
                  { label: "Criação", value: (row) => formatDate(row.createdAt) },
                ]}
              />
            )}
          </Result>
        </section>
      )}
      {jobId && (
        <section className="space-y-3 rounded-lg border bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-semibold">Trabalho de rotação</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void Promise.all([job.refetch(), keys.refetch()])}
            >
              Actualizar
            </Button>
          </div>
          <Result query={job}>
            {(row) => (
              <p className="text-sm">
                {statusLabel(row.status)} · {row.processed} versões processadas
                {row.reason_code && ` · ${row.reason_code}`}
              </p>
            )}
          </Result>
        </section>
      )}
    </div>
  );
}

function Providers({ organization }: { organization: string }) {
  const providers = useApi("KeyProviders_list", { organization });
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Providers criptográficos</h2>
        <Action
          title="Configurar provider"
          fields={[
            {
              key: "kind",
              label: "Provider",
              options: options(["aws-kms", "local", "openbao"]),
              required: true,
            },
            { key: "keyRef", label: "Referência da chave gerida", required: true },
            {
              key: "default",
              label: "Usar como provider padrão",
              options: [
                { id: "yes", label: "Sim" },
                { id: "no", label: "Não" },
              ],
              initial: "no",
            },
          ]}
          submit={async ({ kind, keyRef, default: defaultProvider }) => {
            await api("KeyProviders_select", {
              organization,
              body: formData(ConfigureProviderDto, {
                kind,
                keyRef,
                makeDefault: defaultProvider === "yes",
              }),
            });
            await providers.refetch();
          }}
        />
      </div>
      <Result query={providers}>
        {(rows) => (
          <MetaTable
            rows={rows}
            columns={[
              { label: "Provider", value: (row) => row.kind },
              { label: "Referência", value: (row) => row.key_ref },
              { label: "Estado", value: (row) => statusLabel(row.status) },
            ]}
          />
        )}
      </Result>
    </section>
  );
}
