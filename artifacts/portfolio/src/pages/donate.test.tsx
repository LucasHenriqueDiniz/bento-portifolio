import { afterEach, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { useReducedMotion } from "framer-motion";
import { HelmetProvider } from "react-helmet-async";
import i18n from "@/i18n";
import DonatePage from "./donate";

vi.mock("framer-motion", async (original) => ({ ...(await original<typeof import("framer-motion")>()), useReducedMotion: vi.fn(() => false) }));
afterEach(() => void vi.useRealTimers());

it("opens with a percent sign in the project's name", () => {
  window.history.replaceState(null, "", "/donate?project=100%25%20Pingo");
  render(
    <HelmetProvider>
      <DonatePage />
    </HelmetProvider>
  );

  expect(screen.getByText("100% Pingo")).toBeInTheDocument();
});

it.each([
  [false, "Weeb Profile"],
  [true, "Heartopia Guide"],
])("with less motion asked for as %s, shows %s after some seconds", async (reduced, name) => {
  vi.mocked(useReducedMotion).mockReturnValue(reduced);
  vi.useFakeTimers();
  window.history.replaceState(null, "", "/donate");
  render(
    <HelmetProvider>
      <DonatePage />
    </HelmetProvider>
  );
  await act(() => vi.advanceTimersByTimeAsync(3000));

  expect(screen.getByRole("heading", { level: 1 }).querySelector(".sr-only")).toHaveTextContent(name);
});

it("has every way to give but Ko-fi, where each project has a page of its own", async () => {
  await i18n.changeLanguage("pt");
  window.history.replaceState(null, "", "/donate");
  render(
    <HelmetProvider>
      <DonatePage />
    </HelmetProvider>
  );

  expect(screen.getByRole("button", { name: "Copiar o código Pix" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /PayPal/ })).toHaveAttribute("href", expect.stringContaining("paypal.com/donate"));
  expect(screen.getByRole("link", { name: /Buy Me a Coffee/ })).toBeInTheDocument();
  expect(screen.queryByRole("link", { name: /Ko-fi/ })).not.toBeInTheDocument();
});
