import { beforeEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import i18n from "@/i18n";
import { ContactLinks } from "@/constants";
import ContactPage from "./contact";

beforeEach(async () => {
  await i18n.changeLanguage("pt");
  render(
    <HelmetProvider>
      <ContactPage />
    </HelmetProvider>
  );
});

const openEmail = () => screen.getByRole("link", { name: "Abrir no meu email" });

it("opens the visitor's email with what they wrote", () => {
  expect(openEmail()).toHaveAttribute("href", `mailto:${ContactLinks.email}?subject=Oi%2C%20Lucas`);

  fireEvent.change(screen.getByRole("textbox", { name: "Sua mensagem" }), { target: { value: "Oi & tudo bem?\nTenho uma ideia" } });

  const { searchParams } = new URL(openEmail().getAttribute("href")!);
  expect(searchParams.get("body")).toBe("Oi & tudo bem?\nTenho uma ideia");
});

it("says what to do when no email app opens", () => {
  expect(screen.queryByText(/Não abriu nada/)).toBeNull();
  fireEvent.click(openEmail());
  expect(screen.getByText(/Não abriu nada/)).toBeInTheDocument();
});

it("copies the address, and says so only when it did", async () => {
  const writeText = vi.fn().mockRejectedValueOnce(new Error("denied")).mockResolvedValueOnce(undefined);
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
  const copy = screen.getByRole("button", { name: "Copiar o email" });

  fireEvent.click(copy);
  await vi.waitFor(() => expect(writeText).toHaveBeenCalledOnce());
  expect(screen.queryByText("Email copiado")).toBeNull();

  fireEvent.click(copy);
  expect(await screen.findByText("Email copiado")).toBeInTheDocument();
  expect(writeText).toHaveBeenLastCalledWith(ContactLinks.email);
  vi.unstubAllGlobals();
});
