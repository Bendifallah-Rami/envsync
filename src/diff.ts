import { EnvEntry } from "./parser";

export interface DiffResult {
  missingInExample: string[];
  missingInEnv: string[];
  emptyValues: string[];
}

export function diffEnvFiles(
  env: EnvEntry[],
  example: EnvEntry[],
  ignore: string[] = []
): DiffResult {
  const envKeys = new Set(env.map((e) => e.key));
  const exampleKeys = new Set(example.map((e) => e.key));
  const ignoreSet = new Set(ignore);

  return {
    missingInExample: [...envKeys].filter(
      (k) => !exampleKeys.has(k) && !ignoreSet.has(k)
    ),
    missingInEnv: [...exampleKeys].filter(
      (k) => !envKeys.has(k) && !ignoreSet.has(k)
    ),
    emptyValues: env
      .filter((e) => e.value === "" && !ignoreSet.has(e.key))
      .map((e) => e.key),
  };
}