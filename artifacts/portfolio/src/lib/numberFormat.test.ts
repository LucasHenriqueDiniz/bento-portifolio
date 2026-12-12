import { describe, expect, it } from "vitest";
import { formatCount } from "./numberFormat";

describe("formatCount", () => {
  it("groups thousands with a dot in pt", () => {
    expect(formatCount(5404, "pt")).toBe("5.404");
    expect(formatCount(12296, "pt")).toBe("12.296");
  });

  it("groups thousands with a comma in en", () => {
    expect(formatCount(5404, "en")).toBe("5,404");
    expect(formatCount(12296, "en")).toBe("12,296");
  });

  it("leaves small numbers untouched", () => {
    expect(formatCount(8, "pt")).toBe("8");
  });
});
