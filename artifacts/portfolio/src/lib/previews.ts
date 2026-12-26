import previews from "./previews.json";

// The pictures of link previews. LinkedIn, Discord and WhatsApp keep a picture by its address and do not ask for it again,
// so the address a page gives has a piece of the file's hash, and changes with the picture. scripts/previews.mjs writes
// previews.json from the files.
const PREVIEWS: Record<string, { hash: string; width: number; height: number }> = previews;

/** The address a page gives for its picture, and its size: with it, who shows the link can draw the picture large before having it. */
export function previewOf(file: string) {
  const { hash, width, height } = PREVIEWS[file] ?? { hash: "", width: 1200, height: 750 };
  return { address: hash ? file.replace(/(?=\.\w+$)/, `-${hash}`) : file, width, height };
}

/** The file behind such an address. One shared when the picture was another gets the picture of today. */
export function previewFile(address: string): string | undefined {
  const file = address.replace(/-[\da-f.]+(?=\.\w+$)/, "");
  return !Object.hasOwn(PREVIEWS, address) && Object.hasOwn(PREVIEWS, file) ? file : undefined;
}
