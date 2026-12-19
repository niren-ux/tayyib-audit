import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (f: string) => readFileSync(path.resolve(__dirname, "..", f), "utf8");

describe("project scaffold", () => {
  it(".env.example lists the Nebius variables", () => {
    const env = read(".env.example");
    for (const k of ["NEBIUS_API_KEY", "NEBIUS_BASE_URL", "NEBIUS_VISION_MODEL"]) {
      expect(env).toContain(k);
    }
  });

  it("theme defines emerald and gold colors", () => {
    const css = read("app/globals.css");
    expect(css).toContain("#065f46");
    expect(css).toContain("#d97706");
  });
});
