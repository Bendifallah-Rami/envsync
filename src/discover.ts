import fg from "fast-glob";
import path from "node:path";

export interface EnvPair {
  dir: string;
  envPath: string | null;
  examplePath: string | null;
}

export async function findEnvPairs(exampleFileName = ".env.example"): Promise<EnvPair[]> {
  const files = await fg([`**/.env`, `**/${exampleFileName}`], {
    ignore: ["**/node_modules/**"],
    dot: true,
  });

  const byDir = new Map<string, EnvPair>();

  for (const file of files) {
    const dir = path.dirname(file);
    const entry = byDir.get(dir) ?? { dir, envPath: null, examplePath: null };

    if (file.endsWith(exampleFileName)) {
      entry.examplePath = file;
    } else if (file.endsWith(".env")) {
      entry.envPath = file;
    }

    byDir.set(dir, entry);
  }

  return [...byDir.values()].filter((p) => p.envPath && p.examplePath);
}