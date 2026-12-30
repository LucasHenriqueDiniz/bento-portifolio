/** The key that receives, public since the first donate page. */
export const PIX_KEY = "lucas.diniz.hdo@gmail.com";

/** One field of the code: its number, how long it is in two digits, and what is in it. */
const field = (id: string, value: string) => id + String(value.length).padStart(2, "0") + value;

/** CRC-16/CCITT-FALSE: the four letters that close the code, for the bank to know that none of it is missing. */
export function checksum(text: string): string {
  let sum = 0xffff;
  for (const letter of text) {
    sum ^= letter.charCodeAt(0) << 8;
    for (let bit = 0; bit < 8; bit++) sum = ((sum << 1) ^ (sum & 0x8000 ? 0x1021 : 0)) & 0xffff;
  }
  return sum.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * The code a Brazilian bank reads from the QR or takes pasted, in the format of the Central Bank's manual for Pix. It
 * says who receives and what for, and leaves the amount for whoever pays to write. The id of the payment is the `***`
 * of the manual for "none": there are banks that refuse any other from outside of them.
 */
export function pixCode(what: string): string {
  const code = [
    field("00", "01"),
    field("26", field("00", "br.gov.bcb.pix") + field("01", PIX_KEY) + field("02", what)),
    field("52", "0000"),
    field("53", "986"),
    field("58", "BR"),
    field("59", "Lucas Diniz"),
    field("60", "BRASIL"),
    field("62", field("05", "***")),
  ].join("");
  return `${code}6304${checksum(`${code}6304`)}`;
}
