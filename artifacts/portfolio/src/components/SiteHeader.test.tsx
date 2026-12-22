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

  // Phones get only this menu: the header's own language button is hidden there.
  it("switches the language from the mobile menu, and keeps the choice", async () => {
    render(<SiteHeader isDark onToggleTheme={vi.fn()} />);
    const menu = within(screen.getByRole("complementary"));

    fireEvent.click(menu.getByRole("button", { name: "Mudar para inglês (EN)" }));

    await waitFor(() => expect(menu.getByRole("link", { name: /Projects/ })).toBeInTheDocument());
    expect(menu.getByRole("button", { name: "Switch to Portuguese (PT)" })).toBeInTheDocument();
    expect(localStorage.getItem("i18nextLng")).toBe("en");
  });
});
