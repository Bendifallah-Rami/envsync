import { describe, expect, it } from "vitest";
import { diffEnvFiles } from "../src/diff";

describe("diffEnvFiles", () => {
  it("reports keys missing from either file and empty env values", () => {
    const env = [
      { key: "SHARED", value: "value", raw: "SHARED=value" },
      { key: "ENV_ONLY", value: "", raw: "ENV_ONLY=" },
    ];
    const example = [
      { key: "SHARED", value: "", raw: "SHARED=" },
      { key: "EXAMPLE_ONLY", value: "", raw: "EXAMPLE_ONLY=" },
    ];

    expect(diffEnvFiles(env, example)).toEqual({
      missingInExample: ["ENV_ONLY"],
      missingInEnv: ["EXAMPLE_ONLY"],
      emptyValues: ["ENV_ONLY"],
    });
  });

  it("excludes ignored keys from every result", () => {
    expect(diffEnvFiles(
      [{ key: "IGNORED", value: "", raw: "IGNORED=" }],
      [{ key: "EXAMPLE_IGNORED", value: "", raw: "EXAMPLE_IGNORED=" }],
      ["IGNORED", "EXAMPLE_IGNORED"],
    )).toEqual({ missingInExample: [], missingInEnv: [], emptyValues: [] });
  });

  it("does not duplicate missing-key results", () => {
    expect(diffEnvFiles(
      [{ key: "A", value: "1", raw: "A=1" }, { key: "A", value: "2", raw: "A=2" }],
      [],
    ).missingInExample).toEqual(["A"]);
  });
});
