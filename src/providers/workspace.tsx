import { createContext, useContext, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LockKeyhole, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, useApi, webRequest, type ApiResult } from "@/services/api";

type Organization = ApiResult<"Organizations_list">[number];
type Identity = ApiResult<"Auth_me">;
const WorkspaceContext = createContext<{
  identity: Identity;
  organizations: Organization[];
  organization: Organization | undefined;
  chooseOrganization: (id: string) => void;
  logout: () => Promise<void>;
} | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const identity = useApi("Auth_me", {});
  const organizations = useApi("Organizations_list", {}, Boolean(identity.data && !identity.error));
  const [selected, setSelected] = useState<string | undefined>();
  if (identity.error || !identity.data) {
    if (identity.isPending)
      return (
        <div
          className="mx-auto max-w-3xl space-y-4 px-6 py-20"
          aria-busy="true"
          aria-label="A validar sessão"
        >
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-40 w-full" />
        </div>
      );
    const expired = identity.error instanceof ApiError && identity.error.status === 401;
    return (
      <main className="grid min-h-screen place-items-center bg-background px-6">
        <div className="max-w-md rounded-xl border border-border bg-card p-8">
          <LockKeyhole className="mb-4 size-6 text-primary" />
          <h1 className="text-xl font-semibold">
            {expired ? "Aceder à consola" : "Consola temporariamente indisponível"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {expired
              ? "Inicie sessão para aceder aos recursos autorizados."
              : (identity.error?.message ?? "Volte a tentar em instantes.")}
          </p>
          {expired ? (
            <Button asChild className="mt-6">
              <Link to="/login">
                <LogIn /> Entrar
              </Link>
            </Button>
          ) : (
            <Button className="mt-6" onClick={() => void identity.refetch()}>
              Tentar novamente
            </Button>
          )}
        </div>
      </main>
    );
  }
  if (organizations.isPending || organizations.error) {
    return (
      <main className="mx-auto max-w-3xl space-y-4 px-6 py-20">
        {organizations.error ? (
          <div role="alert" className="space-y-4 rounded-xl border bg-card p-6">
            <h1 className="font-semibold">Não foi possível carregar as organizações</h1>
            <Button variant="outline" onClick={() => void organizations.refetch()}>
              Tentar novamente
            </Button>
          </div>
        ) : (
          <div aria-busy="true" aria-label="A carregar as organizações">
            <Skeleton className="h-40 w-full" />
          </div>
        )}
      </main>
    );
  }
  const rows = (organizations.data ?? []).filter((row) => row.status === "ACTIVE");
  const current = rows.find((row) => row.id === selected) ?? rows[0];
  return (
    <WorkspaceContext.Provider
      value={{
        identity: identity.data,
        organizations: rows,
        organization: current,
        chooseOrganization(id) {
          if (!rows.some((row) => row.id === id) || id === current?.id) return;
          setSelected(id);
          // Org keys prevent sharing results. Remove previous organisation metadata from memory.
          queryClient.removeQueries({
            predicate: (query) => Boolean(current?.id && query.queryKey[2] === current.id),
          });
        },
        async logout() {
          // A gateway 503 during revocation still clears the browser cookie. Surface the failure to the UI.
          try {
            await webRequest("/auth/logout", { method: "POST" });
          } catch (error) {
            queryClient.clear();
            throw error;
          }
          queryClient.clear();
          window.location.assign("/login");
        },
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error("Workspace context required");
  return workspace;
}
