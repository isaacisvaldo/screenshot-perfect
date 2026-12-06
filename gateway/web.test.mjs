import { createHash, randomBytes, randomUUID } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createGateway } from "./web.mjs";

const origin = "https://keyora.example.invalid";
const issuer = "https://id.example.invalid/realms/keyora";
const apiBase = "http://api:3000/api/v1";
const opaque = () => randomBytes(32).toString("base64url");
const json = (data, status = 200) => Response.json(data, { status });

function createFixture() {
  const tickets = new Map();
  const records = new Map();
  const calls = [];
  const userId = randomUUID();
  const sessionId = randomUUID();
  let clock = Date.now();
  let tokens = {
    accessToken: opaque(),
    refreshToken: opaque(),
    tokenType: "Bearer",
    expiresIn: 60,
  };
  let revoked = false;
  let failed = false;
  const store = {
    async get(key) {
      return records.get(key);
    },
    async put(key, value) {
      records.set(key, value);
    },
    async remove(key) {
      records.delete(key);
    },
    async take(key) {
      const value = records.get(key);
      records.delete(key);
      return value;
    },
    async lock(_id, callback) {
      return callback();
    },
  };
  const gateway = createGateway({
    issuer,
    origin,
    apiBase,
    store,
    providerId: "test-provider",
    production: true,
    now: () => clock,
    async fetcher(url, request) {
      const path = url.slice(apiBase.length);
      const body = request.body ? JSON.parse(request.body) : undefined;
      calls.push({ path, request });
      if (failed) throw new Error("Network error with private upstream details");
      if (path === "/auth/oidc/start") {
        const ticket = opaque();
        const state = opaque();
        tickets.set(ticket, { state, codeChallenge: body.codeChallenge });
        const authorize = new URL(issuer + "/protocol/openid-connect/auth");
        authorize.search = new URLSearchParams({
          state,
          redirect_uri: origin + "/oidc/callback",
          code_challenge: body.codeChallenge,
          code_challenge_method: "S256",
          response_type: "code",
        });
        return json({ authorizationUrl: authorize.href, state, ticket });
      }
      if (path === "/auth/oidc/complete") {
        const flow = tickets.get(body.ticket);
        assert.equal(flow.state, body.state);
        assert.equal(
          flow.codeChallenge,
          createHash("sha256").update(body.verifier).digest("base64url"),
        );
        assert.equal(body.code, "test-authorization-code");
        tickets.delete(body.ticket);
        return json(tokens);
      }
      if (path === "/auth/refresh") {
        if (revoked || body.refreshToken !== tokens.refreshToken)
          return json({ code: "UNAUTHENTICATED" }, 401);
        tokens = { ...tokens, accessToken: opaque(), refreshToken: opaque() };
        return json(tokens);
      }
      if (revoked || request.headers.Authorization !== "Bearer " + tokens.accessToken)
        return json({ code: "UNAUTHENTICATED" }, 401);
      if (path === "/auth/logout") {
        revoked = true;
        return new Response(null, { status: 204 });
      }
      if (path === "/auth/me")
        return json({
          id: userId,
          type: "USER",
          sessionId,
          platformAdmin: false,
          refreshToken: tokens.refreshToken,
        });
      if (path === "/projects") {
        if (request.headers["X-Organization-Id"] !== organization)
          return json({ code: "ACCESS_DENIED", message: tokens.accessToken }, 403);
        return json([
          {
            id: randomUUID(),
            name: "Fixture project",
            slug: "fixture-project",
            organization_id: organization,
            deleted_at: null,
            created_at: new Date(clock).toISOString(),
            updated_at: new Date(clock).toISOString(),
            revision: 1,
            value: "unapproved-private-value",
          },
        ]);
      }
      return json({ code: "NOT_FOUND" }, 404);
    },
  });
  const organization = randomUUID();
  const call = (path, { method = "GET", cookie, csrfOrigin = origin, headers = {} } = {}) =>
    gateway(
      new Request(origin + path, {
        method,
        headers: { Origin: csrfOrigin, ...(cookie ? { Cookie: cookie } : {}), ...headers },
      }),
      "198.51.100.12",
    );

  async function login() {
    const response = await call("/web-api/auth/login", { method: "POST" });
    assert.equal(response.status, 200);
    const flowCookie = response.headers.get("set-cookie").split(";")[0];
    const flow = await response.json();
    assert.deepEqual(Object.keys(flow), ["authorizationUrl"]);
    const state = new URL(flow.authorizationUrl).searchParams.get("state");
    const callback =
      "/oidc/callback?" + new URLSearchParams({ state, code: "test-authorization-code" });
    const completed = await call(callback, { cookie: flowCookie });
    assert.equal(completed.status, 303);
    assert.equal(completed.headers.get("location"), "/app");
    assert.match(
      completed.headers.get("set-cookie"),
      /HttpOnly; SameSite=Lax; Max-Age=28800; Secure/,
    );
    assert.equal(completed.headers.get("cache-control"), "no-store");
    assert.equal(await completed.text(), "");
    return { cookie: completed.headers.get("set-cookie").split(";")[0], callback, flowCookie };
  }
  return {
    calls,
    call,
    login,
    organization,
    advance: (ms) => {
      clock += ms;
    },
    fail: () => {
      failed = true;
    },
    revoke: () => {
      revoked = true;
    },
  };
}

