import { useEffect, useState } from "react";
import { useWorkspace } from "@/providers/workspace";
import {
  Action,
  Empty,
  formatDate,
  MetaTable,
  Page,
  Result,
  SelectField,
} from "@/features/console/ui";
import { api, useApi } from "@/services/api";

export function SettingsPage() {
  const workspace = useWorkspace();
  const organization = workspace.organization?.id;
  const sessions = useApi("Sessions_list", {});
  const settings = useApi("Settings_settings", { organization });
  const [theme, setTheme] = useState("dark");
  useEffect(() => {
    setTheme(document.documentElement.classList.contains("light") ? "light" : "dark");
  }, []);
  function applyTheme(value: string) {
    if (value !== "dark" && value !== "light") return;
    setTheme(value);
    document.documentElement.classList.toggle("light", value === "light");
    document.documentElement.classList.toggle("dark", value === "dark");
    try {
      localStorage.setItem("keyora-theme", value);
    } catch {
      /* Preference is optional. */
    }
  }
  return (
    <Page title="Definições">
      <section className="space-y-3 rounded-lg border bg-card p-4">
        <h2 className="font-semibold">Perfil e preferências</h2>
        <div className="text-sm text-muted-foreground">
          Identidade <span className="font-mono">{workspace.identity.id}</span>
        </div>
        <div className="inline-grid">
          <SelectField
            label="Tema"
            value={theme}
            onChange={applyTheme}
            options={[
              { id: "dark", label: "Escuro" },
              { id: "light", label: "Claro" },
            ]}
          />
        </div>
      </section>
      <section className="space-y-3">
        <h2 className="font-semibold">Sessões</h2>
        <Result query={sessions}>
          {(rows) => (
            <MetaTable
              rows={rows}
              columns={[
                { label: "Sessão", value: (row) => (row.current ? "Sessão actual" : row.id) },
                { label: "Criada em", value: (row) => formatDate(row.createdAt) },
                { label: "Expira em", value: (row) => formatDate(row.expiresAt) },
                {
                  label: "Estado",
                  value: (row) =>
                    row.revokedAt
                      ? "Revogada"
                      : Date.parse(row.expiresAt) <= Date.now()
                        ? "Expirada"
                        : "Activa",
                },
              ]}
              actions={(row) =>
                !row.revokedAt && (
                  <Action
                    title="Encerrar sessão"
                    label="Encerrar"
                    danger
                    submit={async () => {
                      if (row.current) {
                        await workspace.logout();
                        return;
                      }
                      await api("Sessions_revoke", { params: { id: row.id } });
                      await sessions.refetch();
                    }}
                  />
                )
              }
            />
          )}
        </Result>
      </section>
      <section className="space-y-3">
        <h2 className="font-semibold">Política de rotação</h2>
        {!organization ? (
          <Empty>Seleccione uma organização.</Empty>
        ) : (
          <Result query={settings}>
            {(row) => (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-4 text-sm">
                <p>
                  Rotação agendada a cada <strong>{row.rotationDays} dias</strong>.
                </p>
                <Action
                  title="Alterar política"
                  fields={[
                    {
                      key: "days",
                      label: "Intervalo em dias (1–365)",
                      type: "number",
                      initial: String(row.rotationDays),
                      required: true,
                    },
                  ]}
                  submit={async ({ days }) => {
                    await api("Settings_updateSettings", {
                      organization,
                      body: { rotationDays: Number(days) },
                    });
                    await settings.refetch();
                  }}
                />
              </div>
            )}
          </Result>
        )}
      </section>
    </Page>
  );
}
