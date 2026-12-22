import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/** Opens the site as a browser with these languages would, with what an earlier visit saved. */
const openSite = async (languages: string[], saved?: string) => {
  localStorage.clear();
  if (saved) localStorage.setItem("i18nextLng", saved);
  vi.spyOn(navigator, "languages", "get").mockReturnValue(languages);
  vi.spyOn(navigator, "language", "get").mockReturnValue(languages[0]);
  vi.resetModules();
  return (await import("./index")).default;
};

beforeEach(() => {
  document.documentElement.lang = "pt-BR"; // as in index.html
});

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe("site language", () => {
  it.each([
    [["de-DE", "de"], "en"],
    [["es-ES", "es"], "en"],
    [["en-US", "en"], "en"],
    [["pt-PT", "pt"], "pt"],
    [["pt-BR"], "pt"],
    [["pt-BR", "en-US", "en"], "pt"],
    [["de-DE", "pt-BR"], "pt"],
  ])("a browser in %j opens in %s", async (languages, expected) => {
    const i18n = await openSite(languages);

    expect(i18n.language).toBe(expected);
    expect(i18n.t("common:nav.contact")).toBe(expected === "pt" ? "Contato" : "Contact");
  });

  it("moves an earlier visitor off a saved language the site does not have", async () => {
    expect((await openSite(["de-DE", "de"], "de-DE")).language).toBe("en");
    expect(localStorage.getItem("i18nextLng")).toBe("en");
  });

  it.each([
    ["pt-BR", "pt"],
    ["en-US", "en"],
    ["pt", "pt"],
  ])("keeps the saved language %s over the browser's", async (saved, expected) => {
    const browser = expected === "pt" ? ["en-US", "en"] : ["pt-BR", "pt"];

    expect((await openSite(browser, saved)).language).toBe(expected);
  });
});
