import { afterEach, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import { Router } from "wouter";
import { memoryLocation } from "wouter/memory-location";
import i18n from "@/i18n";
import { pixCode } from "@/components/donate/pix";
import { WORLDS } from "@/components/donate/worlds";
import { projects } from "@/constants";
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

const readFrom = (timeZone: string) =>
  vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function () {
    return { resolvedOptions: () => ({ timeZone }) } as Intl.DateTimeFormat;
  });

afterEach(() => void vi.restoreAllMocks());

it.each(causes)("says what the money of $slug pays for, and has every way to give on its counter", async ({ slug, pays }) => {
  await i18n.changeLanguage("pt");
  open(`/donate/${slug}`);

  expect(screen.getByText(pays.pt)).toBeInTheDocument();
  expect(screen.getByRole("img", { name: /QR code/ })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Buy Me a Coffee/ })).toHaveAttribute("href", expect.stringContaining("buymeacoffee.com"));
  expect(screen.getByRole("link", { name: /PayPal/ })).toHaveAttribute("href", expect.stringContaining("paypal.com/donate"));
});

it.each([
  ["heartopia", "heartopiaguide"],
  ["jikan", "jikanedge"],
])("leads from %s to its own Ko-fi page", (slug, page) => {
  open(`/donate/${slug}`);
  expect(screen.getByRole("link", { name: /Ko-fi/ })).toHaveAttribute("href", `https://ko-fi.com/${page}`);
});

it("does not lead to Ko-fi from a project that has no page there", () => {
  open("/donate/pingo");
  expect(screen.queryByRole("link", { name: /Ko-fi/ })).not.toBeInTheDocument();
});

it.each([
  ["heartopia", "Copiado! Cole no app"],
  ["jikan", "Copiado! Cole no app"],
  ["pingo", "Resposta certa! Obrigado!"],
  ["funsona", "Seu resultado: coração de ouro!"],
  ["gold-reckon", "Copiado! Cole no app"],
])("copies the Pix code of %s, with its name in it, and is glad", async (slug, says) => {
  await i18n.changeLanguage("pt");
  const writeText = vi.fn(() => Promise.resolve());
  vi.stubGlobal("navigator", Object.assign(Object.create(navigator), { clipboard: { writeText } }));
  open(`/donate/${slug}`);
  await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Copiar o código Pix" })));

  const { name } = projects.find(({ id }) => id === causes.find((cause) => cause.slug === slug)!.project)!;
  expect(writeText).toHaveBeenCalledWith(pixCode(name));
  expect(pixCode(name)).toContain(name);
  expect(screen.getByText(says)).toBeVisible();
  vi.unstubAllGlobals();
});

it.each([
  ["America/New_York", 0],
  ["America/Recife", 1],
])("in English, read from %s, has Pix %i time", async (timeZone, times) => {
  await i18n.changeLanguage("en");
  readFrom(timeZone);
  open("/donate/heartopia");

  expect(screen.queryAllByRole("button", { name: "Copy the Pix code" })).toHaveLength(times);
  expect(screen.getByRole("link", { name: /PayPal/ })).toBeInTheDocument();
});

it.each(causes)("says it of $slug in English too", async ({ slug, pays }) => {
  await i18n.changeLanguage("en");
  open(`/donate/${slug}`);

  expect(screen.getByText(pays.en)).toBeInTheDocument();
  expect(screen.getByRole("heading", { level: 1, name: /^Help .+ stay alive$/ })).toBeInTheDocument();
});

it("makes a world only for causes that exist, and gives the beach to the others", () => {
  expect(causes.map(({ slug }) => slug)).toEqual(expect.arrayContaining(Object.keys(WORLDS)));

  const { container } = open("/donate/small-web-apps");
  expect(container.querySelector(".beach-sand")).toBeInTheDocument();
  expect(container.querySelector("[data-world]")).not.toBeInTheDocument();
});

it("has no page for a project that is not in the list", async () => {
  await i18n.changeLanguage("pt");
  open("/donate/nada");

  expect(screen.queryByRole("link", { name: /Buy Me a Coffee/ })).not.toBeInTheDocument();
});
