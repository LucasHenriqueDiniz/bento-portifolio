import { beforeEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import i18n from "@/i18n";
import { jobExperiences } from "@/constants/jobExperiences";
import { academicExperiences, certificates } from "@/constants/academicExperiences";
import { ExperienceCard } from "./ExperienceCard";

beforeEach(async () => {
  await i18n.changeLanguage("pt");
});

const jobs = jobExperiences.filter((job) => job.showInTimeline);
const courses = academicExperiences.filter((course) => course.showInTimeline);
const panel = () => document.querySelector<HTMLElement>(".timeline-panel")!;

describe("ExperienceCard", () => {
  it("has every job and every course marked for the timeline on the line", () => {
    render(<ExperienceCard />);

    expect(within(screen.getByRole("list", { name: "Trabalho" })).getAllByRole("button")).toHaveLength(jobs.length);
    expect(within(screen.getByRole("list", { name: "Educação" })).getAllByRole("button")).toHaveLength(courses.length);
  });

  it("says where he works and studies now, until something on the line is reached for", () => {
    const { container } = render(<ExperienceCard />);
    const current = [...jobs, ...courses].filter(({ endDate }) => !endDate);
    current.forEach(({ title }) => expect(panel()).toHaveTextContent(title));

    const past = jobs.find(({ endDate }) => endDate)!;
    const bar = screen.getByRole("button", { name: new RegExp(`${past.title}, ${past.institution}`.replace(/[()]/g, "\\$&")) });
    fireEvent.focus(bar);
    expect(panel()).toHaveTextContent(past.title);
    current.forEach(({ title }) => expect(panel()).not.toHaveTextContent(title));

    fireEvent.keyDown(bar, { key: "Escape" });
    expect(panel()).toHaveTextContent(current[0].title);
    expect(container.querySelector("[data-picked=true]")).toBeNull();
  });

  it("opens the certificates of a year, all of them with a link", () => {
    render(<ExperienceCard />);
    const withLink = certificates.filter(({ url }) => url);

    const links = within(screen.getByRole("list", { name: "Certificações" }))
      .getAllByRole("button")
      .flatMap((year) => {
        fireEvent.click(year);
        return within(panel()).getAllByRole("link").map((link) => link.getAttribute("href"));
      });

    expect(links).toEqual(expect.arrayContaining(withLink.map(({ url }) => url)));
  });

  it("shows courses and certificates in English to who reads the site in English", async () => {
    await i18n.changeLanguage("en");
    render(<ExperienceCard />);

    expect(panel()).toHaveTextContent("Software Engineering");
    expect(screen.getByRole("button", { name: /^Computer Engineering/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "2 certificates, 2026" }));
    expect(panel()).toHaveTextContent("Japanese Course (JLPT N5 equivalent)");
  });
});
