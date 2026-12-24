import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { CAROUSEL_SLIDE_MS, useCarousel } from "./useCarousel";

function Harness({ paused }: { paused: boolean }) {
  return <output>{useCarousel(3, paused).index}</output>;
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const slide = () => screen.getByRole("status").textContent;

describe("carousel", () => {
  it("advances a slide per turn and wraps around", () => {
    render(<Harness paused={false} />);

    act(() => vi.advanceTimersByTime(CAROUSEL_SLIDE_MS));
    expect(slide()).toBe("1");
    act(() => vi.advanceTimersByTime(CAROUSEL_SLIDE_MS));
    act(() => vi.advanceTimersByTime(CAROUSEL_SLIDE_MS));
    expect(slide()).toBe("0");
  });

  it("does not advance while paused, and finishes the same turn after resuming", () => {
    const { rerender } = render(<Harness paused={false} />);
    act(() => vi.advanceTimersByTime(4000));

    rerender(<Harness paused />);
    act(() => vi.advanceTimersByTime(60000));
    expect(slide()).toBe("0");

    rerender(<Harness paused={false} />);
    act(() => vi.advanceTimersByTime(1999));
    expect(slide()).toBe("0");
    act(() => vi.advanceTimersByTime(1));
    expect(slide()).toBe("1");
  });
});
