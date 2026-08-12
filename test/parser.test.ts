import { describe, expect, it } from "vitest";
import { parseEnvFile } from "../src/parser";

describe("parseEnvFile", () => {
  it("parses assignments while ignoring comments, blank lines, and malformed lines", () => {
    expect(parseEnvFile("# comment\n\n PORT = 3000 \nINVALID\nTOKEN=a=b\n")).toEqual([
      { key: "PORT", value: "3000", raw: "PORT = 3000" },
      { key: "TOKEN", value: "a=b", raw: "TOKEN=a=b" },
    ]);
  });

  it("normalizes Windows line endings", () => {
    expect(parseEnvFile("A=1\r\nB=2\r\n")).toMatchObject([
      { key: "A", value: "1" },
      { key: "B", value: "2" },
    ]);
  });

  it("keeps the last value for duplicate keys", () => {
    expect(parseEnvFile("A=first\nB=2\nA=last")).toEqual([
      { key: "A", value: "last", raw: "A=last" },
      { key: "B", value: "2", raw: "B=2" },
    ]);
  });

  it("supports empty keys and values", () => {
    expect(parseEnvFile("EMPTY=\n=value")).toEqual([
      { key: "EMPTY", value: "", raw: "EMPTY=" },
      { key: "", value: "value", raw: "=value" },
    ]);
  });
});
