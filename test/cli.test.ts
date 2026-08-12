import { afterEach, describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const projectRoot = resolve(import.meta.dirname, "..");
const cliPath = join(projectRoot, "dist", "cli.js");
const fixtureDirs: string[] = [];

function fixture(): string {
  const dir = mkdtempSync(join(tmpdir(), "envsync-test-"));
  fixtureDirs.push(dir);
  return dir;
}

function runCli(dir: string, ...args: string[]): string {
  return execFileSync(process.execPath, [cliPath, ...args], {
    cwd: dir,
    encoding: "utf-8",
  });
}

afterEach(() => {
  for (const dir of fixtureDirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

describe("envsync CLI", () => {
  it("reports check results as JSON", () => {
    const dir = fixture();
    writeFileSync(join(dir, ".env"), "PRESENT=1\nEMPTY=\n");
    writeFileSync(join(dir, ".env.example"), "PRESENT=\nEXAMPLE_ONLY=\n");

    const output = runCli(dir, "check", "--json");
    expect(JSON.parse(output)).toEqual([{
      dir: ".",
      result: {
        missingInExample: ["EMPTY"],
        missingInEnv: ["EXAMPLE_ONLY"],
        emptyValues: ["EMPTY"],
      },
    }]);
  });

  it("regenerates the configured example file without prompting when --yes is used", () => {
    const dir = fixture();
    writeFileSync(join(dir, ".env"), "# settings\nPORT=3000\nTOKEN=secret\n");
    writeFileSync(join(dir, ".envsyncrc.json"), '{"exampleFileName":".env.template"}');

    runCli(dir, "sync", "--yes");
    expect(readFileSync(join(dir, ".env.template"), "utf-8")).toBe("# settings\nPORT=\nTOKEN=\n");
  });
});
