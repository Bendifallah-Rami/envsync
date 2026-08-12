export interface EnvEntry {
  key: string;
  value: string;
  raw: string;
}

export function parseEnvFile(content: string): EnvEntry[] {
  const normalized = content.replace(/\r\n/g, "\n");
  const seen = new Set<string>();
  const entries: EnvEntry[] = [];

  const lines = normalized
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));

  for (const line of lines) {
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;

    const key = line.slice(0, eqIndex).trim();
    const value = line.slice(eqIndex + 1).trim();

    if (seen.has(key)) {
      // duplicate key — last occurrence wins, so overwrite the earlier entry
      const existingIndex = entries.findIndex((e) => e.key === key);
      entries[existingIndex] = { key, value, raw: line };
      continue;
    }

    seen.add(key);
    entries.push({ key, value, raw: line });
  }

  return entries;
}