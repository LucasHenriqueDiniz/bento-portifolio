import { describe, expect, it } from "vitest";
import css from "../index.css?raw";

const block = (selector: string) => css.match(new RegExp(`^${selector} \\{\\n([\\s\\S]*?)^\\}`, "m"))![1];
const colors = (selector: string) =>
  Object.fromEntries([...block(selector).matchAll(/--([\w-]+):\s*(#[0-9a-f]{6});/gi)].map(([, name, hex]) => [name, hex]));

const light = colors(":root");
const themes = { light, dark: { ...light, ...colors("\\.dark") } };

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
};

// The least WCAG AA takes for text of common size.
const AA = 4.5;

describe.each(Object.entries(themes))("text colors in the %s theme", (_, theme) => {
  const TEXTS = [
    "text-main",
    "text-sub",
    "text-faint",
    "text-placeholder",
    "accent-text",
    "status-completed",
    "status-progress",
    "status-experimental",
    "status-discontinued",
  ];

  it.each(TEXTS)("%s reads on the page, on a card and on a field", (text) => {
    for (const background of ["bg-canvas", "bg-panel", "bg-field"]) {
      expect(contrast(theme[text], theme[background]), background).toBeGreaterThanOrEqual(AA);
    }
  });

  it.each(["accent", "accent-hover"])("the text of a button reads on %s", (background) => {
    expect(contrast(theme["text-on-accent"], theme[background])).toBeGreaterThanOrEqual(AA);
  });
});
