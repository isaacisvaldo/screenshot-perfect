import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { AsyncLocalStorage } from "node:async_hooks";
import { isIP } from "node:net";
import { endpoints } from "../contracts/gateway.generated.mjs";

const validId = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const validToken = /^[\w-]{43}$/;
const forwarded = endpoints.map(({ method, path, org, response }) => ({
  method,
  org,
  response,
  pattern: new RegExp(
    "^" +
      path.replace(/\{([^}]+)\}/g, (_all, field) =>
        field === "version" ? "[1-9][0-9]{0,8}" : validId.source.slice(1, -1),
      ) +
      "$",
    "i",
  ),
}));
const opaque = () => randomBytes(32).toString("base64url");
const shasum = (text) => createHash("sha256").update(text).digest("base64url");
const maxSessionSeconds = 8 * 60 * 60;
const noStore = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};
const callbackHeaders = {
  ...noStore,
  "Content-Security-Policy":
    "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};
const sessionName = (id) => "session:" + id;
const flowName = (id) => "flow:" + id;

function equal(first, second) {
  const a = Buffer.from(first ?? "");
  const b = Buffer.from(second ?? "");
  return a.length === b.length && timingSafeEqual(a, b);
}

function cookies(request, name) {
  const found = (request.headers.get("cookie") ?? "")
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part.startsWith(name + "="));
  const value = found.length === 1 ? found[0].slice(name.length + 1) : "";
  return validToken.test(value) ? value : undefined;
}

function allowedUrl(value) {
  if (!value) return undefined;
  const url = new URL(value);
  if (url.protocol !== "https:" || url.username || url.password || url.hash)
    throw new Error("Invalid HTTPS URL");
  return url;
}

function reply(status, body, headers = {}) {
  return body === undefined
    ? new Response(null, { status, headers: { ...noStore, ...headers } })
    : Response.json(body, { status, headers: { ...noStore, ...headers } });
}

function failure(status, code, requestId, headers = {}) {
  return reply(status, { statusCode: status, code, ...(requestId ? { requestId } : {}) }, headers);
}

