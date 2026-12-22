import { beforeEach, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { LoadingPage } from "./LoadingPage";

beforeEach(() => {
  document.head.innerHTML = "";
});

it("keeps the title the server sent", () => {
  document.head.innerHTML = "<title data-default-seo>Heartopia Guide — Lucas Diniz</title>";
  render(<LoadingPage />);

  expect(document.title).toBe("Heartopia Guide — Lucas Diniz");
});

it("gives the tab a title when the page being left took its own", () => {
  render(<LoadingPage />);

  expect(document.title).toBe("Lucas Diniz");
});
