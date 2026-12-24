import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import PhotoTable, { spread } from "./PhotoTable";
import { PHOTOS } from "./photos";

beforeEach(async () => {
  await i18n.changeLanguage("pt");
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});

const photo = (index: number) => screen.getByRole("button", { name: PHOTOS[index].caption.pt });
const inFront = () => screen.queryByRole("button", { pressed: true });

describe("PhotoTable", () => {
  it("has every photo, brings one at a time to the front and changes it with the arrows", () => {
    render(<PhotoTable lying={() => [{ x: 100, y: 100, rotate: 4, width: 160 }]} onShown={() => {}} onClosed={() => {}} />);
    PHOTOS.forEach((_, i) => expect(photo(i)).toBeInTheDocument());
    expect(inFront()).toBeNull();

    fireEvent.click(photo(2));
    expect(inFront()).toBe(photo(2));
    expect(photo(2)).toHaveFocus();

    fireEvent.keyDown(photo(2), { key: "ArrowRight" });
    expect(inFront()).toBe(photo(3));
    fireEvent.click(photo(3));
    expect(inFront()).toBeNull();
  });

  it("puts the photo back first, and only then closes", () => {
    vi.useFakeTimers();
    const onClosed = vi.fn();
    render(<PhotoTable lying={() => [{ x: 100, y: 100, rotate: 4, width: 160 }]} onShown={() => {}} onClosed={onClosed} />);
    fireEvent.click(photo(0));
    const dialog = screen.getByRole("dialog", { name: "Fotos" });

    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(inFront()).toBeNull();
    act(() => vi.advanceTimersByTime(1000));
    expect(onClosed).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Fechar as fotos" }));
    act(() => vi.advanceTimersByTime(1000));
    expect(onClosed).toHaveBeenCalledOnce();
    vi.useRealTimers();
  });
});

describe("spread", () => {
  it.each([
    [390, 844],
    [820, 1180],
    [1366, 768],
    [2560, 1440],
  ])("keeps every photo on a screen of %ix%i, with its middle not under another", (width, height) => {
    const spots = spread(width, height);

    expect(spots).toHaveLength(PHOTOS.length);
    spots.forEach((spot, i) => {
      expect(spot.x - spot.width / 2).toBeGreaterThanOrEqual(-1);
      expect(spot.x + spot.width / 2).toBeLessThanOrEqual(width + 1);
      expect(spot.y).toBeGreaterThan(0);
      expect(spot.y).toBeLessThan(height);
      spots.slice(i + 1).forEach((other) => expect(Math.hypot(spot.x - other.x, spot.y - other.y)).toBeGreaterThan(Math.min(spot.width, other.width) / 2));
    });
  });
});
