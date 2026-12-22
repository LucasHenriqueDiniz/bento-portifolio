import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import i18n from "@/i18n";
import { academicExperiences, jobExperiences, languages, projects } from "@/constants";
import { downloadResumePdf } from "@/components/resume/ResumePdfDocument";
import { reloadForNewVersion } from "@/lib/staleChunk";
import ResumePage from "./resume";

const toast = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }));
vi.mock("@/components/resume/ResumePdfDocument", () => ({ downloadResumePdf: vi.fn() }));
vi.mock("@/lib/staleChunk", async (original) => ({
  ...(await original<typeof import("@/lib/staleChunk")>()),
  reloadForNewVersion: vi.fn(),
}));

beforeEach(async () => {
  toast.mockClear();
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

describe("ResumePage, PDF button", () => {
  // Looking it up by role goes through the whole resume, which is slow in jsdom.
  const pdfButton = () => screen.getByTitle(/PDF/).closest("button")!;

  const failWith = (message: string) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(downloadResumePdf).mockRejectedValueOnce(new Error(message));
    renderVisualResume();
    fireEvent.click(pdfButton());
  };

  it("gets the new version of the site when the file it needs is from an old one", async () => {
    vi.mocked(reloadForNewVersion).mockResolvedValueOnce(true);
    failWith("Failed to fetch dynamically imported module: /assets/ResumePdfDocument-old.js");

    await waitFor(() => expect(reloadForNewVersion).toHaveBeenCalledOnce());
    await waitFor(() => expect(pdfButton()).toBeEnabled());
    expect(toast).not.toHaveBeenCalled();
  });

  it("says that it did not work when the failure is another one", async () => {
    vi.mocked(reloadForNewVersion).mockClear();
    failWith("out of memory");

    await waitFor(() => expect(toast).toHaveBeenCalledOnce());
    expect(reloadForNewVersion).not.toHaveBeenCalled();
  });
});