async function readBody(message, max) {
  if (!message.body) return undefined;
  const reader = message.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const item = await reader.read();
      if (item.done) break;
      chunks.push(item.value);
      size += item.value.length;
      if (size > max) throw Object.assign(new Error("Body too large"), { status: 413 });
    }
    const data = Buffer.concat(chunks);
    try {
      if (!data.length) return undefined;
      return JSON.parse(new TextDecoder("utf8", { fatal: true }).decode(data));
    } finally {
      data.fill(0);
    }
  } finally {
    for (const chunk of chunks) chunk.fill(0);
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export function createGateway({
  origin,
  apiBase,
  providerId,
  issuer,
  signUp,
  recovery,
  store,
  fetcher = fetch,
  production = false,
  now = Date.now,
}) {
  const web = new URL(origin);
  const upstream = new URL(apiBase);
  if (
    web.origin !== origin ||
    (production && web.protocol !== "https:") ||
    !["https:", "http:"].includes(web.protocol) ||
    upstream.pathname.replace(/\/$/, "") !== "/api/v1" ||
    !["https:", "http:"].includes(upstream.protocol) ||
    upstream.username ||
    upstream.password ||
    upstream.search ||
    upstream.hash
  ) {
    throw new Error("Invalid Web or API origin");
  }
  const selectedIssuer = allowedUrl(issuer);
  const registerUrl = allowedUrl(signUp);
  const recoveryUrl = allowedUrl(recovery);
  if (
    (providerId || issuer) &&
    (!/^[A-Za-z0-9_-]{1,64}$/.test(providerId ?? "") ||
      !selectedIssuer ||
      selectedIssuer.search ||
      web.protocol !== "https:")
  )
    throw new Error("Configure an HTTPS Web origin, issuer and OIDC provider together");
  const redirectUri = origin + "/oidc/callback";
  const cookiePrefix = web.protocol === "https:" ? "__Host-" : "";
  const sessionCookie = cookiePrefix + "keyora_session";
  const flowCookie = cookiePrefix + "keyora_oidc";
  const requestContext = new AsyncLocalStorage();
  function setCookie(name, value, seconds) {
    return `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${seconds}${cookiePrefix ? "; Secure" : ""}`;
  }

  async function send(path, { method = "GET", token, organization, body } = {}) {
    const headers = { Accept: "application/json", "Cache-Control": "no-store" };
    const context = requestContext.getStore();
    if (context?.ip) headers["X-Forwarded-For"] = context.ip;
    if (context?.userAgent) headers["User-Agent"] = context.userAgent;
    if (web.protocol === "https:") headers["X-Forwarded-Proto"] = "https";
    if (token) headers.Authorization = "Bearer " + token;
    if (organization) headers["X-Organization-Id"] = organization;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    let response;
    try {
      response = await fetcher(apiBase.replace(/\/$/, "") + path, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
        redirect: "error",
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      return { status: 503, data: { code: "API_UNAVAILABLE" } };
    }
    if (response.status === 204) return { status: 204 };
    try {
      return { status: response.status, data: await readBody(response, 1024 * 1024) };
    } catch {
      return { status: 502, data: { code: "INCOMPATIBLE_RESPONSE" } };
    }
  }

  function apiReply(result) {
    if (result.status < 300) return reply(result.status, result.data);
    const code = /^[A-Z0-9_]{1,80}$/.test(result.data?.code ?? "")
      ? result.data.code
      : "UPSTREAM_REJECTED";
    const id = validId.test(result.data?.requestId ?? "") ? result.data.requestId : undefined;
    return failure(result.status, code, id);
  }

  function cookieRedirect(location, ...values) {
    const headers = new Headers({ ...noStore, Location: location });
    for (const value of values) headers.append("Set-Cookie", value);
    return new Response(null, { status: 303, headers });
  }

  async function begin() {
    if (!providerId || !selectedIssuer) return failure(503, "OIDC_NOT_CONFIGURED");
    const verifier = opaque();
    const challenge = shasum(verifier);
    const result = await send("/auth/oidc/start", {
      method: "POST",
      body: { providerId, codeChallenge: challenge },
    });
    if (result.status !== 200) return apiReply(result);
    const flow = result.data;
    let authorize;
    try {
      authorize = allowedUrl(flow?.authorizationUrl);
    } catch {
      return failure(502, "OIDC_UNTRUSTED_ENDPOINT");
    }
    if (
      !authorize ||
      authorize.origin !== selectedIssuer.origin ||
      !validToken.test(flow.ticket) ||
      !validToken.test(flow.state) ||
      !equal(authorize.searchParams.get("state"), flow.state) ||
      !equal(authorize.searchParams.get("code_challenge"), challenge) ||
      authorize.searchParams.get("code_challenge_method") !== "S256" ||
      authorize.searchParams.get("response_type") !== "code" ||
      authorize.searchParams.get("redirect_uri") !== redirectUri
    )
      return failure(502, "OIDC_UNTRUSTED_ENDPOINT");
    const id = opaque();
    await store.put(flowName(id), { ...flow, verifier }, 300);
    return reply(
      200,
      { authorizationUrl: authorize.href },
      { "Set-Cookie": setCookie(flowCookie, id, 300) },
    );
  }

  function sessionFrom(tokens, absoluteExpiry) {
    if (
      !validToken.test(tokens?.accessToken ?? "") ||
      !validToken.test(tokens?.refreshToken ?? "") ||
      tokens.tokenType !== "Bearer" ||
      !Number.isInteger(tokens.expiresIn) ||
      tokens.expiresIn < 1 ||
      tokens.expiresIn > 300
    )
      return null;
    return {
      access: tokens.accessToken,
      refresh: tokens.refreshToken,
      expires: now() + tokens.expiresIn * 1000,
      absoluteExpiry,
    };
  }

  async function callback(request, url) {
    const id = cookies(request, flowCookie);
    const values = url.searchParams;
    const state = values.get("state");
    const code = values.get("code");
    // CLI PKCE sessions keep the verifier in the terminal. The callback only displays instructions.
    if (!id || !equal((await store.get(flowName(id)))?.state, state)) {
      const page =
        "<!doctype html><html lang=pt><meta charset=utf-8><title>Keyora CLI</title><main><h1>Volte à Keyora</h1><p>Se iniciou o login no terminal, copie o URL completo da barra de endereços e cole-o no pedido do CLI.</p><p><a href=/login>Entrar na Web</a></p></main>";
      return new Response(page, {
        headers: { ...callbackHeaders, "Content-Type": "text/html; charset=utf-8" },
      });
    }
    const flow = await store.take(flowName(id));
    const clearFlow = setCookie(flowCookie, "", 0);
    if (
      !flow ||
      !state ||
      !code ||
      code.length > 8192 ||
      values.getAll("code").length !== 1 ||
      values.getAll("state").length !== 1 ||
      values.getAll("iss").length > 1 ||
      (values.has("iss") && values.get("iss") !== issuer)
    )
      return cookieRedirect("/login?erro=oidc", clearFlow);
    const result = await send("/auth/oidc/complete", {
      method: "POST",
      body: { ticket: flow.ticket, state, verifier: flow.verifier, code },
    });
    const session =
      result.status === 200 ? sessionFrom(result.data, now() + maxSessionSeconds * 1000) : null;
    if (!session) return cookieRedirect("/login?erro=oidc", clearFlow);
    const previous = cookies(request, sessionCookie);
    if (previous) await logout(previous);
    const newId = opaque();
    await store.put(sessionName(newId), session, maxSessionSeconds);
    return cookieRedirect("/app", setCookie(sessionCookie, newId, maxSessionSeconds), clearFlow);
  }

  async function refresh(id, seen, force = false) {
    return store.lock(id, async () => {
      const existing = await store.get(sessionName(id));
      if (!existing || existing.absoluteExpiry <= now()) return undefined;
      if (existing.access !== seen || (!force && existing.expires > now() + 12000)) return existing;
      const result = await send("/auth/refresh", {
        method: "POST",
        body: { refreshToken: existing.refresh },
      });
      const next = result.status === 200 ? sessionFrom(result.data, existing.absoluteExpiry) : null;
      // A lost reply can mean the refresh token has already been consumed.
      if (!next) {
        await store.remove(sessionName(id));
        return result.status >= 500 ? result : undefined;
      }
      const remaining = Math.ceil((next.absoluteExpiry - now()) / 1000);
      if (remaining <= 0) {
        await store.remove(sessionName(id));
        return undefined;
      }
      await store.put(sessionName(id), next, remaining);
      return next;
    });
  }

  async function controlled(id, path, options) {
    let session = await store.get(sessionName(id));
    if (!session || session.absoluteExpiry <= now())
      return { status: 401, data: { code: "UNAUTHENTICATED" } };
    if (session.expires <= now() + 12000) session = await refresh(id, session.access);
    if (session?.status) return session;
    if (!session) return { status: 401, data: { code: "UNAUTHENTICATED" } };
    let result = await send(path, { ...options, token: session.access });
    // Only repeat a read after an explicit authentication rejection.
    if (result.status === 401 && options.method === "GET") {
      const later = await refresh(id, session.access, true);
      if (later?.status) return later;
      if (later) result = await send(path, { ...options, token: later.access });
    }
    return result;
  }

  async function logout(id) {
    if (!id) return;
    await store.lock(id, async () => {
      const state = await store.take(sessionName(id));
      if (!state) return;
      let result = await send("/auth/logout", { method: "POST", token: state.access });
      if (result.status === 401) {
        const renewed = await send("/auth/refresh", {
          method: "POST",
          body: { refreshToken: state.refresh },
        });
        if (renewed.status === 200 && validToken.test(renewed.data?.accessToken ?? "")) {
          result = await send("/auth/logout", { method: "POST", token: renewed.data.accessToken });
        } else result = renewed;
      }
      if (result.status !== 204 && result.status !== 401)
        throw new Error("Upstream logout unconfirmed");
    });
  }

  async function handle(request) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();
    if (!["GET", "POST", "PATCH", "DELETE"].includes(method))
      return failure(405, "METHOD_NOT_ALLOWED");
    if (method !== "GET" && request.headers.get("origin") !== origin)
      return failure(403, "ORIGIN_REJECTED");
    try {
      if (path === "/oidc/callback" && method === "GET") return await callback(request, url);
      if (!path.startsWith("/web-api/")) return failure(404, "NOT_FOUND");
      if (path === "/web-api/auth/config" && method === "GET") {
        return reply(200, {
          configured: Boolean(providerId && selectedIssuer),
          origin,
          issuer: selectedIssuer?.href ?? null,
          providerId: providerId ?? null,
          registrationUrl: registerUrl?.href ?? null,
          recoveryUrl: recoveryUrl?.href ?? null,
        });
      }
      if (path === "/web-api/auth/login" && method === "POST") return await begin();
      const id = cookies(request, sessionCookie);
      const cleared = { "Set-Cookie": setCookie(sessionCookie, "", 0) };
      if (path === "/web-api/auth/logout" && method === "POST") {
        try {
          await logout(id);
        } catch {
          return failure(503, "LOGOUT_UNCONFIRMED", undefined, cleared);
        }
        return reply(204, undefined, cleared);
      }
      if (!id) return failure(401, "UNAUTHENTICATED");
      if (path === "/web-api/auth/me" && method === "GET") {
        const result = await controlled(id, "/auth/me", { method });
        if (result.status === 401) return failure(401, "UNAUTHENTICATED", undefined, cleared);
        if (result.status !== 200) return apiReply(result);
        const identity = result.data;
        if (
          identity?.type !== "USER" ||
          !validId.test(identity.id ?? "") ||
          !validId.test(identity.sessionId ?? "") ||
          typeof identity.platformAdmin !== "boolean"
        )
          return failure(502, "INCOMPATIBLE_RESPONSE");
        return reply(200, {
          id: identity.id,
          type: identity.type,
          sessionId: identity.sessionId,
          platformAdmin: identity.platformAdmin,
        });
      }
      const resource = path.slice("/web-api".length);
      const target = forwarded.find(
        (entry) => entry.method === method && entry.pattern.test(resource),
      );
      if (!target || url.search) return failure(404, "NOT_FOUND");
      const organization = request.headers.get("x-organization-id") ?? undefined;
      if (target.org && !validId.test(organization ?? ""))
        return failure(400, "ORGANIZATION_REQUIRED");
      if (
        request.body &&
        !/^application\/json(?:[;\s]|$)/i.test(request.headers.get("content-type") ?? "")
      )
        return failure(415, "JSON_REQUIRED");
      let body;
      try {
        body = await readBody(request, 512 * 1024);
      } catch (error) {
        return error.status === 413
          ? failure(413, "PAYLOAD_TOO_LARGE")
          : failure(400, "INVALID_JSON");
      }
      const result = await controlled(id, resource, {
        method,
        organization: target.org ? organization : undefined,
        body,
      });
      if (result.status < 300) {
        const safe = target.response.safeParse(result.data);
        return safe.success
          ? reply(result.status, safe.data)
          : failure(502, "INCOMPATIBLE_RESPONSE");
      }
      return apiReply(result);
    } catch {
      return failure(503, "GATEWAY_UNAVAILABLE");
    }
  }

  return (request, ip) =>
    requestContext.run(
      {
        ip: typeof ip === "string" && isIP(ip) ? ip : undefined,
        userAgent: request.headers.get("user-agent")?.slice(0, 512),
      },
      () => handle(request),
    );
}
