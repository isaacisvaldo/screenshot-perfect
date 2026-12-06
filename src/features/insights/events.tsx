import { useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { ScopePicker, useScope } from "@/features/console/scope";
import {
  Empty,
  MetaTable,
  Page,
  Result,
  SelectField,
  formatDate,
  statusLabel,
} from "@/features/console/ui";
import { type ApiResult, useApi } from "@/services/api";

export type Event = ApiResult<"Audit_audit">[number];
export const periods = [
  { id: "1", label: "Últimas 24 horas" },
  { id: "7", label: "Últimos 7 dias" },
  { id: "30", label: "Últimos 30 dias" },
];
export function since(days: string) {
  return days ? Date.now() - Number(days) * 86_400_000 : 0;
}

export function AuditPage() {
  return <EventsPage security={false} />;
}
export function SecurityPage() {
  return <EventsPage security />;
}

function EventsPage({ security }: { security: boolean }) {
  const scope = useScope();
  const [project, setProject] = useState(useSearch({ from: "/app" }).project ?? "");
  const [environment, setEnvironment] = useState("");
  const [days, setDays] = useState("");
  const [result, setResult] = useState("");
  const events = useApi(security ? "Security_security" : "Audit_audit", {
    organization: scope.organization,
  });
  return (
    <Page
      title={security ? "Centro de segurança" : "Auditoria"}
      description={
        security
          ? "Consulte eventos de segurança e motivos de bloqueio registados pela API."
          : "Consulte e exporte os eventos devolvidos pela API para a organização activa."
      }
    >
      {!scope.organization ? (
        <Empty>Seleccione uma organização.</Empty>
      ) : (
        <>
          <div className="space-y-3 rounded-lg border bg-card p-4">
            <ScopePicker
              scope={{
                ...scope,
                project: project ? scope.project : undefined,
                environment: environment ? scope.environment : undefined,
                setProject(id) {
                  scope.setProject(id);
                  setProject(id);
                  setEnvironment("");
                },
                setEnvironment(id) {
                  scope.setEnvironment(id);
                  setEnvironment(id);
                },
              }}
            />
            <div className="flex flex-wrap gap-4">
              <SelectField
                label="Período"
                placeholder="Todos"
                value={days}
                onChange={setDays}
                options={periods}
              />
              <SelectField
                label="Resultado"
                placeholder="Todos"
                value={result}
                onChange={setResult}
                options={[...new Set(events.data?.map((event) => event.result))].map((id) => ({
                  id,
                  label: statusLabel(id),
                }))}
              />
            </div>
          </div>
          <Result query={events}>
            {(rows) => {
              const filtered = rows.filter(
                (row) =>
                  (!project || row.project_id === project) &&
                  (!environment || row.environment_id === environment) &&
                  (!result || row.result === result) &&
                  Date.parse(row.created_at) >= since(days),
              );
              return (
                <div className="space-y-3">
                  {!security && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!filtered.length}
                      onClick={() => exportEvents(filtered)}
                    >
                      Exportar selecção em JSON
                    </Button>
                  )}
                  <EventTable rows={filtered} />
                </div>
              );
            }}
          </Result>
        </>
      )}
    </Page>
  );
}

function exportEvents(rows: Event[]) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "keyora-auditoria.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function EventTable({ rows }: { rows: Event[] }) {
  return (
    <MetaTable
      rows={rows}
      empty="Nenhum evento corresponde aos filtros."
      columns={[
        {
          label: "Data",
          value: (row) => Date.parse(row.created_at),
          render: (row) => formatDate(row.created_at),
        },
        { label: "Operação", value: (row) => row.action },
        { label: "Resultado", value: (row) => statusLabel(row.result) },
        { label: "Motivo", value: (row) => row.reason_code ?? "—" },
        { label: "Identidade", value: (row) => row.actor_id ?? "—" },
        { label: "Tipo", value: (row) => row.actor_type },
        { label: "Organização", value: (row) => row.organization_id ?? "—" },
        { label: "Projecto", value: (row) => row.project_id ?? "—" },
        { label: "Ambiente", value: (row) => row.environment_id ?? "—" },
        { label: "Recurso", value: (row) => row.resource_id ?? "—" },
        { label: "IP", value: (row) => row.ip ?? "—" },
        { label: "User agent", value: (row) => row.user_agent ?? "—" },
        { label: "ID do pedido", value: (row) => row.request_id },
      ]}
    />
  );
}
