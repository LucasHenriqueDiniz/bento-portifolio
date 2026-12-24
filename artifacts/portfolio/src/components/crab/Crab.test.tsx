import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Crab } from "./Crab";

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

const drawn = (container: HTMLElement) => container.querySelector("svg")!;

it("jumps when touched, and goes back to what it was doing", () => {
  const { container } = render(<Crab alive mood="lost" />);

  fireEvent.click(drawn(container));
  expect(drawn(container)).toHaveAttribute("data-mood", "happy");
  act(() => void vi.advanceTimersByTime(2000));
  expect(drawn(container)).toHaveAttribute("data-mood", "lost");
});

it("turns its eyes to the pointer", () => {
  const { container } = render(<Crab alive />);

  fireEvent.pointerMove(window, { clientX: 400, clientY: 0 });
  act(() => void vi.advanceTimersByTime(50));
  expect(Number(drawn(container).style.getPropertyValue("--look-x"))).toBeGreaterThan(0.9);
});

it("is only a drawing when it is not alive", () => {
  const { container } = render(<Crab />);

  fireEvent.click(drawn(container));
  fireEvent.pointerMove(window, { clientX: 400, clientY: 0 });
  act(() => void vi.advanceTimersByTime(50));
  expect(drawn(container)).toHaveAttribute("data-mood", "calm");
  expect(drawn(container).style.getPropertyValue("--look-x")).toBe("");
  expect(drawn(container)).toHaveAttribute("aria-hidden", "true");
});
