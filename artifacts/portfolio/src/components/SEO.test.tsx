import { act } from "react";
import { beforeEach, describe, expect, it } from "vitest";
import { render, waitFor } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import i18n from "@/i18n";
import SEO from "./SEO";

const renderSeo = (props: { lang?: string } = {}) =>
  render(
    <HelmetProvider>
      <SEO title="Projetos" {...props} />
    </HelmetProvider>,
  );

beforeEach(async () => {
  await i18n.changeLanguage("pt");
  document.documentElement.lang = "";
});

describe("SEO", () => {
  it("sets <html lang> to the language the text is shown in", async () => {
    await i18n.changeLanguage("en-US");
    renderSeo();
    await waitFor(() => expect(document.documentElement.lang).toBe("en"));

    await act(() => i18n.changeLanguage("pt"));
    await waitFor(() => expect(document.documentElement.lang).toBe("pt-BR"));
  });

  it("keeps a lang the page passes", async () => {
    await i18n.changeLanguage("en");
    renderSeo({ lang: "pt-BR" });

    await waitFor(() => expect(document.documentElement.lang).toBe("pt-BR"));
  });
});
