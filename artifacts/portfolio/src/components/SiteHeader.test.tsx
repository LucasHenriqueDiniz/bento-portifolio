import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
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
});
