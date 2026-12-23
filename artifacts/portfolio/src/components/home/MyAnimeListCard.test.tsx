import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import i18n from "@/i18n";
import { getMalDetails, type MalDetail } from "@/lib/apiClient";
import { MyAnimeListCard } from "./MyAnimeListCard";

vi.mock("@/lib/apiClient", () => ({ getMalDetails: vi.fn() }));

const favorite = (malId: number, title: string) => ({
  malId,
  title,
  year: 2000 + malId,
  imageUrl: `https://img.test/${malId}.jpg`,
  url: `https://myanimelist.net/${malId}`,
});
// Ten of each: the first five are the front of the covers and the other five their backs.
const animeFavorites = Array.from({ length: 10 }, (_, i) => favorite(i + 1, `Anime ${i + 1}`));
const mangaFavorites = Array.from({ length: 10 }, (_, i) => favorite(i + 11, `Manga ${i + 11}`));

const detailsOf = (ids: number[]): Record<number, MalDetail> =>
  Object.fromEntries(
    ids.map((id) => [id, { score: id / 10, synopsis: `Synopsis ${id}`, type: "TV", episodes: 100 + id, chapters: null }])
  );

const renderCard = () =>
  render(<MyAnimeListCard data={{ animeFavorites, mangaFavorites }} isLoading={false} isDark />);
/** The cover in the first row: the second one, for a taller card, has the same titles. */
const coverOf = (title: string) => screen.getAllByAltText(title)[0];
const RETRY = "Tentar carregar os detalhes de novo";
const tooltip = () => document.querySelector<HTMLElement>(".fixed");

beforeEach(async () => {
  vi.mocked(getMalDetails).mockReset();
  vi.mocked(getMalDetails).mockImplementation(async (_type, ids) => detailsOf(ids));
  await i18n.changeLanguage("pt");
});

describe("MyAnimeListCard", () => {
  it.each([
    ["anime", "Anime 1", 1, "Anime 6", 6],
    ["manga", "Manga 11", 11, "Manga 16", 16],
  ])("keeps the %s tooltip on one title when the cover turns", async (type, front, frontId, back, backId) => {
    renderCard();
    // The details of the manga are asked for a second later.
    await waitFor(() => expect(getMalDetails).toHaveBeenCalledWith(type, expect.anything()), { timeout: 3000 });
    const cover = coverOf(front);

    fireEvent.mouseEnter(cover.closest(".group")!.parentElement!);
    await waitFor(() => expect(tooltip()).toHaveTextContent(`Synopsis ${frontId}`));
    expect(tooltip()).toHaveTextContent(`${front}${2000 + frontId} · TV · ${100 + frontId} eps`);

    fireEvent.click(cover);
    expect(tooltip()).toHaveTextContent(`${back}${2000 + backId} · TV · ${100 + backId} eps`);
    expect(tooltip()).toHaveTextContent(`Synopsis ${backId}`);
    expect(tooltip()).not.toHaveTextContent(`Synopsis ${frontId}`);
  });

  it("asks again for the title on show when its details did not load, also when the cover turns under the pointer", async () => {
    vi.mocked(getMalDetails).mockRejectedValueOnce(new Error("offline"));
    renderCard();
    await screen.findByTitle(RETRY);
    const cover = coverOf("Anime 2");

    fireEvent.mouseEnter(cover.closest(".group")!);
    await waitFor(() => expect(getMalDetails).toHaveBeenLastCalledWith("anime", [2]));
    fireEvent.click(cover);
    await waitFor(() => expect(getMalDetails).toHaveBeenLastCalledWith("anime", [7]));
  });

  it("offers another try for the titles the answer left out, and only for those", async () => {
    vi.mocked(getMalDetails).mockImplementationOnce(async (_type, ids) => detailsOf(ids.filter((id) => id !== 3 && id !== 9)));
    renderCard();

    fireEvent.click(await screen.findByTitle(RETRY));

    expect(getMalDetails).toHaveBeenLastCalledWith("anime", [3, 9]);
    await waitFor(() => expect(screen.queryByTitle(RETRY)).not.toBeInTheDocument());
  });

  it("does not offer another try for a title that is not a favorite anymore", async () => {
    vi.mocked(getMalDetails).mockImplementation(async (_type, ids) => detailsOf(ids.filter((id) => id !== 3)));
    const { rerender } = renderCard();
    await screen.findByTitle(RETRY);

    rerender(<MyAnimeListCard data={{ animeFavorites: animeFavorites.filter((item) => item.malId !== 3) }} isLoading={false} isDark />);

    expect(screen.queryByTitle(RETRY)).not.toBeInTheDocument();
  });

  it("names the title while its details load", async () => {
    vi.mocked(getMalDetails).mockReturnValue(new Promise(() => {}));
    renderCard();
    await waitFor(() => expect(getMalDetails).toHaveBeenCalled());

    fireEvent.mouseEnter(coverOf("Anime 1").closest(".group")!.parentElement!);

    await waitFor(() => expect(tooltip()).toHaveTextContent("Anime 12001"));
  });

  it("does not turn a cover while the pointer is on it", async () => {
    vi.useFakeTimers();
    try {
      renderCard();
      const turned = (title: string) =>
        coverOf(title).closest<HTMLElement>(".group")!.firstElementChild!.getAttribute("style")!.includes("180deg");
      fireEvent.click(screen.getByRole("button", { name: "mangá" }));
      fireEvent.mouseEnter(coverOf("Manga 12").closest(".flex-1.min-w-0:not(.h-full)")!);

      await act(() => vi.advanceTimersByTimeAsync(9000));

      expect(turned("Manga 11")).toBe(true);
      expect(turned("Manga 12")).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });
});
