import { EnvEntry } from "./parser";

export interface DiffResult {
  missingInExample: string[]; // in .env but not .env.example
  missingInEnv: string[];     // in .env.example but not .env
  emptyValues: string[];      // present in .env but value is ""
}

export function diffEnvFiles(env: EnvEntry[], example: EnvEntry[]): DiffResult {
  const envKeys = new Set(env.map((e) => e.key));
  const exampleKeys = new Set(example.map((e) => e.key));

  return {
    missingInExample: [...envKeys].filter((k) => !exampleKeys.has(k)),
    missingInEnv: [...exampleKeys].filter((k) => !envKeys.has(k)),
    emptyValues: env.filter((e) => e.value === "").map((e) => e.key),
  };
}