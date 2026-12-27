import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import i18n from "@/i18n";
import { Film } from "./Film";

let see: (isIntersecting: boolean) => void;
const play = vi.fn(() => Promise.resolve());
const pause = vi.fn();
const reduced = vi.hoisted(() => ({ current: false }));
vi.mock("framer-motion", async (importOriginal) => ({ ...(await importOriginal<object>()), useReducedMotion: () => reduced.current }));

beforeEach(async () => {
  await i18n.changeLanguage("pt");
  vi.stubGlobal("IntersectionObserver", class {
    constructor(tell: (entries: { isIntersecting: boolean }[]) => void) {
      see = (isIntersecting) => act(() => tell([{ isIntersecting }]));
    }
    observe() {}
    disconnect() {}
  });
  // The film comes whole, and plays from what came.
  vi.stubGlobal("fetch", async (address: string) => ({ ok: true, blob: async () => address }));
  URL.createObjectURL = (film) => `blob:${film}`;
  URL.revokeObjectURL = () => {};
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(play);
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(pause);
});
afterEach(() => {
  reduced.current = false;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  play.mockClear();
  pause.mockClear();
});

const street = { still: "topo", film: "topo" };

it("asks for the film only when it comes into sight, and stops it out of sight", async () => {
  const { container } = render(<Film take={street} />);
  expect(container.querySelector("video")).toBeNull();

  see(true);
  await waitFor(() => expect(container.querySelector("video")).toHaveAttribute("src", "blob:/games/voxel-zombie/topo.mp4"));
  await waitFor(() => expect(play).toHaveBeenCalled());

  see(false);
  expect(pause).toHaveBeenCalled();
});

it("stops and goes on by its button", async () => {
  render(<Film take={street} />);
  see(true);

  fireEvent.click(await screen.findByRole("button", { name: "Parar o vídeo" }));
  expect(pause).toHaveBeenCalled();
  expect(screen.getByRole("button", { name: "Continuar o vídeo" })).toBeInTheDocument();
});

it("waits for the mouse when the card says so", async () => {
  const { container, rerender } = render(<Film take={street} isOn={false} />);
  see(true);
  expect(container.querySelector("video")).toBeNull();

  rerender(<Film take={street} isOn />);
  await waitFor(() => expect(container.querySelector("video")).not.toBeNull());
  expect(screen.queryByRole("button")).toBeNull();
});

it("keeps the picture for who wants less motion", () => {
  reduced.current = true;
  const { container } = render(<Film take={street} alt="Uma rua" />);

  expect(screen.getByRole("img", { name: "Uma rua" })).toBeInTheDocument();
  expect(container.querySelector("video")).toBeNull();
});

it("keeps the picture when the film does not come", async () => {
  const asked = vi.fn(async () => ({ ok: false }));
  vi.stubGlobal("fetch", asked);
  const { container } = render(<Film take={street} />);
  see(true);

  await waitFor(() => expect(asked).toHaveBeenCalled());
  expect(container.querySelector("video")).toBeNull();
  expect(container.querySelector("img")).toBeInTheDocument();
});
