import { describe, expect, it } from "vitest";
import { generateExampleFromEnv } from "../src/sync";

describe("generateExampleFromEnv", () => {
  it("removes values while retaining keys, formatting, comments, and blank lines", () => {
    expect(generateExampleFromEnv("# settings\n\nPORT=3000\n TOKEN = value=with=equals \nINVALID\n")).toBe(
      "# settings\n\nPORT=\nTOKEN =\nINVALID\n",
    );
  });

  it("preserves empty assignments and CRLF content structure", () => {
    expect(generateExampleFromEnv("A=\r\n# keep\r\n")).toBe("A=\r\n# keep\r\n");
  });
});
