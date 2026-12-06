import { useMemo, useState } from "react";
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
import { parseImportText } from "@/features/console/env-parser";
import { Failed, MetaTable, SelectField, options } from "@/features/console/ui";
import { api, ApiError } from "@/services/api";
import { ImportDto } from "@/services/contract.generated";
import { toast } from "sonner";

export function ImportSecrets({
  organization,
  id,
  names,
  done,
}: {
  organization: string;
  id: string;
  names: string[];
  done: () => Promise<unknown>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          Importar .env ou JSON
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent
          className="max-h-[90vh] max-w-2xl overflow-y-auto"
          onInteractOutside={(event) => event.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>Importar segredos</DialogTitle>
            <DialogDescription>
              Verifique os nomes e escolha como tratar conflitos no ambiente seleccionado.
            </DialogDescription>
          </DialogHeader>
          <ImportForm
            organization={organization}
            id={id}
            names={names}
            done={done}
            close={() => setOpen(false)}
          />
        </DialogContent>
      )}
    </Dialog>
  );
}

function ImportForm({
  organization,
  id,
  names,
  done,
  close,
}: {
  organization: string;
  id: string;
  names: string[];
  done: () => Promise<unknown>;
  close: () => void;
}) {
  const [format, setFormat] = useState<"env" | "json">("env");
  const [content, setContent] = useState("");
  const [strategy, setStrategy] = useState("reject");
  const [preview, setPreview] = useState(false);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState<unknown>();
  const values = useMemo(
    () => (preview ? parseImportText(content, format) : []),
    [content, format, preview],
  );
  const known = new Set(names);
  const invalid = !values.length || values.some((row) => !row.valid || row.duplicate);
  async function load(file: File | undefined) {
    if (!file) return;
    setFailure(undefined);
    try {
      if (file.size > 500000) throw new ApiError(413, "IMPORT_TOO_LARGE");
      if (file.name.endsWith(".json")) setFormat("json");
      setContent(await file.text());
      setPreview(false);
    } catch (error) {
      setFailure(error);
    }
  }
  async function submit() {
    setPending(true);
    setFailure(undefined);
    try {
      const body = ImportDto.parse({ content, format, strategy });
      const result = await api("Secrets_import", { organization, params: { id }, body });
      setContent("");
      await done();
      close();
      toast.success(`${result.length} segredo(s) importado(s).`);
    } catch (error) {
      setFailure(error);
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="space-y-4">
      {failure !== undefined && <Failed error={failure} />}
      <SelectField
        label="Formato"
        value={format}
        options={options(["env", "json"])}
        onChange={(value) => {
          if (value) setFormat(value === "json" ? "json" : "env");
          setPreview(false);
        }}
      />
      {!preview ? (
        <>
          <label className="grid gap-1 text-sm">
            Ficheiro
            <Input
              type="file"
              accept=".env,.json,text/plain,application/json"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                void load(file);
              }}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Ou cole o conteúdo
            <textarea
              value={content}
              onChange={(event) => setContent(event.target.value)}
              autoComplete="off"
              spellCheck={false}
              className="keyora-sensitive-input min-h-28 rounded-md border bg-background p-2 font-mono text-sm"
            />
          </label>
          <Button
            disabled={!content.trim() || content.length > 500000}
            onClick={() => setPreview(true)}
          >
            Pré-visualizar
          </Button>
        </>
      ) : (
        <>
          <MetaTable
            rows={values}
            columns={[
              { label: "Variável", value: (row) => row.name },
              { label: "Valor", value: () => "••••••" },
              {
                label: "Estado",
                value: (row) =>
                  !row.valid
                    ? "Inválida"
                    : row.duplicate
                      ? "Duplicada"
                      : known.has(row.name)
                        ? "Já existe"
                        : "Nova",
              },
            ]}
          />
          {invalid && (
            <p role="alert" className="text-sm text-destructive">
              Verifique o formato e remova as variáveis inválidas ou duplicadas.
            </p>
          )}
          <SelectField
            label="Em caso de conflito"
            value={strategy}
            onChange={(value) => setStrategy(value || "reject")}
            options={[
              { id: "reject", label: "Cancelar a importação" },
              { id: "skip", label: "Importar apenas variáveis novas" },
              { id: "replace", label: "Criar novas versões dos existentes" },
            ]}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" disabled={pending} onClick={() => setPreview(false)}>
              Voltar
            </Button>
            <Button disabled={invalid || pending} onClick={() => void submit()}>
              {pending ? "A importar…" : "Confirmar importação"}
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
