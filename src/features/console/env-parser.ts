export type ImportEntry = {
  name: string;
  line: number;
  valid: boolean;
  duplicate: boolean;
};

const variable = /^[A-Za-z_][A-Za-z0-9_]{0,127}$/;

/** Returns names and format errors. Values stay out of the preview. */
export function parseImportText(raw: string, format: "env" | "json"): ImportEntry[] {
  const entries: ImportEntry[] = [];
  const names = new Set<string>();
  function record(name: string, valid: boolean) {
    const line = entries.length + 1;
    const validName = variable.test(name);
    entries.push({
      name: validName ? name : "Linha " + line,
      line,
      valid: valid && validName,
      duplicate: names.has(name),
    });
    if (validName) names.add(name);
  }
  if (format === "json") {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
      const input = raw.trim();
      // JSON strings cannot contain raw control characters.
      // eslint-disable-next-line no-control-regex
      const pair = /\s*("(?:[^"\\\u0000-\u001f]|\\.)*")\s*:\s*("(?:[^"\\\u0000-\u001f]|\\.)*")\s*/y;
      let cursor = 1;
      while (cursor < input.length - 1 && input.slice(cursor, -1).trim()) {
        pair.lastIndex = cursor;
        const match = pair.exec(input);
        if (!match?.[1] || !match[2]) {
          for (const name of Object.keys(parsed).filter((key) => !names.has(key)))
            record(name, false);
          if (entries.every((row) => row.valid)) record("", false);
          break;
        }
        record(JSON.parse(match[1]) as string, validValue(JSON.parse(match[2]) as string));
        cursor = pair.lastIndex;
        if (input[cursor] === ",") cursor++;
      }
    } catch {
      return [];
    }
  } else {
    const input = raw.replaceAll("\r\n", "\n");
    const assignment = /[ \t]*(?:export[ \t]+)?([A-Za-z_][A-Za-z0-9_]*)[ \t]*=[ \t]*/y;
    const quoted = /"(?:[^"\\]|\\[\s\S])*"|'[^']*'|`[^`]*`/y;
    const tail = /[ \t]*(?:#[^\n]*)?(?:\n|$)/y;
    let cursor = 0;
    while (cursor < input.length) {
      tail.lastIndex = cursor;
      if (tail.exec(input) && tail.lastIndex > cursor) {
        cursor = tail.lastIndex;
        continue;
      }
      assignment.lastIndex = cursor;
      const name = assignment.exec(input)?.[1];
      if (!name) {
        record("", false);
        break;
      }
      cursor = assignment.lastIndex;
      const first = input[cursor];
      if (first === '"' || first === "'" || first === "`") {
        quoted.lastIndex = cursor;
        const match = quoted.exec(input);
        tail.lastIndex = quoted.lastIndex;
        if (!match || !tail.exec(input)) {
          record(name, false);
          break;
        }
        const rawValue = match[0].slice(1, -1);
        const value =
          first === '"'
            ? rawValue.replace(/\\([nr"\\])/g, (_match, char: string) =>
                char === "n" ? "\n" : char === "r" ? "\r" : char,
              )
            : rawValue;
        record(name, validValue(value));
        cursor = tail.lastIndex;
      } else {
        const end = input.indexOf("\n", cursor);
        const value =
          input
            .slice(cursor, end === -1 ? input.length : end)
            .split("#")[0]
            ?.trim() ?? "";
        record(name, validValue(value));
        cursor = end === -1 ? input.length : end + 1;
      }
    }
  }
  if (entries.length > 100)
    entries.slice(100).forEach((entry) => {
      entry.valid = false;
    });
  return entries;
}

function validValue(value: string) {
  return !value.includes("\x00") && new TextEncoder().encode(value).length <= 32768;
}
