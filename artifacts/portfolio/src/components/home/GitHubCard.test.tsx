import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import i18n from "@/i18n";
import { GitHubCard, lastWeeks } from "./GitHubCard";

beforeEach(async () => {
  await i18n.changeLanguage("pt");
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("GitHubCard", () => {
  const days = Array.from({ length: 28 }, (_, i) => ({ date: `2026-11-${String(i + 1).padStart(2, "0")}`, count: i === 27 ? 8 : i % 3 }));

  it("cuts the days into calendar weeks and keeps the last ones", () => {
    const weeks = lastWeeks(days, 2);

    expect(weeks).toHaveLength(2);
    expect(weeks[0].map((d) => d.date)).toEqual(["2026-11-15", "2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21"]);
    expect(weeks[1][6].date).toBe("2026-11-28");
  });

  it("draws one cell per day, says each day's count and marks today", () => {
    const { container } = render(
      <GitHubCard stats={{ githubContributions: 4654, githubRepos: 82, currentStreak: 2, longestStreak: 23, contributionDays: days }} commits={[]} />
    );

    const cells = container.querySelectorAll(".gh-cell");
    expect(cells).toHaveLength(28);
    fireEvent.pointerOver(container.querySelector(".gh-cell-today")!);
    expect(screen.getByText("contribuições em 28 de nov")).toBeInTheDocument();
    fireEvent.pointerOver(cells[1]);
    expect(screen.getByText("contribuição em 2 de nov")).toBeInTheDocument();
    fireEvent.pointerOut(cells[1], { relatedTarget: document.body });
    expect(screen.getByText("contribuições no último ano")).toBeInTheDocument();
    expect(screen.getByTitle("recorde 23")).toHaveTextContent("2dias");
  });

  it("shows the four newest commits, each linking to GitHub with its repository and age", () => {
    const commits = [1, 2, 3, 4, 5].map((n) => ({
      sha: `abcdef${n}000000`,
      message: `portfolio: change ${n}`,
      repo: "LucasHenriqueDiniz/bento-portifolio",
      url: `https://github.com/x/y/commit/abcdef${n}`,
      date: new Date(Date.now() - n * 3600 * 1000).toISOString(),
    }));
    render(<GitHubCard stats={{ githubRepos: 82, contributionDays: days }} commits={commits} />);

    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(4);
    expect(links[0]).toHaveAttribute("href", "https://github.com/x/y/commit/abcdef1");
    expect(links[0]).toHaveTextContent("portfolio: change 1bento-portifolio · há 1 hora");
  });

  it("says the data is unavailable when there is none", () => {
    render(<GitHubCard stats={undefined} commits={[]} />);

    expect(screen.getByText("Dados do GitHub indisponíveis")).toBeInTheDocument();
  });
});
