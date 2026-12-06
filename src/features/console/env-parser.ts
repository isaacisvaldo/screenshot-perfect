export type ImportEntry = {
  name: string;
  line: number;
  valid: boolean;
  duplicate: boolean;
};

const validVariableName = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** Returns variable names only; parsed values are never included in the result. */
export function parseImportText(raw: string, format: "env" | "json"): ImportEntry[] {
  if (format === "json") {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];

      return Object.keys(parsed).map((name, index) => ({
        name,
        line: index + 1,
        valid: validVariableName.test(name),
        duplicate: false,
      }));
    } catch {
      return [];
    }
  }

  const seen = new Set<string>();
  const entries: ImportEntry[] = [];

  raw.split(/\r?\n/).forEach((sourceLine, index) => {
    const line = sourceLine.trim();
    if (!line || line.startsWith("#")) return;

    const separator = line.indexOf("=");
    if (separator <= 0) return;

    const name = line.slice(0, separator).trim().replace(/^export\s+/, "");
    const duplicate = seen.has(name);
    seen.add(name);
    entries.push({
      name,
      line: index + 1,
      valid: validVariableName.test(name),
      duplicate,
    });
  });

  return entries;
}