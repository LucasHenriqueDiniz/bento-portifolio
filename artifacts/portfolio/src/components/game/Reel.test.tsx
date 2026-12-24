import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { Reel } from "./Reel";

vi.mock("framer-motion", async (importOriginal) => ({ ...(await importOriginal<object>()), useInView: () => true, useReducedMotion: () => false }));

beforeEach(async () => {
  await i18n.changeLanguage("pt");
  vi.stubGlobal("IntersectionObserver", class {
    constructor(private tell: (entries: { isIntersecting: boolean }[]) => void) {}
    observe() {
      this.tell([{ isIntersecting: true }]);
    }
    disconnect() {}
  });
  vi.stubGlobal("fetch", async (address: string) => ({ ok: true, blob: async () => address }));
  URL.createObjectURL = (film) => `blob:${film}`;
  URL.revokeObjectURL = () => {};
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const films = [{ still: "um", film: "um" }, { still: "dois", film: "dois" }];
const on = (container: HTMLElement) => container.querySelector(".reel-take[data-on] img")!.getAttribute("src");

it("passes the turn when the film ends, with the next one already there", async () => {
  const { container } = render(<Reel takes={films} />);
  await waitFor(() => expect(container.querySelectorAll("video")).toHaveLength(1));

  fireEvent.playing(container.querySelector("video")!);
  await waitFor(() => expect(container.querySelectorAll("video")).toHaveLength(2));
  expect(on(container)).toContain("um.webp");

  fireEvent.ended(container.querySelector("video")!);
  expect(on(container)).toContain("dois.webp");
});

it("passes the turn of a picture after its time, unless it is stopped", () => {
  vi.useFakeTimers();
  const { container } = render(<Reel takes={[{ still: "um" }, { still: "dois" }]} />);

  act(() => void vi.advanceTimersByTime(7000));
  expect(on(container)).toContain("dois.webp");

  fireEvent.click(screen.getByRole("button", { name: "Parar o vídeo" }));
  act(() => void vi.advanceTimersByTime(20000));
  expect(on(container)).toContain("dois.webp");
});
