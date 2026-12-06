import { useId, useMemo, useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDownUp, Inbox, Search } from "lucide-react";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/services/api";
import { toast } from "sonner";

export function Page({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string | undefined;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="keyora-enter space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          {description && (
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-32 place-items-center rounded-lg border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">
      <div>
        <Inbox aria-hidden="true" className="mx-auto mb-2 size-5" />
        {children}
      </div>
    </div>
  );
}

export function Loading() {
  return (
    <div
      aria-busy="true"
      aria-label="A carregar"
      className="space-y-3 rounded-lg border bg-card p-4"
    >
      {[1, 2, 3].map((row) => (
        <Skeleton key={row} className="h-8 w-full" />
      ))}
    </div>
  );
}

export function Failed({ error, retry }: { error: unknown; retry?: () => unknown }) {
  return (
    <div
      role="alert"
      className="keyora-enter rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm"
    >
      <p>
        {error instanceof ApiError
          ? error.message
          : "Não foi possível carregar os dados da Keyora."}
      </p>
      {error instanceof ApiError && error.requestId && (
        <p className="mt-1 font-mono text-xs text-muted-foreground">Pedido {error.requestId}</p>
      )}
      {retry && (
        <Button variant="outline" size="sm" className="mt-3" onClick={() => void retry()}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}

type Query<T> = {
  data: T | undefined;
  isPending: boolean;
  error: Error | null;
  refetch: () => unknown;
};
export function Result<T>({
  query,
  children,
}: {
  query: Query<T>;
  children: (value: T) => ReactNode;
}) {
  if (query.error) return <Failed error={query.error} retry={query.refetch} />;
  if (query.isPending || query.data === undefined) return <Loading />;
  return children(query.data);
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Seleccionar",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly { id: string; label: string }[];
  placeholder?: string;
}) {
  return (
    <label className="grid min-w-40 gap-1.5 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <select
        className="h-9 rounded-md border border-input bg-card px-2 text-foreground outline-none focus:ring-2 focus:ring-ring"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((row) => (
          <option key={row.id} value={row.id}>
            {row.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function formatDate(value?: string | null) {
  return value && Number.isFinite(Date.parse(value))
    ? new Intl.DateTimeFormat("pt-PT", { dateStyle: "short", timeStyle: "short" }).format(
        new Date(value),
      )
    : "—";
}

const labels: Record<string, string> = {
  SUCCESS: "Permitido",
  DENIED: "Bloqueado",
  FAILED: "Falhou",
  ACTIVE: "Activo",
  DISABLED: "Inactivo",
  PENDING: "Pendente",
  APPROVED: "Aprovado",
  REJECTED: "Rejeitado",
  REVOKED: "Revogado",
  EXPIRED: "Expirado",
};
export function statusLabel(value: string) {
  return labels[value] ?? value;
}

export type Column<T> = {
  label: string;
  value: (row: T) => string | number;
  render?: (row: T) => ReactNode;
};
export function MetaTable<T>({
  rows,
  columns,
  actions,
  empty = "Nenhum recurso encontrado.",
}: {
  rows: T[];
  columns: Column<T>[];
  actions?: (row: T) => ReactNode;
  empty?: string;
}) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [filter, setFilter] = useState("");
  const definitions = useMemo(() => {
    const data: ColumnDef<T>[] = columns.map((column, index) => ({
      id: "data-" + index,
      accessorFn: column.value,
      header: column.label,
      cell: ({ row }) => column.render?.(row.original) ?? column.value(row.original),
    }));
    if (actions)
      data.push({
        id: "actions",
        header: "Acções",
        cell: ({ row }) => actions(row.original),
        enableSorting: false,
      });
    return data;
  }, [columns, actions]);
  const table = useReactTable({
    data: rows,
    columns: definitions,
    state: { sorting, globalFilter: filter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 12 } },
  });
  if (!rows.length) return <Empty>{empty}</Empty>;
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="flex items-center gap-2 border-b px-3 py-2">
        <Search className="size-4 text-muted-foreground" />
        <Input
          aria-label="Pesquisar nesta tabela"
          placeholder="Pesquisar nesta tabela"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className="max-w-sm border-0 bg-transparent shadow-none"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="text-xs text-muted-foreground">
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id} className="border-b">
                {group.headers.map((header) => (
                  <th key={header.id} scope="col" className="px-4 py-3 font-medium">
                    {header.column.getCanSort() ? (
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 hover:text-foreground"
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <ArrowDownUp className="size-3" />
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="border-b last:border-none hover:bg-muted/30">
                {row.getVisibleCells().map((cell) => (
                  <td className="max-w-lg truncate px-4 py-2.5" key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
            {!table.getRowModel().rows.length && (
              <tr>
                <td
                  colSpan={definitions.length}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  Sem resultados para a pesquisa.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {table.getPageCount() > 1 && (
        <div className="flex justify-end gap-2 border-t p-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            Anterior
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Seguinte
          </Button>
        </div>
      )}
    </div>
  );
}

export type Field = {
  key: string;
  label: string;
  type?: "text" | "password" | "date" | "datetime-local" | "number" | "textarea" | "secret";
  initial?: string;
  required?: boolean;
  options?: readonly { id: string; label: string }[];
};
export const options = (values: readonly string[]) =>
  values.map((value) => ({ id: value, label: value }));
export function formData<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
  const checked = schema.safeParse(data);
  if (!checked.success) throw new ApiError(422, "INVALID_FORM");
  return checked.data;
}

export function iso(input?: string) {
  if (!input) return undefined;
  const date = new Date(input);
  if (Number.isNaN(date.getTime())) throw new ApiError(422, "INVALID_DATE");
  return date.toISOString();
}

export function Action({
  title,
  label = title,
  details,
  fields = [],
  danger = false,
  submit,
}: {
  title: string;
  label?: string;
  details?: string;
  fields?: Field[];
  danger?: boolean;
  submit: (data: Record<string, string>) => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant={danger ? "destructive" : "outline"}>
          {label}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent onInteractOutside={(event) => event.preventDefault()}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>
              {details ?? "Confirme os dados antes de continuar."}
            </DialogDescription>
          </DialogHeader>
          <ActionForm
            fields={fields}
            danger={danger}
            submit={submit}
            close={() => setOpen(false)}
          />
        </DialogContent>
      )}
    </Dialog>
  );
}

function ActionForm({
  fields,
  danger,
  submit,
  close,
}: {
  fields: Field[];
  danger: boolean;
  submit: (values: Record<string, string>) => Promise<unknown>;
  close: () => void;
}) {
  const ids = useId();
  const [failure, setFailure] = useState<unknown>();
  const { register, handleSubmit, reset, formState } = useForm<Record<string, string>>({
    defaultValues: Object.fromEntries(fields.map((field) => [field.key, field.initial ?? ""])),
  });
  async function save(values: Record<string, string>) {
    setFailure(undefined);
    try {
      await submit(values);
      reset();
      close();
      toast.success("Alteração guardada.");
    } catch (error) {
      setFailure(error);
    }
  }
  return (
    <form onSubmit={(event) => void handleSubmit(save)(event)} className="space-y-3">
      <div className="max-h-[54vh] space-y-3 overflow-y-auto pr-1">
        {fields.map((field) => {
          const control = register(field.key, {
            required: field.required ? "Campo obrigatório." : false,
          });
          const id = ids + field.key;
          return (
            <div key={field.key} className="grid gap-1.5">
              <label className="text-sm font-medium" htmlFor={id}>
                {field.label}
              </label>
              {field.options ? (
                <select
                  id={id}
                  className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                  {...control}
                >
                  <option value="">Seleccionar</option>
                  {field.options.map((row) => (
                    <option key={row.id} value={row.id}>
                      {row.label}
                    </option>
                  ))}
                </select>
              ) : field.type === "textarea" || field.type === "secret" ? (
                <textarea
                  id={id}
                  className={`min-h-20 w-full rounded-md border border-input bg-background p-2 font-mono text-sm ${field.type === "secret" ? "keyora-sensitive-input" : ""}`}
                  autoComplete="off"
                  spellCheck={false}
                  {...control}
                />
              ) : (
                <Input
                  id={id}
                  type={field.type ?? "text"}
                  autoComplete="off"
                  spellCheck={false}
                  {...control}
                />
              )}
              {formState.errors[field.key]?.message && (
                <small className="text-destructive">{formState.errors[field.key]?.message}</small>
              )}
            </div>
          );
        })}
      </div>
      {failure !== undefined && <Failed error={failure} />}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" disabled={formState.isSubmitting} onClick={close}>
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={formState.isSubmitting}
          variant={danger ? "destructive" : "default"}
        >
          {formState.isSubmitting ? "A guardar…" : "Confirmar"}
        </Button>
      </div>
    </form>
  );
}
