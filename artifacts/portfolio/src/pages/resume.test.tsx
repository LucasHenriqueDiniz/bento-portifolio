import { beforeEach, describe, expect, it } from "vitest";
import { render, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import i18n from "@/i18n";
import { academicExperiences, jobExperiences, languages, projects } from "@/constants";
import ResumePage from "./resume";

beforeEach(async () => {
  await i18n.changeLanguage("pt");
});

// The page also holds the classic version, for printing. The visual one is the one on screen.
const renderVisualResume = () => {
  const { container } = render(
    <HelmetProvider>
      <ResumePage />
    </HelmetProvider>
  );
  return within(container.querySelector<HTMLElement>(".screen-only")!);
};

const bulletsOf = (description: string) =>
  description.split("\n").flatMap((line) => (line.startsWith("•") ? [line.replace(/^•\s*/, "")] : []));

describe("ResumePage, visual version", () => {
  it("gives each point of a job and of a project its own list item", () => {
    const resume = renderVisualResume();
    const items = resume.getAllByRole("listitem").map((item) => item.textContent);

    for (const job of jobExperiences.filter((entry) => entry.showInTimeline)) {
      expect(items).toEqual(expect.arrayContaining(bulletsOf(job.description)));
    }
    const heartopia = projects.find((project) => project.id === "heartopia-guide")!;
    expect(items).toEqual(expect.arrayContaining(bulletsOf(heartopia.description)));
  });

  it("keeps a sentence that introduces the points out of the list", () => {
    const resume = renderVisualResume();
    const intro = resume.getByText(/^Plataforma Reclame Mulher:/);

    expect(intro.closest("li")).toBeNull();
  });

  it("shows the logo of each school", () => {
    const resume = renderVisualResume();
    const schools = academicExperiences.filter((entry) => entry.showInTimeline);

    expect(schools.length).toBeGreaterThan(0);
    for (const school of schools) {
      const card = resume.getByText(school.institution).parentElement!.parentElement!;
      expect(card.querySelector("img"), school.institution).toHaveAttribute("src", school.icon);
    }
  });

  // jsdom lays nothing out: the page hides what passes its width, so the row has to wrap.
  it("lets the languages wrap on a narrow screen", () => {
    const resume = renderVisualResume();
    const row = resume.getByText(languages[0].name).parentElement!.parentElement!;

    expect(row.children).toHaveLength(languages.length);
    expect(row).toHaveClass("flex-wrap");
  });
});
