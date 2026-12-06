import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Empty, Failed } from "./ui";

const duration = 30_000;
/** Sensitive values are transient component state, outside query/mutation caches and browser storage. */
export function SensitiveDialog({
  title,
  label,
  description,
  obtain,
}: {
  title: string;
  label: string;
  description: string;
  obtain: (signal: AbortSignal) => Promise<string>;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          {label}
        </Button>
      </DialogTrigger>
      {open && (
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <SensitiveContent obtain={obtain} key={title} />
        </DialogContent>
      )}
    </Dialog>
  );
}
function SensitiveContent({ obtain }: { obtain: (signal: AbortSignal) => Promise<string> }) {
  const [value, setValue] = useState<string>();
  const [failure, setFailure] = useState<unknown>();
  const [status, setStatus] = useState<"ready" | "loading" | "shown" | "cleared">("ready");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const request = useRef<AbortController | undefined>(undefined);
  useEffect(() => {
    function hide() {
      if (document.visibilityState === "hidden") {
        request.current?.abort();
        clearTimeout(timer.current);
        setValue(undefined);
        setStatus("cleared");
      }
    }
    document.addEventListener("visibilitychange", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      request.current?.abort();
      clearTimeout(timer.current);
    };
  }, []);
  async function open() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setStatus("loading");
    setFailure(undefined);
    try {
      const result = await obtain(controller.signal);
      if (controller.signal.aborted) return;
      setValue(result);
      setStatus("shown");
      timer.current = setTimeout(() => {
        setValue(undefined);
        setStatus("cleared");
      }, duration);
    } catch (error) {
      if (!controller.signal.aborted) {
        setFailure(error);
        setStatus("ready");
      }
    }
  }
  return (
    <div className="space-y-3">
      {failure !== undefined && <Failed error={failure} />}
      {status === "shown" && (
        <pre className="max-h-64 select-text overflow-auto whitespace-pre-wrap break-all rounded border bg-background p-3 font-mono text-sm">
          {value}
        </pre>
      )}
      {status === "cleared" && (
        <Empty>O valor foi ocultado. Inicie uma nova operação para o consultar.</Empty>
      )}
      {status === "ready" && <Button onClick={() => void open()}>Confirmar</Button>}
      {status === "loading" && <p role="status">A validar a autorização…</p>}
      {status === "shown" && (
        <p className="text-xs text-muted-foreground">O valor é ocultado após 30 segundos.</p>
      )}
    </div>
  );
}
