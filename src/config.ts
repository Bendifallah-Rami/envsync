import fs from "node:fs";

export interface EnvsyncConfig {
  ignore: string[];
  exampleFileName: string;
}

const DEFAULT_CONFIG: EnvsyncConfig = {
  ignore: [],
  exampleFileName: ".env.example",
};

export function loadConfig(): EnvsyncConfig {
  // 1. Standalone .envsyncrc.json takes priority
  if (fs.existsSync(".envsyncrc.json")) {
    const raw = JSON.parse(fs.readFileSync(".envsyncrc.json", "utf-8"));
    return { ...DEFAULT_CONFIG, ...raw };
  }

  // 2. Fall back to an "envsync" field in package.json
  if (fs.existsSync("package.json")) {
    const pkg = JSON.parse(fs.readFileSync("package.json", "utf-8"));
    if (pkg.envsync) {
      return { ...DEFAULT_CONFIG, ...pkg.envsync };
    }
  }

  // 3. Defaults
  return DEFAULT_CONFIG;
}