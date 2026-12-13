import { afterEach, describe, expect, it } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import i18n from "@/i18n";
import SEO from "./SEO";

const renderSeo = (props: Parameters<typeof SEO>[0] = {}) =>
  render(
    <HelmetProvider>
      <SEO {...props} />
    </HelmetProvider>
  );

afterEach(async () => {
  await i18n.changeLanguage("pt");
});

describe("SEO", () => {
  it("marks the page with the language the visitor reads it in", async () => {
    await i18n.changeLanguage("en");
    renderSeo({ title: "Projects" });

    await waitFor(() => expect(document.documentElement.lang).toBe("en"));
    expect(document.querySelector('meta[property="og:locale"]')).toHaveAttribute("content", "en_US");
  });

  it("stays Portuguese by default, and follows a language the page passes", async () => {
    await i18n.changeLanguage("pt");
    const { unmount } = renderSeo();
    await waitFor(() => expect(document.documentElement.lang).toBe("pt-BR"));
    unmount();

    renderSeo({ lang: "en" });
    await waitFor(() => expect(document.documentElement.lang).toBe("en"));
  });
});
