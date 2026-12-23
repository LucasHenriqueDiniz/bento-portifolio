import { afterEach, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import App from "./App";
import { projects } from "./constants";
import { preloadPage } from "./routes";

vi.mock("@/hooks/usePortfolioQueries", async (importOriginal) =>
  Object.fromEntries(Object.keys(await importOriginal<object>()).map((name) => [name, () => ({})]))
);

afterEach(() => window.history.replaceState(null, "", "/"));

// Otherwise the loading page would replace the content that came in the server's HTML.
it.each(["/projects", `/projects/${projects[0].id}`, "/Projects/", "/nao-existe"])("a preloaded page renders at once at %s", async (address) => {
  window.history.replaceState(null, "", address);
  await preloadPage(address);

  render(<App fromServer />);

  expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
});
