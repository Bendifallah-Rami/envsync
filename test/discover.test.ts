import { beforeEach, describe, expect, it, vi } from "vitest";

const glob = vi.hoisted(() => vi.fn());
vi.mock("fast-glob", () => ({ default: glob }));

import { findEnvPairs } from "../src/discover";

describe("findEnvPairs", () => {
  beforeEach(() => vi.resetAllMocks());

  it("groups files by directory and returns complete pairs only", async () => {
    glob.mockResolvedValue([
      ".env",
      ".env.example",
      "api/.env",
      "api/.env.example",
      "web/.env",
      "docs/.env.example",
    ]);

    await expect(findEnvPairs()).resolves.toEqual([
      { dir: ".", envPath: ".env", examplePath: ".env.example" },
      { dir: "api", envPath: "api/.env", examplePath: "api/.env.example" },
    ]);
    expect(glob).toHaveBeenCalledWith(["**/.env", "**/.env.example"], {
      ignore: ["**/node_modules/**"], dot: true,
    });
  });

  it("uses a custom example file name", async () => {
    glob.mockResolvedValue([]);
    await findEnvPairs(".env.template");
    expect(glob).toHaveBeenCalledWith(["**/.env", "**/.env.template"], expect.anything());
  });
});
