import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import i18n from "@/i18n";
import { ErrorBoundary } from "./ErrorBoundary";

const Broken = ({ message }: { message: string }): never => {
  throw new Error(message);
};

// Waits for the check that comes before a reload.
const show = async (message: string) => {
  const view = render(
    <HelmetProvider>
      <ErrorBoundary>
        <Broken message={message} />
      </ErrorBoundary>
    </HelmetProvider>
  );
  await act(async () => {});
  return view;
};

const reload = vi.fn();
const siteAnswers = vi.fn();

beforeEach(async () => {
  sessionStorage.clear();
  localStorage.clear();
  reload.mockReset();
  siteAnswers.mockReset().mockResolvedValue(new Response());
  vi.spyOn(console, "error").mockImplementation(() => {}); // React logs every caught error.
  vi.stubGlobal("fetch", siteAnswers);
  vi.stubGlobal("location", { ...window.location, pathname: "/projects", reload });
  await i18n.changeLanguage("pt");
});

describe("ErrorBoundary", () => {
  it("shows a way out when a part of the page breaks", async () => {
    await show("boom");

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
  ])("reloads once when a page's file is gone, then shows the message (%s)", async (message) => {
    const first = await show(message);
    expect(reload).toHaveBeenCalledOnce();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    first.unmount();

    await show(message);
    expect(reload).toHaveBeenCalledOnce();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("does not reload when the site is out of reach", async () => {
    siteAnswers.mockRejectedValue(new TypeError("Failed to fetch"));
    await show("Importing a module script failed.");

    expect(reload).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("keeps the visitor's theme when the page never mounted", async () => {
    document.documentElement.classList.remove("dark");
    localStorage.setItem("portfolio-theme", "dark");
    await show("boom");

    expect(document.documentElement).toHaveClass("dark");
  });
});
