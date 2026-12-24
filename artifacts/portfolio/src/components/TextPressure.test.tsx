import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";
import TextPressure from "./TextPressure";

const fontLinks = () => [...document.head.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map((l) => l.href);

afterEach(() => {
  document.head.querySelectorAll('link[rel="stylesheet"]').forEach((l) => l.remove());
});

describe("TextPressure", () => {
  it("loads Roboto Flex from Google Fonts by default, not the dead Cloudinary file", () => {
    const { container } = render(<TextPressure text="Arte" />);

    expect(fontLinks()).toEqual([
      "https://fonts.googleapis.com/css2?family=Roboto+Flex:wdth,wght@25..151,100..1000&display=swap",
    ]);
    expect(container.querySelector("style")!.textContent).not.toContain("@font-face");
    expect(container.querySelector("style")!.textContent).not.toContain("cloudinary");
    expect(container.querySelector("h1")!.style.fontFamily).toBe('"Roboto Flex", sans-serif');
  });

  it("adds the stylesheet once for several titles", () => {
    render(<TextPressure text="Um" />);
    render(<TextPressure text="Dois" />);

    expect(fontLinks()).toHaveLength(1);
  });

  it("still declares a font file through @font-face when given one", () => {
    const { container } = render(<TextPressure text="Arte" fontFamily="Mine" fontUrl="/fonts/mine.woff2" />);

    expect(fontLinks()).toEqual([]);
    expect(container.querySelector("style")!.textContent).toContain("src: url('/fonts/mine.woff2')");
  });
});

// jsdom lays nothing out: here a letter is `letterWidth` times as wide as the title's font size.
describe("TextPressure, fitting the title to its box", () => {
  const text = "ARTES";
  let boxWidth: number;
  let letterWidth: number;
  let fonts: EventTarget;
  let resized: () => void;

  const fontSize = () => parseFloat(document.querySelector("h1")!.style.fontSize);
  const textWidth = () => text.length * letterWidth * fontSize();

  beforeEach(() => {
    boxWidth = 400;
    letterWidth = 0.8;
    fonts = new EventTarget();
    Object.defineProperty(document, "fonts", { configurable: true, value: fonts });
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe() {}
        disconnect() {}
      }
    );
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => setTimeout(() => callback(0), 0));
    vi.stubGlobal("cancelAnimationFrame", (id: ReturnType<typeof setTimeout>) => clearTimeout(id));
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => boxWidth);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      const size = this.tagName === "SPAN" ? letterWidth * fontSize() : boxWidth;
      return new DOMRect(0, 0, size, fontSize());
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document, "fonts");
  });

  const expectToFit = () => {
    expect(textWidth()).toBeLessThanOrEqual(boxWidth);
    expect(textWidth()).toBeGreaterThan(boxWidth * 0.98);
  };

  it("reduces letters wider than half their height until the last one fits", () => {
    render(<TextPressure text={text} minFontSize={24} />);

    expectToFit();
  });

  it("goes below the minimum size rather than cut the title", () => {
    boxWidth = 80;
    render(<TextPressure text={text} minFontSize={36} />);

    expectToFit();
  });

  it("measures again when the font arrives", () => {
    render(<TextPressure text={text} />);
    letterWidth = 1.1;
    act(() => void fonts.dispatchEvent(new Event("loadingdone")));

    expectToFit();
  });

  it("measures again when the box changes width", async () => {
    render(<TextPressure text={text} />);
    boxWidth = 250;
    resized();

    await vi.waitFor(expectToFit);
  });
});
