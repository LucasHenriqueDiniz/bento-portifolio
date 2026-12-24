import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useLocation } from "wouter";
import { useStartAtTop } from "./useStartAtTop";

const scrollTo = vi.fn();

const visit = () =>
  renderHook(() => {
    const [location, go] = useLocation();
    useStartAtTop(location);
    return go;
  });

beforeEach(() => {
  window.history.replaceState(null, "", "/projects");
  vi.stubGlobal("scrollTo", scrollTo);
  scrollTo.mockClear();
});
afterEach(() => vi.unstubAllGlobals());

it("starts a page opened by a link at its top, and leaves alone the one the visit began with", () => {
  const { result } = visit();
  expect(scrollTo).not.toHaveBeenCalled();

  act(() => result.current("/projects/clearcut"));
  expect(scrollTo).toHaveBeenCalledExactlyOnceWith({ top: 0, behavior: "instant" });
});

it("leaves an address with a place in it for the page to find", () => {
  const { result } = visit();
  act(() => result.current("/projects/clearcut"));
  scrollTo.mockClear();

  act(() => result.current("/projects#clearcut"));
  expect(scrollTo).not.toHaveBeenCalled();
});

it("leaves the scroll to the browser when going back, and only then", () => {
  const { result } = visit();
  act(() => result.current("/projects/clearcut"));
  scrollTo.mockClear();

  act(() => {
    window.history.replaceState(null, "", "/projects");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  expect(scrollTo).not.toHaveBeenCalled();

  act(() => result.current("/resume"));
  expect(scrollTo).toHaveBeenCalledTimes(1);
});