test("uses PKCE once and keeps upstream tokens behind the gateway", async () => {
  const fixture = createFixture();
  const { cookie, callback, flowCookie } = await fixture.login();
  const identity = await fixture.call("/web-api/auth/me", { cookie });
  assert.equal(identity.status, 200);
  assert.deepEqual(Object.keys(await identity.json()), [
    "id",
    "type",
    "sessionId",
    "platformAdmin",
  ]);
  const previous = await fixture.call(callback, { cookie: flowCookie });
  assert.equal(previous.status, 200);
  assert.doesNotMatch(await previous.text(), /test-authorization-code/);
  assert.equal(fixture.calls.filter(({ path }) => path === "/auth/oidc/complete").length, 1);
});

test("enforces origin and tenant boundaries and does not expose runtime delivery", async () => {
  const fixture = createFixture();
  assert.equal(
    (
      await fixture.call("/web-api/auth/login", {
        method: "POST",
        csrfOrigin: "https://other.example.invalid",
      })
    ).status,
    403,
  );
  assert.equal(fixture.calls.length, 0);
  const { cookie } = await fixture.login();
  const list = (id, headers = {}) =>
    fixture.call("/web-api/projects", { cookie, headers: { "X-Organization-Id": id, ...headers } });
  assert.equal((await list("invalid")).status, 400);
  const allowed = await list(fixture.organization, { "X-Forwarded-For": "192.0.2.1" });
  assert.equal(allowed.status, 200);
  assert.doesNotMatch(await allowed.text(), /unapproved-private-value/);
  assert.equal(fixture.calls.at(-1).request.headers["X-Forwarded-For"], "198.51.100.12");
  const blocked = await list(randomUUID());
  assert.equal(blocked.status, 403);
  assert.deepEqual(await blocked.json(), { code: "ACCESS_DENIED", statusCode: 403 });
  for (const path of ["/runtime/secrets", "/auth/refresh"]) {
    const denied = await fixture.call("/web-api" + path, { cookie, method: "POST" });
    assert.equal(denied.status, 404);
  }
});

test("renews a short-lived session, revokes it on logout and clears the cookie", async () => {
  const fixture = createFixture();
  const { cookie } = await fixture.login();
  fixture.advance(50_000);
  assert.equal((await fixture.call("/web-api/auth/me", { cookie })).status, 200);
  assert.equal(fixture.calls.filter(({ path }) => path === "/auth/refresh").length, 1);
  const logout = await fixture.call("/web-api/auth/logout", { method: "POST", cookie });
  assert.equal(logout.status, 204);
  assert.match(logout.headers.get("set-cookie"), /Max-Age=0/);
  assert.equal((await fixture.call("/web-api/auth/me", { cookie })).status, 401);
});

test("fails closed when the API is down or a session is revoked upstream", async () => {
  const revoked = createFixture();
  const session = await revoked.login();
  revoked.revoke();
  assert.equal((await revoked.call("/web-api/auth/me", session)).status, 401);
  const failed = createFixture();
  const active = await failed.login();
  failed.fail();
  const failure = await failed.call("/web-api/auth/me", active);
  assert.equal(failure.status, 503);
  assert.doesNotMatch(await failure.text(), /private upstream details/);
});
