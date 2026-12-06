import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3100", trace: "off" },
  webServer: {
    command: "node .output/server/index.mjs",
    url: "http://127.0.0.1:3100",
    env: { HOST: "127.0.0.1", PORT: "3100" },
    reuseExistingServer: false,
  },
});
