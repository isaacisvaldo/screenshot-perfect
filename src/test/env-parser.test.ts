import { describe, expect, it } from "vitest";

import { parseImportText } from "@/features/console/env-parser";

describe("secure import preview", () => {
  it("returns names and duplicate states without retaining .env values", () => {
    const entries = parseImportText(
      "DATABASE_URL=alpha-secret\nAPI_KEY=bravo-secret\nDATABASE_URL=charlie-secret",
      "env",
    );

    expect(entries.map((entry) => entry.name)).toEqual([
      "DATABASE_URL",
      "API_KEY",
      "DATABASE_URL",
    ]);
    expect(entries.map((entry) => entry.duplicate)).toEqual([false, false, true]);
    expect(JSON.stringify(entries)).not.toContain("alpha-secret");
    expect(JSON.stringify(entries)).not.toContain("bravo-secret");
    expect(JSON.stringify(entries)).not.toContain("charlie-secret");
  });

  it("shows only top-level JSON names, never their values", () => {
    const entries = parseImportText(
      '{"SESSION_SECRET":"not-for-preview","PORT":3000}',
      "json",
    );

    expect(entries.map((entry) => entry.name)).toEqual(["SESSION_SECRET", "PORT"]);
    expect(JSON.stringify(entries)).not.toContain("not-for-preview");
  });
});