import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import i18n from "@/i18n";
import SiteHeader from "./SiteHeader";

beforeEach(async () => {
  await i18n.changeLanguage("pt");
});

describe("SiteHeader", () => {
  it("names the theme button after the theme it switches to", () => {
    const onToggleTheme = vi.fn();
    const { rerender } = render(<SiteHeader isDark onToggleTheme={onToggleTheme} />);

    fireEvent.click(screen.getByRole("button", { name: "Mudar para o tema claro" }));
    expect(onToggleTheme).toHaveBeenCalledOnce();

    rerender(<SiteHeader isDark={false} onToggleTheme={onToggleTheme} />);
    expect(screen.getByRole("button", { name: "Mudar para o tema escuro" })).toBeInTheDocument();
  });

  it("leaves the donations out of the menu", () => {
    const { container } = render(<SiteHeader isDark onToggleTheme={vi.fn()} />);
    expect(container.ownerDocument.querySelector('a[href="/projects"]')).not.toBeNull();
    expect(container.ownerDocument.querySelector('a[href="/donate"]')).toBeNull();
  });

  // Phones get only this menu: the header's own language button is hidden there.
  it("switches the language from the mobile menu, and keeps the choice", async () => {
    render(<SiteHeader isDark onToggleTheme={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    const menu = within(screen.getByRole("complementary"));

    fireEvent.click(menu.getByRole("button", { name: "Mudar para inglês (EN)" }));

    await waitFor(() => expect(menu.getByRole("link", { name: "Go to Projects" })).toBeInTheDocument());
    expect(menu.getByRole("button", { name: "Switch to Portuguese (PT)" })).toBeInTheDocument();
    expect(localStorage.getItem("i18nextLng")).toBe("en");
  });

  it("keeps the closed mobile menu out of reach of the keyboard and of screen readers", () => {
    const { container } = render(<SiteHeader isDark onToggleTheme={vi.fn()} />);
    const panel = container.ownerDocument.querySelector("aside")!;

    expect(panel).toHaveAttribute("inert");
    fireEvent.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(panel).not.toHaveAttribute("inert");
  });

  it.each([
    ["pt", { open: "Abrir menu", close: "Fechar menu", closeText: "Fechar", overlay: "Fechar menu pelo fundo", link: "Ir para Projetos", theme: "Tema claro", socials: "Redes sociais" }],
    ["en", { open: "Open menu", close: "Close menu", closeText: "Close", overlay: "Close menu overlay", link: "Go to Projects", theme: "Light theme", socials: "Socials" }],
  ])("writes and names the mobile menu in %s", async (lang, text) => {
    await i18n.changeLanguage(lang);
    render(<SiteHeader isDark onToggleTheme={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: text.open }));

    expect(screen.getByRole("button", { name: text.close })).toHaveTextContent(text.closeText);
    expect(screen.getByRole("button", { name: text.overlay })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: text.link })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: text.theme })).toBeInTheDocument();
    expect(screen.getByText(text.socials)).toBeInTheDocument();
  });
});
