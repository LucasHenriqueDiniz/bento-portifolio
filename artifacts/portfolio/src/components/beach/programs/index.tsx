import type { ComponentType } from "react";
import type { Project } from "@/constants";
import type { Lang } from "@/constants/programs";
import { ChimerShow } from "./Chimer";
import { DropCutShow, DropCutStory } from "./DropCut";

interface ProgramParts {
  /** The board of the project, and what goes with it on the beach: the program at work. */
  Show: ComponentType<{ project: Project; lang: Lang }>;
  /** What only this program has to tell, first thing on the sand. */
  Story?: ComponentType<{ lang: Lang }>;
}

/** The projects that are a program to install, by id. Their texts and pictures are in src/constants/programs.ts. */
export const PROGRAM_PARTS: Record<string, ProgramParts> = {
  dropcut: { Show: DropCutShow, Story: DropCutStory },
  chimer: { Show: ChimerShow },
};
