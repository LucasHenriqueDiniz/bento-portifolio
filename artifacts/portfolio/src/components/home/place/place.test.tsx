import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { projects } from "@/constants";
import { BalloonsCard } from "./BalloonsCard";
import { QuestionCard } from "./QuestionCard";
import { SIGN_QUESTIONS } from "./questions";
import { ZombieCard } from "./ZombieCard";

describe("the place of the Warcraft card", () => {
  afterEach(() => vi.useRealTimers());

  it("says whether the answer was right, shows the right one, and asks another", () => {
    const { container } = render(<QuestionCard />);
    const { options, right } = SIGN_QUESTIONS[0];
    const wrong = (right + 1) % options.length;
    const option = (i: number) => screen.getAllByRole("listitem")[i].querySelector("button")!;
    fireEvent.click(option(wrong));
    expect(option(wrong).dataset.state).toBe("wrong");
    expect(option(right).dataset.state).toBe("right");
    // The answer is given: another click changes nothing.
    fireEvent.click(option(right));
    expect(option(wrong).dataset.state).toBe("wrong");

    fireEvent.click(container.querySelector(".quiz-again")!);
    expect(option(0).dataset.state).toBeUndefined();
  });

  it("brings another zombie after the keyboard has beaten one", () => {
    vi.useFakeTimers();
    const { container } = render(<ZombieCard />);
    const body = () => container.querySelector(".zombie")!;
    for (let i = 0; i < 20 && body().getAttribute("data-down") === "false"; i++) fireEvent.click(container.querySelector(".street-hit")!);
    expect(body().getAttribute("data-down")).toBe("true");
    act(() => void vi.advanceTimersByTime(2000));
    expect(body().getAttribute("data-down")).toBe("false");
  });

  it("has a balloon for each project on the air, and one link to all of them for who does not use the mouse", () => {
    const { container } = render(<BalloonsCard />);
    const flying = new Set([...container.querySelectorAll(".balloon")].map((balloon) => balloon.getAttribute("href")));
    expect(flying.size).toBe(projects.filter((project) => project.url).length);
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });
});
