import { expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import "@/i18n";
import DonatePage from "./donate";

it("opens with a percent sign in the project's name", () => {
  window.history.replaceState(null, "", "/donate?project=100%25%20Pingo");
  render(
    <HelmetProvider>
      <DonatePage />
    </HelmetProvider>
  );

  expect(screen.getByText("100% Pingo")).toBeInTheDocument();
});
