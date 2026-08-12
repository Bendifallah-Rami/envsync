export interface EnvEntry {
  key: string;
  value: string;
  raw: string;
}

export function parseEnvFile(content: string): EnvEntry[] {
  return content
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const eqIndex = line.indexOf("=");
      if (eqIndex === -1) return null;
      const key = line.slice(0, eqIndex).trim();
      const value = line.slice(eqIndex + 1).trim();
      return { key, value, raw: line };
    })
    .filter((entry): entry is EnvEntry => entry !== null);
}