import { beforeEach, describe, expect, it, vi } from "vitest";

const existsSync = vi.hoisted(() => vi.fn());
const readFileSync = vi.hoisted(() => vi.fn());

vi.mock("node:fs", () => ({ default: { existsSync, readFileSync } }));

import { loadConfig } from "../src/config";

describe("loadConfig", () => {
  beforeEach(() => vi.resetAllMocks());

  it("returns defaults when no configuration exists", () => {
    existsSync.mockReturnValue(false);
    expect(loadConfig()).toEqual({ ignore: [], exampleFileName: ".env.example" });
  });

  it("uses .envsyncrc.json in preference to package configuration", () => {
    existsSync.mockImplementation((file: string) => file === ".envsyncrc.json");
    readFileSync.mockReturnValue('{"ignore":["SECRET"],"exampleFileName":".template"}');
    expect(loadConfig()).toEqual({ ignore: ["SECRET"], exampleFileName: ".template" });
    expect(readFileSync).toHaveBeenCalledWith(".envsyncrc.json", "utf-8");
  });

  it("uses an envsync field from package.json", () => {
    existsSync.mockImplementation((file: string) => file === "package.json");
    readFileSync.mockReturnValue('{"envsync":{"ignore":["LOCAL"]}}');
    expect(loadConfig()).toEqual({ ignore: ["LOCAL"], exampleFileName: ".env.example" });
  });

  it("ignores package files without an envsync field", () => {
    existsSync.mockImplementation((file: string) => file === "package.json");
    readFileSync.mockReturnValue('{"name":"project"}');
    expect(loadConfig()).toEqual({ ignore: [], exampleFileName: ".env.example" });
  });
});
