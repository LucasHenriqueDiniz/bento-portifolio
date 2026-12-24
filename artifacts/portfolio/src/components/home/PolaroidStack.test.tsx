import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { PolaroidStack } from "./PolaroidStack";

beforeEach(async () => {
  await i18n.changeLanguage("pt");
  // jsdom has no modal dialogs, and no matrices.
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  globalThis.DOMMatrixReadOnly = class {
    a = 1;
    b = 0;
  } as unknown as typeof DOMMatrixReadOnly;
});

const pile = () => screen.getByRole("button", { name: /Abrir as 8 fotos/ });
const press = (pointerType: string) => {
  fireEvent.pointerDown(pile(), { pointerType });
  fireEvent.click(pile(), { detail: 1 });
};

describe("PolaroidStack", () => {
  it("opens the photos to the sides with the first touch and over the page with the second", async () => {
    render(<PolaroidStack />);
    press("touch");
    expect(pile()).toHaveAttribute("data-fan");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    press("touch");
    expect(await screen.findByRole("dialog", { name: "Fotos" })).toBeInTheDocument();
  });

  it("goes back to a pile when anything else is touched", () => {
    render(<PolaroidStack />);
    press("touch");
    fireEvent.pointerDown(document.body);
    expect(pile()).not.toHaveAttribute("data-fan");
  });

  it.each([
    ["the mouse", () => press("mouse")],
    ["the keyboard", () => fireEvent.click(pile(), { detail: 0 })],
  ])("opens them all at once with %s", async (_, open) => {
    render(<PolaroidStack />);
    open();
    expect(await screen.findByRole("dialog", { name: "Fotos" })).toBeInTheDocument();
  });
});
