import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { api } from "@/services/api";

const origin = "https://keyora.example.invalid";
const organization = "00000000-0000-4000-8000-000000000001";
const fixture = setupServer();
const fetchWithAbsoluteUrl = (input: RequestInfo | URL, options?: RequestInit) =>
  browserFetch(
    typeof input === "string" && input.startsWith("/") ? origin + input : input,
    options,
  );
let browserFetch: typeof fetch;
beforeAll(() => {
  fixture.listen({ onUnhandledRequest: "error" });
  browserFetch = globalThis.fetch;
  vi.stubGlobal("fetch", fetchWithAbsoluteUrl);
});
afterEach(() => fixture.resetHandlers());
afterAll(() => {
  vi.unstubAllGlobals();
  fixture.close();
});

describe("Web API contract", () => {
  it("sends the selected tenant and accepts a real contract shape", async () => {
    fixture.use(
      http.get(origin + "/web-api/projects", ({ request }) => {
        expect(request.headers.get("x-organization-id")).toBe(organization);
        return HttpResponse.json([]);
      }),
    );
    await expect(api("Projects_list", { organization })).resolves.toEqual([]);
  });

  it("gives a generic error on denied access and discards the server message", async () => {
    fixture.use(
      http.get(origin + "/web-api/projects", () =>
        HttpResponse.json(
          { code: "ACCESS_DENIED", message: "fixture-private-value" },
          { status: 403 },
        ),
      ),
    );
    const result = api("Projects_list", { organization });
    await expect(result).rejects.toMatchObject({ status: 403, code: "ACCESS_DENIED" });
    await expect(result).rejects.not.toThrow(/fixture-private-value/);
  });

  it("rejects an incompatible response", async () => {
    fixture.use(
      http.get(origin + "/web-api/projects", () => HttpResponse.json([{ name: "missing-fields" }])),
    );
    await expect(api("Projects_list", { organization })).rejects.toMatchObject({
      code: "INCOMPATIBLE_RESPONSE",
    });
  });
});
