export function generateExampleFromEnv(content: string): string {
  return content
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return line; // keep comments/blank lines
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex === -1) return line;
      const key = trimmed.slice(0, eqIndex);
      return `${key}=${line.endsWith("\r") ? "\r" : ""}`;
    })
    .join("\n");
}
