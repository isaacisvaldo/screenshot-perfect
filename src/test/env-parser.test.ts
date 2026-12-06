import { describe, expect, it } from "vitest";

import { parseImportText } from "@/features/console/env-parser";

describe("secure import preview", () => {
  it("returns names and duplicate states without retaining .env values", () => {
    const entries = parseImportText(
      "DATABASE_URL=alpha-secret\nAPI_KEY=bravo-secret\nDATABASE_URL=charlie-secret",
      "env",
    );

    expect(entries.map((entry) => entry.name)).toEqual(["DATABASE_URL", "API_KEY", "DATABASE_URL"]);
    expect(entries.map((entry) => entry.duplicate)).toEqual([false, false, true]);
    expect(JSON.stringify(entries)).not.toContain("alpha-secret");
    expect(JSON.stringify(entries)).not.toContain("bravo-secret");
    expect(JSON.stringify(entries)).not.toContain("charlie-secret");
  });

  it("shows only top-level JSON names, never their values", () => {
    const entries = parseImportText('{"SESSION_SECRET":"not-for-preview","PORT":3000}', "json");

    expect(entries.map((entry) => entry.name)).toEqual(["SESSION_SECRET", "PORT"]);
    expect(JSON.stringify(entries)).not.toContain("not-for-preview");
  });

  it("keeps multiline content out of the preview even when it looks like an assignment", () => {
    const entries = parseImportText('CERT="first\nPRIVATE_LINE=hidden\nlast"\nPORT=3000', "env");

    expect(entries.map((entry) => entry.name)).toEqual(["CERT", "PORT"]);
    expect(entries.every((entry) => entry.valid)).toBe(true);
    expect(JSON.stringify(entries)).not.toMatch(/PRIVATE_LINE|hidden/);
  });

  it("flags duplicate JSON variable names after decoding escapes", () => {
    const entries = parseImportText(String.raw`{"API_KEY":"foo","API_\u004bEY":"bar"}`, "json");

    expect(entries.map((entry) => [entry.name, entry.duplicate])).toEqual([
      ["API_KEY", false],
      ["API_KEY", true],
    ]);
  });
});
