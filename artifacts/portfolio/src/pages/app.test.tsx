import fs from "node:fs";
import path from "node:path";
import { beforeEach, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import i18n from "@/i18n";
import { apps } from "@/constants/apps";
import AppPage from "./app";

const [app] = apps;
const inPublic = (address: string) => path.resolve(__dirname, `../../public${address}`);

beforeEach(async () => {
  await i18n.changeLanguage("pt");
  render(
    <HelmetProvider>
      <Router hook={memoryLocation({ path: `/apps/${app.slug}` }).hook}>
        <AppPage />
      </Router>
    </HelmetProvider>
  );
});

it("leads to the store, to the privacy policy and to help", () => {
  expect(screen.getByRole("link", { name: "Baixar na Google Play" })).toHaveAttribute("href", expect.stringContaining("play.google.com"));
  expect(screen.getByRole("link", { name: "Política de privacidade inteira" })).toHaveAttribute("href", app.privacy);
  expect(screen.getByRole("link", { name: "Escrever para o desenvolvedor" })).toHaveAttribute("href", expect.stringMatching(/^mailto:/));
  expect(fs.existsSync(inPublic(`${app.privacy}.html`))).toBe(true);
});

it("has the pictures of the store in both languages", () => {
  const pictures = ["pt", "en"].flatMap((lang) => app.shots.map((_, i) => `/apps/${app.slug}/${lang}-${i + 1}.webp`));
  expect(pictures.filter((picture) => !fs.existsSync(inPublic(picture)))).toEqual([]);
});

it("says whether the piece is the missing one, and lets another be tried", () => {
  fireEvent.click(screen.getByRole("button", { name: "Quadrado, vazio" }));
  expect(screen.getByRole("status")).toHaveTextContent("Ainda não");
  fireEvent.click(screen.getByRole("button", { name: "Triângulo, vazio" }));
  expect(screen.getByRole("status")).toHaveTextContent("Isso!");
});

it("says what the mode that was picked gives", () => {
  fireEvent.click(screen.getByRole("button", { name: /90/ }));
  expect(screen.getByText(app.modes[2].gives.pt)).toBeInTheDocument();
});
