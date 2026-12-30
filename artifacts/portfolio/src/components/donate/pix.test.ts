import { describe, expect, it } from "vitest";
import { causes } from "@/constants/causes";
import { projects } from "@/constants/projects";
import { checksum, PIX_KEY, pixCode } from "./pix";

/** Reads the fields of a code back, as a bank does. */
function read(code: string) {
  const fields: Record<string, string> = {};
  for (let at = 0; at < code.length; ) {
    const end = at + 4 + Number(code.slice(at + 2, at + 4));
    fields[code.slice(at, at + 2)] = code.slice(at + 4, end);
    at = end;
  }
  return fields;
}

describe("the Pix code", () => {
  it("closes with the sum of the example in the Central Bank's manual", () => {
    const example = "00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***6304";
    expect(checksum(example)).toBe("1D3D");
  });

  it.each(causes)("of $slug pays to the key, says what for and asks for no amount", ({ project: id }) => {
    const { name } = projects.find((project) => project.id === id)!;
    const code = pixCode(name);
    const fields = read(code);

    expect(read(fields["26"])).toEqual({ "00": "br.gov.bcb.pix", "01": PIX_KEY, "02": name });
    expect(fields["26"].length).toBeLessThanOrEqual(99);
    expect(fields["54"]).toBeUndefined();
    expect(fields["63"]).toBe(checksum(code.slice(0, -4)));
    // Accents would count as one letter here and as two in some banks.
    expect(code).toMatch(/^[\x20-\x7e]+$/);
  });
});
