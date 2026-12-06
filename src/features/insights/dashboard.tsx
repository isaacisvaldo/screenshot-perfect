import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useWorkspace } from "@/providers/workspace";
import { useApi } from "@/services/api";
import { useScope } from "@/features/console/scope";
import { Empty, Page, Result, SelectField } from "@/features/console/ui";
import { EventTable, periods, since, type Event } from "./events";

const cards = [
  ["projects", "Projectos activos"],
  ["environments", "Ambientes"],
  ["protectedSecrets", "Segredos protegidos"],
  ["activeKeys", "Chaves activas"],
  ["activeMembers", "Membros activos"],
  ["machineIdentities", "Identidades de máquina"],
  ["serviceAccounts", "Contas de serviço"],
  ["activeSessions", "Sessões activas"],
  ["expiringSecrets", "Expiram em 7 dias"],
  ["keysDue", "Chaves a rodar"],
  ["deniedAttempts", "Tentativas bloqueadas"],
  ["pendingRequests", "Pedidos pendentes"],
  ["queriesLast24h", "Consultas nas últimas 24 h"],
  ["securityEvents", "Eventos de segurança"],
] as const;
const chartStyle = {
  backgroundColor: "var(--card)",
  color: "var(--foreground)",
  borderColor: "var(--border)",
};

export function DashboardPage() {
  const scope = useScope();
  const workspace = useWorkspace();
  const [project, setProject] = useState("");
  const [environment, setEnvironment] = useState("");
  const [days, setDays] = useState("7");
  const summary = useApi("Dashboard_summary", { organization: scope.organization });
  const activity = useApi("Dashboard_activity", { organization: scope.organization });
  return (
    <Page title="Visão geral" description={workspace.organization?.name}>
      {!scope.organization ? (
        <Empty>
          Comece por{" "}
          <Link className="text-primary underline" to="/app/organizations">
            criar uma organização
          </Link>
          .
        </Empty>
      ) : (
        <>
          <Result query={summary}>
            {(data) => (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
                <Metric label="Organizações autorizadas" value={workspace.organizations.length} />
                {cards.map(([key, label]) => (
                  <Metric key={key} label={label} value={data[key]} />
                ))}
              </div>
            )}
          </Result>
          <section className="space-y-4">
            <h2 className="font-semibold">Actividade e distribuição</h2>
            <div className="flex flex-wrap gap-4">
              <SelectField
                label="Projecto"
                placeholder="Todos"
                value={project}
                onChange={(id) => {
                  scope.setProject(id);
                  setProject(id);
                  setEnvironment("");
                }}
                options={(scope.projects.data ?? []).map((row) => ({
                  id: row.id,
                  label: row.name,
                }))}
              />
              {project && (
                <SelectField
                  label="Ambiente"
                  placeholder="Todos"
                  value={environment}
                  onChange={setEnvironment}
                  options={(scope.environments.data ?? []).map((row) => ({
                    id: row.id,
                    label: row.name,
                  }))}
                />
              )}
              <SelectField
                label="Período de actividade"
                placeholder="Todos"
                value={days}
                onChange={setDays}
                options={periods}
              />
            </div>
            <div className="grid gap-4 xl:grid-cols-2">
              <Result query={activity}>
                {(rows) => <ActivityChart rows={filterEvents(rows, project, environment, days)} />}
              </Result>
              <Result query={summary}>
                {(data) => (
                  <section className="min-w-0 space-y-3 rounded-lg border bg-card p-4">
                    <h3 className="text-sm font-semibold">Segredos por ambiente</h3>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart
                        data={data.distribution
                          .filter(
                            (row) =>
                              (!project || row.projectId === project) &&
                              (!environment || row.id === environment),
                          )
                          .map((row) => ({
                            ...row,
                            label: `${scope.projects.data?.find((item) => item.id === row.projectId)?.name ?? "Projecto"} / ${row.name}`,
                          }))}
                      >
                        <CartesianGrid vertical={false} stroke="var(--border)" />
                        <XAxis dataKey="label" tick={false} />
                        <YAxis allowDecimals={false} />
                        <Tooltip contentStyle={chartStyle} />
                        <Bar dataKey="count" name="Segredos" fill="#10b981" radius={[3, 3, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </section>
                )}
              </Result>
            </div>
            <Result query={activity}>
              {(rows) => <EventTable rows={filterEvents(rows, project, environment, days)} />}
            </Result>
          </section>
        </>
      )}
    </Page>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="console-metric rounded-lg border bg-card p-4">
      <div className="text-2xl font-semibold tabular-nums">{value.toLocaleString("pt-PT")}</div>
      <div className="mt-1 text-xs text-muted-foreground">{label}</div>
    </div>
  );
}

function filterEvents(rows: Event[], project: string, environment: string, days: string) {
  return rows.filter(
    (row) =>
      (!project || row.project_id === project) &&
      (!environment || row.environment_id === environment) &&
      Date.parse(row.created_at) >= since(days),
  );
}

function ActivityChart({ rows }: { rows: Event[] }) {
  const totals = new Map<
    string,
    { date: string; permitted: number; denied: number; runtime: number; rotations: number }
  >();
  for (const row of rows) {
    const date = row.created_at.slice(0, 10);
    const counts = totals.get(date) ?? { date, permitted: 0, denied: 0, runtime: 0, rotations: 0 };
    if (row.result === "SUCCESS") counts.permitted++;
    if (row.result === "DENIED") counts.denied++;
    if (row.action === "runtime.secrets" && row.result === "SUCCESS") counts.runtime++;
    if (row.action.startsWith("keys.rotate") && row.result === "SUCCESS") counts.rotations++;
    totals.set(date, counts);
  }
  return (
    <section className="min-w-0 space-y-3 rounded-lg border bg-card p-4">
      <h3 className="text-sm font-semibold">Eventos devolvidos pela API</h3>
      {totals.size === 0 ? (
        <Empty>Sem actividade neste período.</Empty>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={[...totals.values()].sort((a, b) => a.date.localeCompare(b.date))}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="date" />
            <YAxis allowDecimals={false} />
            <Tooltip contentStyle={chartStyle} />
            <Line dataKey="permitted" name="Permitidos" stroke="#10b981" />
            <Line dataKey="denied" name="Bloqueados" stroke="#ef4444" />
            <Line dataKey="runtime" name="Execuções runtime" stroke="#60a5fa" />
            <Line dataKey="rotations" name="Rotações" stroke="#c084fc" />
          </LineChart>
        </ResponsiveContainer>
      )}
    </section>
  );
}
