import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import i18n from "@/i18n";
import CountUp from "./CountUp";

beforeEach(async () => {
  await i18n.changeLanguage("pt");
  // The shared mock never reports anything as visible, and the count starts when it is.
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private report: (entries: object[]) => void) {}
      observe(target: Element) {
        this.report([{ target, isIntersecting: true }]);
      }
      unobserve() {}
      disconnect() {}
    }
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("groups the thousands as the current language does, and keeps the number when it changes", async () => {
  render(<CountUp to={7349} duration={0.1} />);
  await waitFor(() => expect(screen.getByText("7.349")).toBeInTheDocument(), { timeout: 4000 });

  await act(() => i18n.changeLanguage("en"));

  expect(screen.getByText("7,349")).toBeInTheDocument();
});
