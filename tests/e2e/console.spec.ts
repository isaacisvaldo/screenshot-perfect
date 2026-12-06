import { expect, test } from "@playwright/test";

const id = (sequence: number) => `00000000-0000-4000-8000-${String(sequence).padStart(12, "0")}`;
const organizationId = id(1);
const secondOrg = id(2);
const projectId = id(3);
const environmentId = id(4);
const secretId = id(5);
const metadata = {
  created_at: "2026-12-01T00:00:00Z",
  updated_at: "2026-12-01T00:00:00Z",
  revision: 1,
};
const fakeValue = "fixture-value-not-for-listing";

test("renders Keyora public pages and its favicon", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Keyora/);
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute("href", "/favicon.ico");
  expect((await page.request.get("/favicon.ico")).ok()).toBeTruthy();
  await page.goto("/cli");
  await expect(page.getByRole("heading", { name: "Keyora CLI" })).toBeVisible();
  await expect(page.getByText("npm install -g @keyora/cli", { exact: true })).toBeVisible();
});

test("requires a session for console navigation", async ({ page }) => {
  await page.route("**/web-api/auth/me", (route) =>
    route.fulfill({ status: 401, json: { code: "UNAUTHENTICATED" } }),
  );
  await page.goto("/app/secrets");
  await expect(page.getByRole("heading", { name: "Aceder à consola" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Entrar" })).toHaveAttribute("href", "/login");
});

test("shows metadata, reveals only on request and clears the value when leaving the dialog", async ({
  page,
}) => {
  let revealRequests = 0;
  await page.route("**/web-api/**", async (route) => {
    const path = new URL(route.request().url()).pathname.replace("/web-api", "");
    const organization = route.request().headers()["x-organization-id"];
    if (path === "/auth/me")
      return route.fulfill({
        json: { id: id(6), type: "USER", sessionId: id(7), platformAdmin: false },
      });
    if (path === "/organizations")
      return route.fulfill({
        json: [
          {
            ...metadata,
            id: organizationId,
            name: "Organização de teste",
            slug: "fixture-org",
            status: "ACTIVE",
          },
          {
            ...metadata,
            id: secondOrg,
            name: "Outra organização",
            slug: "second-org",
            status: "ACTIVE",
          },
        ],
      });
    if (path === "/notifications") return route.fulfill({ json: [] });
    if (path === "/projects")
      return route.fulfill({
        json:
          organization === organizationId
            ? [
                {
                  ...metadata,
                  id: projectId,
                  organization_id: organizationId,
                  name: "Aplicação de teste",
                  slug: "fixture-project",
                  deleted_at: null,
                },
              ]
            : [],
      });
    if (path === `/projects/${projectId}/environments`)
      return route.fulfill({
        json: [
          {
            ...metadata,
            id: environmentId,
            organization_id: organizationId,
            project_id: projectId,
            name: "DEV",
            configuration_version: 2,
            secret_version_count: 1,
            deleted_at: null,
          },
        ],
      });
    if (path === `/environments/${environmentId}/secrets`)
      return route.fulfill({
        json: [
          {
            id: secretId,
            environmentId,
            name: "APP_CONFIG",
            version: 1,
            tags: [],
            expiresAt: null,
            disabled: false,
            createdAt: metadata.created_at,
            updatedAt: metadata.updated_at,
            revision: 1,
          },
        ],
      });
    if (path === `/secrets/${secretId}/reveal`) {
      expect(route.request().method()).toBe("POST");
      expect(organization).toBe(organizationId);
      revealRequests++;
      return route.fulfill({ json: { id: secretId, version: 1, value: fakeValue } });
    }
    return route.fulfill({ status: 404, json: { code: "NOT_FOUND" } });
  });
  await page.goto("/app/secrets");
  await expect(page.getByText("APP_CONFIG", { exact: true })).toBeVisible();
  expect(revealRequests).toBe(0);
  await expect(page.getByText(fakeValue)).toHaveCount(0);
  await page.getByRole("button", { name: /^Revelar$/ }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Confirmar" }).click();
  await expect(page.getByText(fakeValue)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText(fakeValue)).toHaveCount(0);
  expect(revealRequests).toBe(1);
  expect(
    await page.evaluate(() =>
      JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage)]),
    ),
  ).not.toContain(fakeValue);
  await page.getByRole("combobox", { name: "Organização activa" }).selectOption(secondOrg);
  await expect(page.getByText("APP_CONFIG", { exact: true })).toHaveCount(0);
});
