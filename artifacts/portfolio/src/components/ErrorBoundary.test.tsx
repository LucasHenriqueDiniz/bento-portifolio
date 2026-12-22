import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import * as staleChunk from "@/lib/staleChunk";
import { ErrorBoundary } from "./ErrorBoundary";

const Broken = ({ message }: { message: string }): never => {
  throw new Error(message);
};

const show = (message: string) =>
  render(
    <ErrorBoundary>
      <Broken message={message} />
    </ErrorBoundary>
  );

let reload: ReturnType<typeof vi.spyOn>;

beforeEach(async () => {
  sessionStorage.clear();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {}); // React logs every caught error.
  reload = vi.spyOn(staleChunk, "reloadPage").mockImplementation(() => {});
  await i18n.changeLanguage("pt");
});

describe("ErrorBoundary", () => {
  it("shows a way out when a part of the page breaks", () => {
    show("boom");

    expect(screen.getByRole("alert")).toHaveTextContent("Algo quebrou por aqui");
    expect(screen.getByRole("button", { name: "Recarregar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir para o início" })).toHaveAttribute("href", "/");
    expect(reload).not.toHaveBeenCalled();
  });

  it.each([
    "Failed to fetch dynamically imported module: https://lucashdo.com/assets/projects-abc.js",
    "error loading dynamically imported module: https://lucashdo.com/assets/projects-abc.js",
    "Importing a module script failed.",
    "Unable to preload CSS for /assets/projects-abc.css",
  ])("reloads once when a page's file is gone, then shows the message (%s)", (message) => {
    const first = show(message);
    expect(reload).toHaveBeenCalledOnce();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    first.unmount();

    show(message);
    expect(reload).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("keeps the visitor's theme when the page never mounted", () => {
    document.documentElement.classList.remove("dark");
    localStorage.setItem("portfolio-theme", "dark");
    show("boom");

    expect(document.documentElement).toHaveClass("dark");
  });

  it("does not reload while offline", () => {
    vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
    show("Importing a module script failed.");

    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });
});
