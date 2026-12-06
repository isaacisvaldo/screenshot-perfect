import { useQuery } from "@tanstack/react-query";
import type { z } from "zod";
import { operations } from "./contract.generated";

export type Operation = keyof typeof operations;
type Params<K extends Operation> = (typeof operations)[K]["params"][number];
type ParamsOption<K extends Operation> =
  Params<K> extends never ? { params?: never } : { params: Record<Params<K>, string | number> };
type Body<K extends Operation> = z.input<(typeof operations)[K]["body"]>;
type BodyOption<K extends Operation> =
  undefined extends Body<K> ? { body?: Body<K> } : { body: Body<K> };
export type ApiOptions<K extends Operation> = ParamsOption<K> &
  BodyOption<K> & {
    organization?: string | undefined;
    signal?: AbortSignal | undefined;
  };
export type ApiResult<K extends Operation> = z.output<(typeof operations)[K]["response"]>;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    readonly requestId?: string,
  ) {
    const messages: Record<number, string> = {
      400: "Verifique os campos indicados.",
      401: "Inicie sessão para continuar.",
      403: "A sua sessão não tem permissão para esta operação.",
      404: "O recurso está indisponível.",
      409: "O estado do recurso mudou ou já existe um registo com estes dados.",
      413: "O conteúdo excede o limite permitido.",
      422: "Os dados enviados não são válidos.",
      429: "O limite de pedidos foi atingido. Volte a tentar em instantes.",
      501: "Esta operação ainda não está disponível.",
      503: "A Keyora está temporariamente indisponível.",
    };
    super(messages[status] ?? "Não foi possível concluir a operação.");
  }
}

export async function webRequest(path: string, request: RequestInit = {}): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch("/web-api" + path, {
      ...request,
      credentials: "same-origin",
      cache: "no-store",
      redirect: "error",
    });
  } catch (error) {
    if (request.signal?.aborted) throw error;
    throw new ApiError(503, "NETWORK_UNAVAILABLE");
  }
  if (response.status === 204) return undefined;
  const payload: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const failure = payload as { code?: unknown; requestId?: unknown } | undefined;
    const code =
      typeof failure?.code === "string" && /^[A-Z0-9_]{1,80}$/.test(failure.code)
        ? failure.code
        : "API_ERROR";
    const id =
      typeof failure?.requestId === "string" && /^[A-Fa-f0-9-]{36}$/.test(failure.requestId)
        ? failure.requestId
        : undefined;
    throw new ApiError(response.status, code, id);
  }
  return payload;
}

export async function api<K extends Operation>(
  operation: K,
  options: ApiOptions<K>,
): Promise<ApiResult<K>> {
  const entry = operations[operation];
  const values = options.params as Record<string, string | number> | undefined;
  const path = entry.path.replace(/\{([^}]+)\}/g, (_match, key: string) => {
    const value = values?.[key];
    if (value === undefined) throw new ApiError(400, "RESOURCE_REQUIRED");
    return encodeURIComponent(String(value));
  });
  if (entry.org && !options.organization) throw new ApiError(400, "ORGANIZATION_REQUIRED");
  const headers: Record<string, string> = {};
  if (options.organization) headers["X-Organization-Id"] = options.organization;
  const body = entry.body.safeParse(options.body);
  if (!body.success) throw new ApiError(422, "INCOMPATIBLE_REQUEST");
  const payload = await webRequest(path, {
    method: entry.method,
    headers,
    ...(options.signal ? { signal: options.signal } : {}),
    ...(body.data === undefined
      ? {}
      : {
          body: JSON.stringify(body.data),
          headers: { ...headers, "Content-Type": "application/json" },
        }),
  });
  const result = entry.response.safeParse(payload);
  if (!result.success) throw new ApiError(502, "INCOMPATIBLE_RESPONSE");
  return result.data as ApiResult<K>;
}

export function apiKey(operation: Operation, organization?: string, params?: object) {
  return ["keyora", operation, organization ?? null, params ?? null] as const;
}

export function useApi<K extends Operation>(operation: K, options: ApiOptions<K>, enabled = true) {
  return useQuery({
    queryKey: apiKey(operation, options.organization, options.params),
    queryFn: ({ signal }) => api(operation, { ...options, signal }),
    enabled:
      enabled &&
      typeof window !== "undefined" &&
      (!operations[operation].org || Boolean(options.organization)),
    retry: false,
  });
}
