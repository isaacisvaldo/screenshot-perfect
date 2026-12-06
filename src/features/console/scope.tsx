import { useState } from "react";
import { useSearch } from "@tanstack/react-router";
import { type ApiResult, useApi } from "@/services/api";
import { useWorkspace } from "@/providers/workspace";
import { Empty, Failed, Loading, SelectField } from "./ui";

export function useScope(environment = true) {
  const organization = useWorkspace().organization?.id;
  const { project: initialProject } = useSearch({ from: "/app" });
  const [selectedProject, updateProject] = useState<string>();
  const [selectedEnvironment, setEnvironment] = useState("");
  const projects = useApi("Projects_list", { organization });
  const project =
    projects.data?.find((item) => item.id === (selectedProject ?? initialProject)) ??
    projects.data?.[0];
  const environments = useApi(
    "Environments_list",
    { organization, params: { id: project?.id ?? "" } },
    environment && Boolean(project),
  );
  const active =
    environments.data?.find((item) => item.id === selectedEnvironment) ?? environments.data?.[0];
  function setProject(id: string) {
    updateProject(id);
    setEnvironment("");
  }
  return {
    organization,
    projects,
    project,
    environments,
    environment: active,
    setProject,
    setEnvironment,
  };
}

export function ScopePicker({
  scope,
  environment = true,
}: {
  scope: ReturnType<typeof useScope>;
  environment?: boolean;
}) {
  if (!scope.organization) return <Empty>Selecione ou crie uma organização para continuar.</Empty>;
  if (scope.projects.error)
    return <Failed error={scope.projects.error} retry={scope.projects.refetch} />;
  if (scope.projects.isPending) return <Loading />;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4">
        <SelectField
          label="Projecto"
          value={scope.project?.id ?? ""}
          onChange={scope.setProject}
          options={(scope.projects.data ?? []).map((item) => ({ id: item.id, label: item.name }))}
        />
        {environment && scope.project && (
          <SelectField
            label="Ambiente"
            value={scope.environment?.id ?? ""}
            onChange={scope.setEnvironment}
            options={(scope.environments.data ?? []).map((item) => ({
              id: item.id,
              label: item.name,
            }))}
          />
        )}
      </div>
      {environment && scope.environments.error && (
        <Failed error={scope.environments.error} retry={scope.environments.refetch} />
      )}
      {environment && scope.project && scope.environments.isPending && <Loading />}
    </div>
  );
}

export const labelsForProjects = (projects: ApiResult<"Projects_list"> | undefined) =>
  (projects ?? []).map((item) => ({ id: item.id, label: item.name }));
