import { expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import i18n from "@/i18n";
import { causes } from "@/constants/causes";
import DonateCausePage from "./donate-cause";

const open = (path: string) =>
  render(
    <HelmetProvider>
      <Router hook={memoryLocation({ path }).hook}>
        <DonateCausePage />
      </Router>
    </HelmetProvider>
  );

it.each(causes)("says what the money of $slug pays for, and leads to Ko-fi and Buy Me a Coffee", async ({ slug, pays }) => {
  await i18n.changeLanguage("pt");
  open(`/donate/${slug}`);

  expect(screen.getByText(pays.pt)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Ko-fi/ })).toHaveAttribute("href", expect.stringContaining("ko-fi.com"));
  expect(screen.getByRole("link", { name: /Buy Me a Coffee/ })).toHaveAttribute("href", expect.stringContaining("buymeacoffee.com"));
  expect(screen.getByRole("link", { name: /outros jeitos/ })).toHaveAttribute("href", "/donate");
});

it.each(causes)("says it of $slug in English too", async ({ slug, pays }) => {
  await i18n.changeLanguage("en");
  open(`/donate/${slug}`);

  expect(screen.getByText(pays.en)).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1, name: /^Help .+ stay alive$/ })).toBeInTheDocument();
});

it("has no page for a project that is not in the list", async () => {
  await i18n.changeLanguage("pt");
  open("/donate/nada");

  expect(screen.queryByRole("link", { name: /Ko-fi/ })).not.toBeInTheDocument();
});
